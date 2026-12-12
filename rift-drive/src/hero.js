import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// All three silhouettes share the same articulated parts. Local rests describe
// the road, giant and flight configurations respectively. Model forward is -Z.
const pi = Math.PI, H = pi/2, V = T.Vector3
const clamp = x=>Math.min(1,Math.max(0,x))
const smooth = x=>(x=clamp(x),x*x*(3-2*x))
const Y=0xffb900, lemon=0xffe36c, ochre=0xd78305, steel=0x495569, trim=0x222d3e, bright=0xbacadc
const shadow=0x080d18, rubber=0x121621, windowGlass=0x12314c
const cyan=-0x52efff, ice=-0xe2fcff, red=-0xff1534, pink=-0xff8e86
const engine=-0x138aff
const at = (x,y,z,rx=0,ry=0,rz=0,w=1,h=w,d=w)=>({
  pos:new V(x,y,z), q:new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')), s:new V(w,h,d)
})
const stow = (x=0,y=.6,z=0)=>at(x,y,z,0,0,0,.001)

// A hard crease around each rail, continuous curvature along the bodywork.
// A ring is [length, lateral centre, width, floor, crown, crown width ratio].
function loft(rings){
  const points=[], indices=[]
  const slices=rings.map(([z,c,w,lo,hi,r=.79])=>{
    const a=w/2, b=hi-lo
    return [[c-a*.80,lo,z],[c+a*.80,lo,z],[c+a,lo+b*.23,z],[c+a,lo+b*.69,z],
      [c+a*r,hi,z],[c-a*r,hi,z],[c-a,lo+b*.69,z],[c-a,lo+b*.23,z]]
  })
  for(let j=0;j<8;j++){
    for(let i=0;i<slices.length;i++){
      const slice=slices[i], k=points.length/3
      points.push(...slice[j],...slice[(j+1)%8])
      if(i) indices.push(k-2,k-1,k, k-1,k+1,k)
    }
  }
  for(const i of [0,slices.length-1]){
    const first=points.length/3
    for(const p of slices[i]) points.push(...p)
    for(let j=1;j<7;j++) i ? indices.push(first,first+j,first+j+1) : indices.push(first,first+j+1,first+j)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setIndex(indices); geo.computeVertexNormals()
  return geo
}

export function createHero(){
  const root = new T.Group(), parts=[]
  root.name='Rift • variable frame'
  const standard=(metalness,roughness)=>new T.MeshStandardMaterial({vertexColors:true,metalness,roughness})
  const mats=[standard(.34,.245),standard(.26,.54),standard(.72,.135),
    new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})]
  let queued
  function add(geo,c,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    const slot=c<0 ? 3 : c===windowGlass ? 2 : (c===rubber||c===shadow ? 1:0)
    const color=new T.Color(Math.abs(c))
    if(c===cyan||c===ice||c===red||c===pink)color.multiplyScalar(c===red?1.95:1.34)
    if(geo.index) geo=geo.toNonIndexed()
    geo.deleteAttribute('uv')
    const cols=new Float32Array(geo.attributes.position.count*3)
    for(let i=0;i<cols.length;i+=3) color.toArray(cols,i)
    geo.setAttribute('color',new T.BufferAttribute(cols,3))
    geo.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z))
    queued[slot].push(geo)
  }
  function box(c,x,y,z,w,h,d,rx=0,ry=0,rz=0,r=0){
    add(r>0 ? new RoundedBoxGeometry(w,h,d,1,r) : new T.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz)
  }
  function shell(c,rings,...args){ add(loft(rings),c,...args) }
  function cyl(c,x,y,z,r,d,axis='x',n=12,r2=r){
    add(new T.CylinderGeometry(r,r2,d,n),c,x,y,z,axis==='z'?H:0,0,axis==='x'?-H:0)
  }
  function band(c,x,y,z,r,b,axis='x',n=24){
    add(new T.TorusGeometry(r,b,6,n),c,x,y,z,axis==='y'?H:0,axis==='x'?H:0)
  }
  function rod(c,x,y,z,xx,yy,zz,w,h=w){
    const delta=new V(xx-x,yy-y,zz-z)
    const geo=new T.BoxGeometry(w,h,delta.length()).applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,0,1),delta.normalize()))
    add(geo,c,(x+xx)/2,(y+yy)/2,(z+zz)/2)
  }
  function piece(name,poses,build,options={}){
    queued=mats.map(()=>[])
    build()
    const base=new T.Group()
    base.name=name
    queued.forEach((batch,i)=>{
      if(!batch.length)return
      const mesh=new T.Mesh(mergeGeometries(batch),mats[i])
      mesh.castShadow=i!==3
      mesh.receiveShadow=i!==3
      base.add(mesh)
      batch.forEach(g=>g.dispose())
    })
    for(const sign of (options.pair?[1,-1]:[1])){
      const g=sign===1?base:base.clone()
      const pivot=new T.Group(); pivot.scale.x=sign; pivot.add(g); root.add(pivot)
      parts.push({g,poses,sign,...options})
    }
  }
  const pair=(name,poses,build,opt)=>piece(name,poses,build,{...opt,pair:true})
  const sides=fn=>{fn(1);fn(-1)}

  // Centre keel and glass canopy. At full deployment the cockpit is the chestplate.
  piece('Keel',[at(0,.55,0),at(0,12.2,.15,-H,0,0,2,3.07,1.125),at(0,-.1,-.22,0,0,0,1.4,1.9,1.77)],()=>{
    shell(shadow,[[-2.78,0,1.80,-.25,.03],[-1.96,0,2.30,-.33,.24],[-1,0,2.48,-.38,.36],[1.32,0,2.53,-.36,.45],[2.48,0,2.15,-.34,.39],[2.8,0,1.94,-.20,.38]])
    shell(trim,[[-2.20,0,1.60,-.19,.17],[-.84,0,2.36,-.25,.38],[1.65,0,2.40,-.25,.49],[2.7,0,2.14,-.14,.45]])
    sides(s=>{
      box(steel,.78*s,-.3,.55,.28,.085,2.45)
      box(ochre,.96*s,.11,0,.16,.36,2.19)
      box(trim,.647*s,-.357,.036,.244,.154,3.496)
      box(steel,.497*s,-.396,.196,.082,.088,3.127)
      rod(steel,.44*s,-.353,1.866,.824*s,-.311,2.448,.096,.059)
      box(steel,.688*s,-.262,2.483,.109,.122,.494)
      for(let j=0;j<4;j++)box(steel,.432*s,.021-j*.052,2.799,.619,.032,.085,-.12)
      box(cyan,.522*s,.125,2.814,.438,.03,.021)
    })
    cyl(trim,0,-.386,.542,.461,.11,'y')
    band(steel,0,-.442,.542,.354,.062,'y',10)
    band(cyan,0,-.464,.542,.263,.02,'y',10)
    for(let j=0;j<5;j++)box(steel,0,-.397,-1.607+j*.298,.721,.084,.135,.058)
  },{joint:'spine',phase:0})
  piece('Panoramic cell',[at(0,.82,0),at(0,13.56,-1.12,-H,0,0,1.8,1.5,1.04),at(0,.58,-2.02,0,0,0,1.02,1.22,1.46)],()=>{
    shell(windowGlass,[[-1.71,0,1.84,-.1,.073],[-1.31,0,2.18,-.06,.27,.68],[-.40,0,2.35,-.04,.712,.63],[.06,0,2.37,.01,.79,.69],[.75,0,2.31,.02,.75,.67],[1.88,0,2.14,.02,.32],[2.12,0,1.90,.08,.24]])
    shell(shadow,[[-.43,0,1.48,.676,.723],[-.06,0,1.68,.74,.802],[.51,0,1.67,.73,.79],[.81,0,1.57,.68,.76],[1.09,0,1.58,.57,.66]])
    sides(s=>{
      shell(Y,[[-1.48,s*.96,.078,.064,.18],[-.39,s*.80,.105,.57,.731],[-.06,s*.817,.115,.63,.798],[.6,s*.829,.14,.62,.797],[1.21,s*.89,.22,.35,.61],[2.16,s*1.013,.27,.18,.38]])
      rod(trim,s*.76,.766,.54,s*1.16,.119,.94,.132,.09)
      rod(Y,s*.118,.741,-.378,s*.118,.814,-.062,.024,.012)
      rod(Y,s*.118,.814,-.062,s*.118,.794,.573,.024,.012)
    })
    for(let n=0;n<5;n++)box(trim,0,.694-n*.076,1.01+n*.198,1.48,.046,.154,.302)
    box(red,0,.719,1.09,.87,.027,.041,.302)
  },{joint:'spine',phase:.10})

  piece('Bonnet',[at(0,.60,-2.05),at(0,11.6,1.63,H,0,0,1.90,2.05,1.55),at(0,.08,-5.03,0,0,0,1.14,1.42,1.9)],()=>{
    shell(Y,[[-1.05,0,1.31,-.24,-.07],[-.87,0,1.84,-.24,.05],[-.32,0,2.03,-.17,.151],[.65,0,2.03,-.04,.302],[.92,0,1.82,.02,.322]])
    shell(shadow,[[-.82,0,.35,.003,.064],[-.16,0,.65,.105,.20],[.46,0,.78,.202,.292]])
    sides(s=>{
      rod(shadow,s*.62,.226,.087,s*.79,.302,.59,.17,.019)
      rod(ochre,s*.66,.064,-.85,s*.866,.306,.63,.025,.025)
      rod(lemon,s*.095,.042,-.84,s*.28,.26,.25,.04,.02)
    })
    for(let j=0;j<4;j++)box(steel,0,.209+j*.024,-.10+j*.16,.53+j*.04,.028,.062,-.16)
  },{joint:'spine',phase:.05})
  piece('Splitter',[at(0,.24,-2.63),at(0,8.4,-1.17,-H,0,0,1.4,2.1,1.57),at(0,0,-6.6,0,0,0,.69,1.3,2.01)],()=>{
    shell(shadow,[[-.565,0,1.58,-.08,.01],[-.443,0,2.57,-.1,.124],[-.20,0,2.82,-.08,.31],[.56,0,2.64,-.048,.36]])
    shell(trim,[[-.576,0,1.68,-.102,-.056],[-.42,0,2.76,-.1,-.033],[-.16,0,2.95,-.10,-.036],[.3,0,2.80,-.1,-.06]])
    sides(s=>{
      rod(Y,s*.58,-.064,-.554,s*.89,.316,-.27,.103,.065)
      rod(steel,s*.48,.016,-.531,s*.66,.292,-.29,.055,.062)
      rod(ice,s*.92,.148,-.427,s*1.29,.145,-.31,.046,.036)
    })
  },{joint:'hips',phase:.12})
  // Turbo shoulder arches and sculpted side blades.
  pair('Rear haunch',[at(1.22,.84,1.95),at(4.18,14.73,.14,.1,.06,-.27,3.05,3.68,1.55),at(1.46,.24,2.27,0,.01,.05,1.8,1.66,2.19)],()=>{
    shell(Y,[[-1.35,-.037,.45,-.306,.098],[-.96,.017,.579,-.451,.234],[-.62,.014,.712,-.202,.309],[-.25,-.022,.812,.109,.378],[.16,-.022,.858,.171,.421],[.65,-.058,.857,-.128,.351],[.93,-.103,.819,-.132,.264]])
    shell(Y,[[.53,.036,.515,-.186,.288],[.696,.075,.528,-.421,.258],[.916,.01,.593,-.332,.154]])
    shell(shadow,[[-1.057,.136,.34,-.087,.19],[-.922,.174,.33,.061,.257],[-.64,.17,.29,.171,.322],[-.53,.157,.241,.282,.332]])
    for(let i=0;i<3;i++)box(trim,.183,.259+i*.028,-.91+i*.133,.254,.045,.051,-.14,0,-.1)
    rod(lemon,.337,.289,-.394,.358,.331,.153,.014,.014)
  },{joint:'upper',phase:.05,spread:1.36})
  pair('Front arch',[at(1.164,.65,-1.91),at(1.88,3.42,-.578,-H,0,0,2.71,2.21,2.35),at(1.355,.098,-1.98,0,0,0,1.67,1.54,1.88)],()=>{
    shell(Y,[[-1.091,-.188,.62,-.282,-.09],[-.851,-.049,.756,-.31,.068],[-.621,.002,.81,-.19,.23],[-.341,.008,.832,.276,.344],[.041,.027,.864,.307,.385],[.331,.018,.792,.21,.378],[.688,.005,.692,-.246,.305],[1.046,-.017,.545,-.246,.287]])
    shell(shadow,[[-.994,-.104,.61,-.16,-.036],[-.789,-.041,.64,-.062,.149],[-.416,.115,.315,.215,.328]])
    rod(ice,-.296,.047,-.936,.202,.12,-.841,.047,.047)
    rod(ice,.202,.12,-.841,.231,.278,-.501,.035,.035)
    rod(cyan,-.141,.13,-.826,.148,.154,-.787,.026,.029)
    for(let i=0;i<3;i++)box(trim,.207,.388-i*.017,.266+i*.101,.21,.02,.056,.13,.073,-.038)
  },{joint:'shin',phase:.05,spread:.72})
  pair('Scissor door',[at(1.232,.60,0),at(4.39,10.58,-1.97,-.236,0,-1.38,3.1,2.08,1.55),at(2.05,.1,0,.03,-.27,-.12,1.95,1.78,2.14)],()=>{
    shell(Y,[[-1.241,-.02,.506,-.37,.185],[-1.075,0,.55,-.34,.30],[-.71,.02,.535,-.326,.333],[.13,.014,.48,-.255,.354],[.53,.017,.488,-.127,.381],[.928,.018,.515,.188,.445],[1.255,.032,.544,.274,.493]])
    shell(shadow,[[-.83,.016,.49,-.35,-.19],[.03,.049,.51,-.39,-.055],[.95,.059,.506,-.39,.357],[1.315,.016,.514,-.365,.345]])
    shell(steel,[[-.201,.257,.092,-.34,-.18],[.807,.26,.126,-.28,.173],[.971,.273,.091,-.171,.196]])
    shell(trim,[[-1.307,.022,.601,-.447,-.307],[.336,.031,.64,-.447,-.282],[1.383,.1,.6,-.444,-.301]])
    rod(Y,.309,-.334,-1.281,.378,-.339,1.321,.042,.079)
    rod(trim,.258,.265,.265,.264,.286,.512,.031,.043)
  },{joint:'arm',phase:.14,spread:1.16})
  pair('Mirror',[at(1.232,.60,0),stow(4.25,10.58,-1.97),stow(1.61,.1,0)],()=>{
    rod(trim,.123,.224,-.93,.423,.407,-.839,.084,.057)
    shell(Y,[[-.98,.419,.24,.397,.47],[-.868,.451,.337,.321,.492],[-.781,.462,.368,.358,.444]])
    box(windowGlass,.453,.389,-.769,.295,.078,.039,0,0,0,.02)
  },{joint:'arm',phase:.14,spread:1.16})
  // Rear signature: paired pinched light bars, turbine cells, diffuser
  // vanes and a two-piece adjustable wing.
  piece('Tail bridge',[at(0,.734,2.61),at(0,8.76,1.021,0,0,0,1.3,2.82,.874),at(0,.078,3.03,0,0,0,1.66,1.7,2.1)],()=>{
    shell(shadow,[[-.62,0,2.165,-.49,.288],[-.085,0,2.82,-.505,.36],[.175,0,2.996,-.415,.318],[.326,0,2.484,-.28,.257],[.401,0,1.759,-.224,.157]])
    shell(Y,[[-.77,0,2.24,.231,.286],[-.37,0,2.471,.23,.362],[-.08,0,2.53,.235,.365],[.212,0,2.869,.199,.32],[.321,0,2.062,.157,.271],[.404,0,1.405,.121,.212]])
    shell(Y,[[.093,0,2.916,.215,.337],[.24,0,2.92,.193,.325],[.311,0,2.716,.173,.282],[.422,0,1.67,.146,.212]])
    shell(shadow,[[-.634,0,.568,.260,.332],[-.37,0,.544,.334,.379],[-.079,0,.492,.331,.381],[.212,0,.402,.298,.348],[.427,0,.365,.179,.218]])
    shell(trim,[[-.093,0,2.70,-.584,-.423],[.144,0,3.004,-.56,-.392],[.403,0,2.095,-.47,-.274],[.493,0,1.10,-.391,-.271]])
    box(trim,0,.012,.394,.55,.243,.046,0,0,0,.034)
    box(shadow,0,-.031,.423,.418,.13,.016)
    sides(s=>{
      rod(bright,s*.014,.028,.445,s*.117,.109,.445,.03,.024)
      rod(Y,s*.015,.085,.443,s*.067,.121,.443,.019,.022)
      for(let n=0;n<4;n++)box(steel,s*(.036+n*.043),-.029,.434,.018,.049,.007,0,0,-.28)
      rod(shadow,s*.135,.105,.418,s*1.287,.123,.343,.084,.126)
      rod(shadow,s*1.258,.118,.344,s*1.543,.229,.201,.093,.122)
      rod(red,s*.186,.105,.472,s*1.281,.125,.407,.033,.06)
      rod(red,s*1.267,.125,.408,s*1.531,.237,.272,.041,.057)
      rod(pink,s*.188,.114,.492,s*1.276,.134,.425,.012,.016)
      rod(pink,s*1.271,.134,.426,s*1.531,.251,.289,.015,.012)
      for(let n=0;n<4;n++) {
        const x=.99+n*.112
        rod(red,s*x,-.02,.402-n*.019,s*(x+.079),.048,.383-n*.019,.046,.019)
      }
      rod(Y,s*.926,-.304,.412,s*1.38,-.248,.286,.104,.096)
      rod(Y,s*1.353,-.257,.285,s*1.547,.117,.161,.091,.111)
      shell(Y,[[-.018,s*1.421,.286,-.431,.144],[.144,s*1.422,.29,-.417,.11],[.256,s*1.378,.163,-.331,-.092]])
      for(let n=0;n<3;n++)box(steel,s*1.199,-.105-.053*n,.324,.368,.014,.036,-.2,s*.24,.04*s)
      for(let n=0;n<3;n++){
        const x=.144+n*.146
        box(shadow,s*x,-.393,.192,.036,.265,.61,-.216,s*.062*n,s*.074)
        box(steel,s*x,-.451,.502,.028,.127,.025,-.22)
      }
      for(let n=0;n<3;n++)box(shadow,s*(1.022+n*.134),-.469,.118,.048,.213,.52,-.217,s*.15)
      box(trim,s*.873,.489,.054,.084,.405,.128,.452)
      box(steel,s*.874,.546,.065,.108,.045,.133,.472)
      rod(trim,s*.849,.50,.076,s*1.074,.656,.123,.054,.071)
      for(let n=0;n<3;n++)box(shadow,s*.615,.375,-.312+n*.124,.47,.027,.068,.085,.122*s)
    })
  },{joint:'hips',phase:.15})
  pair('Iris turbine',[at(.669,.491,2.795),at(1.498,12.912,1.784,.275,0,-.1,3.672),at(1.347,.025,4.432,0,0,0,3.93)],()=>{
    cyl(shadow,0,0,-.149,.211,.639,'z',12,.201)
    cyl(trim,0,0,.054,.217,.247,'z',12,.26)
    cyl(steel,0,0,.187,.19,.099,'z',12,.203)
    cyl(shadow,0,0,.238,.175,.026,'z',12)
    cyl(engine,0,0,.253,.141,.02,'z',12)
    cyl(cyan,0,0,.265,.106,.016,'z',12)
    cyl(ice,0,0,.277,.078,.016,'z',12)
    band(bright,0,0,.231,.181,.011,'z',12)
    band(cyan,0,0,.244,.158,.008,'z',12)
    for(let i=0;i<12;i++){
      const a=i*pi/6
      box(i%2?trim:steel,.215*Math.cos(a),.215*Math.sin(a),.064,.018,.078,.208,0,.12,a)
    }
  },{joint:'spine',phase:.134,spread:.89})
  pair('Airfoil',[at(0,1.457,2.74),at(1.356,14.038,1.637,-.47,-.51,.774,2.39,2.81,2.94),at(1.73,.024,4.486,.061,-.41,.075,2.16,2.24,2.73)],()=>{
    shell(trim,[[-.202,.433,.865,-.046,.009],[-.117,.722,1.443,-.047,.014],[.088,.787,1.574,-.02,.054],[.185,1.198,.764,.001,.069],[.221,1.505,.147,.033,.082]])
    box(Y,1.524,.049,.066,.083,.221,.487,-.1,-.045,-.126,.025)
    box(lemon,1.510,.157,.063,.068,.009,.396,-.098,-.045)
    rod(Y,.024,.038,.083,1.428,.071,.156,.026,.017)
    box(steel,1.575,.02,.003,.023,.032,.115)
  },{joint:'spine',phase:.21,spread:1.143,servo:true})

  function rim(){
    cyl(rubber,0,0,0,.489,.356,'x',36)
    for(const side of [-1,1]){
      band(rubber,side*.155,0,0,.44,.049,'x',32)
      cyl(shadow,side*.182,0,0,.444,.038,'x',32)
    }
    for(let i=0;i<3;i++)band(shadow,(i-1)*.092,0,0,.486,.006,'x',32)
    cyl(steel,.201,0,0,.368,.019,'x',32)
    cyl(shadow,.213,0,0,.34,.009,'x',32)
    cyl(steel,.218,0,0,.26,.011,'x',24)
    cyl(trim,.23,0,0,.207,.023,'x',24)
    box(Y,.231,.02,.224,.032,.224,.092,0,0,0,.025)
    for(let i=0;i<10;i++){
      const a=i*.2*pi
      box(trim,.245,.201*Math.cos(a),.201*Math.sin(a),.061,.302,.047,a+.218)
      box(bright,.275,.198*Math.cos(a),.198*Math.sin(a),.008,.312,.014,a+.203)
      box(shadow,.22,.227*Math.cos(a+.29),.227*Math.sin(a+.29),.02,.022,.022,a)
    }
    cyl(steel,.265,0,0,.094,.063,'x')
    cyl(Y,.291,0,0,.071,.033,'x',6)
    cyl(shadow,.312,0,0,.044,.027,'x',6)
    band(Y,.221,0,0,.371,.009,'x',30)
    band(steel,.228,0,0,.323,.008,'x',30)
  }
  pair('Front rim',[at(1.326,.491,-1.924,0,0,0,.823,1,1),at(2.68,4.597,.036,0,0,0,1.43,2.176,2.176),at(1.521,-.28,-1.25,0,0,-H,.51,1.43,1.43)],rim,{joint:'shin',phase:.076,wheel:1,spread:1.32})
  pair('Rear rim',[at(1.387,.545,2.01,0,0,0,.96,1.11,1.11),at(5.19,14.331,.399,0,0,.012,2.23,2.661,2.661),at(1.299,-.05,2.43,0,0,-H,.81,1.89,1.89)],rim,{joint:'upper',wheel:2,phase:.038,spread:1.613})

  // Double-swept telescoping flight planes. Both half-wings fold against
  // the dorsal pack when the legs are down.
  pair('Delta wing',[stow(.73,.87,1.28),at(1.574,13.066,1.572,.629,-.28,.857,.842,.82,.593),at(0,0,0)],()=>{
    shell(trim,[[-3.45,1.349,.216,-.165,.132],[-1.72,2.059,1.746,-.213,.247],[.71,3.682,4.38,-.21,.186],[2.31,5.021,6.15,-.146,.069],[3.278,5.177,6.104,-.151,.041],[3.499,7.577,1.213,-.121,-.007]])
    shell(Y,[[-3.347,1.415,.217,-.028,.169],[-1.774,2.105,1.525,-.052,.295],[.745,3.908,3.894,-.122,.226],[2.321,5.282,5.43,-.061,.116],[2.914,5.672,4.583,-.064,.091],[3.186,7.448,1.028,-.067,.069]])
    rod(bright,2.9,.08,-1.76,8.09,.021,2.303,.102,.077)
    rod(shadow,2.578,.328,-1.763,7.942,.136,2.612,.188,.021)
    rod(shadow,3.719,.24,.987,5.411,.129,2.962,.51,.036)
    rod(lemon,3.481,.248,1.002,5.071,.147,2.967,.074,.047)
    rod(cyan,2.471,-.049,3.349,7.272,-.083,3.458,.089,.087)
    shell(trim,[[1.036,6.18,.113,.024,.205],[1.449,6.914,.252,-.013,.184],[2.373,7.914,.28,-.034,.167],[3.393,8.101,.291,-.121,.11]])
    box(cyan,8.106,.019,3.399,.127,.104,.059)
    for(let i=0;i<3;i++)box(steel,6.094+i*.257,.135,2.321+i*.054,.125,.021,.417,0,.27)
    shell(shadow,[[-1.381,3.348,.033,-.335,-.23],[-.626,3.47,.331,-.417,-.113],[1.929,3.691,.316,-.37,-.107],[2.834,3.718,.231,-.288,-.093]])
    box(cyan,3.471,-.301,-.651,.185,.075,.136)
  },{joint:'spine',phase:.195,spread:.416,servo:true})
  pair('Vertical stabilizer',[stow(.647,.807,1.23),at(2.342,14.53,.861,.19,-.64,-.21,.75),at(1.428,.425,2.342,-.007,-.189,-.528)],()=>{
    shell(shadow,[[-1.327,0,.24,-.169,.21],[-.48,0,.352,-.279,.862],[1.683,0,.282,-.322,2.55],[2.931,0,.246,-.321,2.524],[2.964,0,.205,.421,2.425]])
    shell(Y,[[-.721,0,.373,.148,.836],[1.608,0,.366,.634,2.59],[2.928,0,.295,1.19,2.62]])
    rod(steel,.17,1.999,.976,.167,2.385,2.961,.039,.151)
    rod(trim,.179,1.47,.411,.176,2.072,2.964,.038,.261)
    rod(cyan,.095,.551,2.989,.119,2.478,3.005,.082,.043)
    box(Y,0,-.048,.377,.515,.406,3.293,.018,0,0,.108)
  },{joint:'spine',phase:.135,spread:.284})
  piece('Nose extension',[stow(0,.382,-2.022),stow(0,11.41,.03),at(0,0,-4.258)],()=>{
    shell(trim,[[-4.553,0,.076,-.164,-.086],[-2.533,0,1.317,-.286,.159],[-1.59,0,1.881,-.541,.404],[.83,0,2.131,-.649,.846],[2.648,0,2.814,-.554,.585]])
    shell(Y,[[-4.411,0,.1,-.122,-.039],[-2.516,0,1.303,-.097,.269],[-1.657,0,1.853,.077,.465]])
    sides(s=>rod(cyan,s*.312,-.093,-3.845,s*1.045,-.166,-1.305,.057,.073))
  },{phase:.021})
  pair('Flight trim',[stow(.54,.54,1.42),stow(1.1,13,.84),at(0,0,0)],()=>{
    shell(trim,[[3.74,1.155,.381,-.149,.123],[4.953,2.197,2.344,-.147,.086],[5.689,3.454,2.421,-.129,.093],[6.472,4.372,1.22,-.182,.055]])
    shell(Y,[[3.981,1.263,.298,.103,.21],[4.953,2.209,1.987,.075,.19],[5.689,3.184,2.423,.065,.167],[6.348,4.297,1.046,-.003,.119]])
    rod(trim,2.224,.186,4.897,4.461,.162,6.317,.178,.048)
    rod(cyan,2.581,-.104,5.628,3.972,-.109,6.435,.05,.067)
    shell(Y,[[.12,.872,.247,.617,.881],[1.137,.845,.771,.698,.958],[3.287,.728,.611,.671,.888],[4.392,.512,.267,.538,.864],[4.573,.394,.117,.421,.591]])
    for(let k=0;k<5;k++)box(steel,.292,.813,1.232+k*.475,.512,.137,.283,-.282)
    rod(cyan,.053,.88,1.138,.053,.886,3.572,.058,.054)
    rod(trim,.391,.93,1.162,.391,.929,3.57,.174,.115)
    rod(steel,.161,.61,-5.051,.578,.843,-3.801,.126,.117)
  },{phase:.218})

  // Internal frame. Hinges are paired with their corresponding body panels.
  function hinge(x,y,z,r,d){
    cyl(shadow,x,y,z,r,d)
    cyl(steel,x+d*.5,y,z,r*.827,.144)
    cyl(trim,x+d*.545,y,z,r*.64,.154,'x',8)
    band(cyan,x+d*.55+.076,y,z,r*.503,.034,'x',12)
    cyl(bright,x+d*.575,y,z,r*.33,.188,'x',6)
  }
  const suit=(name,rest,build,joint,phase=.032,spread=0)=>{
    const hidden=stow(rest.pos.x*.194,rest.pos.y*.028+.318,rest.pos.z*.258)
    pair(name,[hidden,rest,hidden],build,{joint,phase,spread})
  }
  piece('Axial chassis',[stow(),at(0,11,0),stow()],()=>{
    box(shadow,0,.23,0,3.56,5.34,2.43,0,0,0,.414)
    box(trim,0,2.64,0,5.79,2.57,3.33,0,0,0,.46)
    cyl(steel,0,4.43,0,.932,1.138,'y')
    cyl(shadow,0,4.694,0,.759,1.11,'y')
    sides(s=>{
      rod(steel,s*1.56,-1.461,.524,s*2.966,2.571,.604,.42,.691)
      rod(trim,s*1.937,-.112,.692,s*2.802,2.444,.71,.528,.87)
      box(Y,s*2.075,2.653,-1.123,1.987,1.91,1.54,.23,0,.334*s,.321)
      box(Y,s*2.401,2.98,1.153,1.37,1.548,1.625,-.35,0,-.246*s,.211)
      rod(cyan,s*1.667,2.515,-2.104,s*2.871,3.226,-1.893,.16,.12)
      for(let i=0;i<3;i++) {
        box(steel,s*1.169,-1.21+i*.597,-.973,.934,.462,.795,.09,0,s*.24,.063)
        box(trim,s*1.466,-.994+i*.549,1.23,.881,.464,.698,-.028,0,s*.19,.071)
      }
    })
    box(shadow,0,2.097,1.641,1.873,3.786,1.013,0,0,0,.232)
    for(let i=0;i<5;i++)box(steel,0,.991+i*.486,2.204,1.357,.232,.217,-.27)
    band(steel,0,2.293,2.372,.834,.137,'z',10)
    cyl(shadow,0,2.293,2.399,.746,.219,'z',10)
    band(cyan,0,2.293,2.518,.623,.063,'z',10)
    cyl(engine,0,2.293,2.554,.39,.126,'z',10)
    cyl(ice,0,2.293,2.651,.274,.122,'z',10)
    box(steel,0,3.983,1.201,2.654,.293,.396)
  },{joint:'spine',phase:0})
  piece('Helm',[stow(0,.929,-.217),at(0,16.571,-.151),stow(0,.43,-1.52)],()=>{
    shell(shadow,[[-1.24,0,.845,-.732,.292],[-.846,0,1.843,-.931,.74],[-.273,0,2.393,-.85,1.062],[.679,0,1.959,-.804,.843],[1.027,0,1.548,-.727,.497]])
    shell(Y,[[-1.375,0,.424,.13,.357],[-.973,0,1.736,.141,.654],[-.442,0,2.215,.24,1.006],[.426,0,2.198,-.152,1.095],[1.227,0,1.667,-.458,.501]])
    shell(steel,[[-1.328,0,.476,-.936,-.21],[-1.112,0,.982,-.825,-.233],[-.862,0,1.471,-.731,-.131]])
    box(trim,0,-.149,1.062,1.52,.643,.289,.082,0,0,.111)
    for(let k=0;k<3;k++)box(steel,0,-.327+k*.19,1.236,.972,.087,.079,-.159)
    box(Y,0,.604,1.045,.477,.973,.271,.592,0,0,.11)
    sides(s=>{
      rod(cyan,.042*s,-.034,-1.253,.922*s,.226,-1.048,.204,.139)
      rod(ice,.132*s,-.024,-1.336,.691*s,.118,-1.194,.074,.076)
      rod(trim,.348*s,.554,-1.079,.363*s,1.153,.413,.118,.085)
      cyl(steel,1.059*s,-.156,.061,.546,.457)
      cyl(trim,1.348*s,-.156,.061,.458,.211)
      cyl(Y,1.469*s,-.156,.061,.226,.136)
      rod(Y,1.064*s,.104,-.424,1.64*s,1.524,.126,.272,.227)
      rod(lemon,1.587*s,1.372,.072,1.818*s,1.927,.256,.109,.106)
      rod(Y,.627*s,-.949,-.522,.941*s,.214,-.795,.291,.377)
      for(let i=0;i<3;i++)box(trim,s*.214,-.472-i*.122,-1.324,.221,.045,.052)
    })
    rod(Y,0,.246,-1.226,0,1.298,-.369,.439,.341)
    box(Y,0,1.152,.146,.435,.279,1.04,.149)
  },{joint:'head',phase:.256})
  piece('Belt',[stow(),at(0,8.278,0),stow()],()=>{
    box(shadow,0,0,0,3.936,2.071,2.503,0,0,0,.401)
    box(steel,0,.332,.106,4.496,.715,2.649,0,0,0,.242)
    cyl(trim,0,0,.062,.764,4.793)
    box(Y,0,-.356,-1.403,1.463,1.11,.487,-.299,0,0,.176)
    for(let k=0;k<3;k++)box(steel,0,.941+k*.457,-1.376,1.552,.287,.269,-.061)
    sides(s=>box(Y,1.996*s,-.482,.151,.919,1.83,2.572,0,-.123*s,.275*s,.191))
  },{joint:'hips'})
  suit('Thigh',at(1.651,6.521,.018,0,0,.132),()=>{
    hinge(0,1.231,0,.791,1.63)
    box(steel,0,0,0,1.534,2.594,1.681,.115,0,0,.22)
    box(trim,.132,-.221,.055,1.699,1.518,1.942,.106,0,0,.14)
    box(Y,.338,.064,-.601,1.464,2.319,1.118,.235,0,-.135,.159)
    box(Y,.761,.345,.249,.543,1.73,1.319,.146,0,-.122,.11)
    for(let i=0;i<3;i++)box(steel,.049,-.841+i*.384,1.033,1.354,.201,.291,.28)
    box(cyan,.682,-.137,1.021,.081,1.072,.115)
  },'thigh')
  suit('Tibia',at(1.91,3.041,.17),()=>{
    box(shadow,0,-.055,.155,1.675,3.691,1.737,-.049,0,0,.275)
    box(trim,0,-.217,.544,1.99,2.45,1.318,.107,0,0,.203)
    hinge(0,1.766,-.123,.837,1.718)
    box(Y,0,1.533,-.934,1.914,1.608,1.017,.297,0,0,.243)
    box(trim,0,1.375,-1.426,1.258,.229,.144,.21)
    box(Y,.858,.149,.406,.526,2.561,1.86,.194,.03,-.143,.139)
    for(let i=0;i<4;i++)box(steel,0,-.749+i*.367,1.234,1.379,.237,.296,-.36)
    box(ochre,0,.634,1.367,1.376,.47,.313,-.133)
    box(cyan,0,.632,1.526,.841,.109,.057)
    cyl(bright,-.953,-.103,.505,.147,2.231,'y')
    cyl(steel,-.951,.423,.505,.225,1.317,'y')
    cyl(steel,.747,-1.147,.318,.229,.982,'y')
  },'shin',.015)
  suit('Tarsal blocks',at(1.966,0,.117,0,-.119,0),()=>{
    shell(shadow,[[-2.391,0,1.744,.034,.443],[-1.722,0,2.243,.024,.665],[-.556,0,2.102,.048,.933],[.118,0,1.765,.096,1.048],[1.26,0,2.049,.033,.943]])
    shell(Y,[[-2.256,0,1.694,.299,.564],[-1.602,0,2.125,.394,.871],[-.518,0,2.082,.48,1.309],[.287,0,1.69,.617,1.319]])
    hinge(.016,1.21,.199,.648,1.93)
    box(steel,0,.577,1.105,1.914,.607,.642,0,0,0,.104)
    box(Y,0,.853,1.205,1.746,.299,.633,-.141)
    for(let i=-1;i<=1;i++)box(trim,i*.52,.374,1.333,.206,.484,.293)
    for(let i=0;i<3;i++)box(steel,0,.893+i*.149,-1.574+i*.36,1.486,.117,.189,-.338)
  },'foot',.025)
  suit('Upper arm',at(4.105,12.616,.015,.088,0,.073),()=>{
    hinge(0,1.704,0,1.271,2.68)
    box(trim,0,.202,0,1.741,2.81,1.687,0,0,0,.324)
    cyl(bright,.627,-.329,.751,.224,2.315,'y')
    cyl(steel,.626,.082,.75,.301,1.454,'y')
    box(steel,.19,-.319,-.219,1.926,1.486,1.644,.175,0,0,.187)
    box(Y,.854,.131,-.051,.627,1.378,1.89,0,0,.175,.102)
    box(shadow,.033,1.69,1.352,2.172,1.337,.791,.184,0,-.094,.221)
    box(Y,.061,2.251,1.721,2.218,.452,.508,.225,0,-.095,.083)
    for(let i=0;i<3;i++)box(steel,.113,1.239+i*.248,1.746,1.72,.132,.208,-.121,0,-.094)
    box(cyan,.133,1.941,1.892,1.61,.081,.154,0,0,-.094)
  },'upper',.016,.259)
  suit('Forearm',at(4.34,10.65,-1.49,-.185),()=>{
    hinge(0,0,1.376,.862,1.831)
    shell(trim,[[-1.683,0,1.52,-.654,.578],[-1.267,0,1.704,-.759,.755],[.406,0,1.955,-.827,.913],[1.261,0,1.632,-.562,.753]])
    box(Y,-.086,.686,-.207,1.724,.656,2.284,.152,0,0,.208)
    box(steel,-.791,0,0,.475,1.217,2.072,.071)
    for(let j=0;j<3;j++)box(steel,-.054,.935+j*.051,-.612+j*.387,1.36,.202,.188)
    box(cyan,.094,1.144,.595,.929,.083,.127)
  },'arm',.027,.347)
  suit('Manipulator',at(4.263,10.304,-3.495),()=>{
    cyl(steel,0,.056,.671,.55,.68,'z')
    box(shadow,0,0,-.053,1.441,1.398,1.217,0,0,0,.26)
    box(steel,.579,.005,-.017,.554,1.241,1.216,0,0,0,.138)
    for(let j=0;j<4;j++){
      box(trim,.033,.507-j*.341,-.679,1.291,.31,.528,0,-.042,0,.079)
      box(steel,-.476,.507-j*.341,-.392,.445,.291,.282,0,.204)
    }
    box(trim,-.705,.309,-.126,.429,.546,.942,0,-.368,.04,.149)
    cyl(steel,0,0,-.896,.417,.24,'z',8)
    cyl(cyan,0,0,-1.035,.303,.082,'z',8)
    cyl(ice,0,0,-1.094,.188,.056,'z',8)
  },'arm',.067,.367)

  // Keep the moving panels linked while their sockets telescope apart.
  // At either stop these linkages are concealed by the final armour.
  const linkages=[]
  function connect(name1,name2,size){
    for(const sign of [1,-1]){
      const anchor=name=>parts.find(p=>p.g.name===name && p.sign===sign)?.g || parts.find(p=>p.g.name===name).g
      const a=anchor(name1), b=anchor(name2)
      const g=new T.Group()
      const geo=new T.CylinderGeometry(size,size,.982,8,1)
      const steelLink=new T.Mesh(geo,linkageMaterial)
      g.add(steelLink)
      const collar=new T.Mesh(new T.CylinderGeometry(size*1.34,size*1.34,.534,8),collarMaterial)
      collar.position.y=.213
      g.add(collar)
      for(let j=0;j<3;j++){
        const ring=new T.Mesh(new T.CylinderGeometry(size*1.04,size*1.04,.036,8),collarMaterial)
        ring.position.y=-.124-j*.115
        g.add(ring)
      }
      const parent=new T.Group()
      parent.scale.x=sign
      parent.add(g);root.add(parent)
      linkages.push({a,b,g})
    }
  }
  const linkageMaterial=new T.MeshStandardMaterial({color:bright,metalness:.691,roughness:.311})
  const collarMaterial=new T.MeshStandardMaterial({color:steel,metalness:.422,roughness:.328})
  connect('Axial chassis','Rear haunch',.358)
  connect('Upper arm','Scissor door',.275)
  connect('Scissor door','Manipulator',.167)
  connect('Rear haunch','Rear rim',.281)
  connect('Belt','Tibia',.292)

  // Soft, local falloff, including when the full-screen bloom pass is off.
  const glowData=new Uint8Array(64*64*4).fill(255)
  for(let i=0;i<4096;i++){
    const x=(i%64-31.5)/32,y=(Math.floor(i/64)-31.5)/32
    glowData[i*4+3]=Math.round(clamp(1-Math.hypot(x,y))**2.2*255)
  }
  const glowTexture=new T.DataTexture(glowData,64,64)
  glowTexture.magFilter=T.LinearFilter
  glowTexture.needsUpdate=true
  const glowOpts={map:glowTexture,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}
  const blueAura=new T.SpriteMaterial({...glowOpts,color:0x139dff,opacity:.82})
  const redAura=new T.MeshBasicMaterial({...glowOpts,color:0xff0528,opacity:.76})
  for(const {g} of parts){
    if(g.name==='Iris turbine'||g.name==='Axial chassis'){
      const glow=new T.Sprite(blueAura)
      const centre=g.name==='Axial chassis'
      glow.position.set(0,centre?2.293:0,centre?2.766:.299)
      glow.scale.setScalar(centre?3.815:.926)
      g.add(glow)
    }else if(g.name==='Tail bridge'){
      sides(s=>{
        const glow=new T.Mesh(new T.PlaneGeometry(2.047,.412),redAura)
        glow.position.set(.827*s,.128,.487)
        glow.rotation.y=s*.072
        glow.rotation.z=s*.017
        g.add(glow)
      })
    }
  }
  let travel=0, gait=0, pace=0, ready=0
  const pivot=new V(), axisX=new V(1,0,0), axisY=new V(0,1,0), axisZ=new V(0,0,1)
  const turnQ=new T.Quaternion()
  function turn(g,x,y,z,axis,angle){
    pivot.set(x,y,z)
    turnQ.setFromAxisAngle(axis,angle)
    g.position.sub(pivot).applyQuaternion(turnQ).add(pivot)
    g.quaternion.premultiply(turnQ)
  }
  function update({form=0,from=form,t=1,dt=0,time=0,speed=0,steer=0,boost=false,fire=0,slam=0}={}){
    if(form===0)travel+=speed*dt
    ready=fire>.08?1:ready*Math.exp(-dt*3.75)
    pace+=(clamp(Math.abs(speed)/8)-pace)*(1-Math.exp(-dt*12))
    gait+=Math.sign(speed)*dt*pace*(3.75+Math.min(8.3,Math.abs(speed)*.201))
    const phaseSin=Math.sin(gait)*pace, phaseCos=Math.cos(gait)*pace
    const bob=-.339-.51*phaseSin*phaseSin+Math.sin(time*2.32)*.071*(1-pace)-slam*1.546
    const deploying=form===1 || (from===0 && form===2)
    const transition=from!==form&&t<1
    blueAura.opacity=.788+.061*Math.sin(time*14)+(boost?.233:0)
    for(const part of parts){
      const {g,sign,poses,joint,phase=0,spread=0,wheel,servo}=part
      const a=poses[from], b=poses[form]
      const progress=transition ? smooth((t-(deploying?phase:.279-phase))/.72) : 1
      const arc=4*progress*(1-progress)
      g.scale.lerpVectors(a.s,b.s,progress)
      g.visible=g.scale.x>.009
      if(!g.visible) continue
      g.position.lerpVectors(a.pos,b.pos,progress)
      g.quaternion.slerpQuaternions(a.q,b.q,progress)
      const road=(form===0?progress:0)+(from===0?1-progress:0)
      const giant=(form===1?progress:0)+(from===1?1-progress:0)
      const air=1-road-giant
      if(arc>0){
        g.position.x+=arc*spread
        g.position.y+=arc*(1.52+(servo?.9:0))
        if(servo)g.rotateX(-arc*1.491)
        if(wheel)g.rotateY(arc*1.055)
      }
      if(road>0){
        if(wheel){
          if(wheel===1)g.rotateY(-sign*steer*.291*road)
          g.rotateX(((-travel/(wheel===1?.49:.544))%(2*pi))*smooth(road))
        }else{
          turn(g,0,.413,0,axisZ,sign*steer*.045*road*clamp(Math.abs(speed)*.03))
          g.position.y+=.006*Math.sin(time*17)*road
          if(servo)g.rotateX(road*(boost?-.219:steer*steer*-.064))
        }
      }
      if(air>0 && servo)g.rotateX(air*sign*steer*.15)
      if(giant>0){
        const weight=smooth(giant)
        const stroke=phaseSin*sign, lift=Math.max(0,phaseCos*sign*Math.sign(speed))
        if(joint==='foot'||joint==='shin'||joint==='thigh'){
          // The two-link leg aims at a level ankle. The swing foot rises,
          // the support foot remains flat and both knees bend on impact.
          const y=6.974+bob-.204*pace-lift*1.437-.071, z=3.116*stroke+sign*.834*(1-pace)
          const reach=Math.min(6.963,Math.hypot(y,z))
          const knee=(Math.acos((3.327**2+3.647**2-reach**2)/(2*3.327*3.647))-pi+.019)*weight
          const hip=(Math.atan2(z,y)+Math.acos((3.327**2+reach**2-3.647**2)/(2*3.327*reach))+.007)*weight
          const lean=weight*(.116-.086*pace+.053*slam)
          if(joint==='foot'){
            g.position.y+=weight*(lift*1.437-.023)
            g.position.x+=lean*y
            g.position.z-=weight*(z+.108)
            g.rotateX(lift*.098*weight)
          }else{
            if(joint==='shin')turn(g,1.89,4.857,.022,axisX,knee)
            turn(g,1.634,8.184,0,axisX,hip)
            turn(g,1.634,8.184,0,axisZ,lean)
            g.position.y+=weight*(bob-.204*pace)
          }
        }else{
          if(joint==='arm'||joint==='upper'){
            const armArc=((-stroke*.526-.069+.064*sign)*(.997-.974*ready)+.073*fire-.44*slam)*weight
            if(joint==='arm'){
              turn(g,4.303,10.89,-.107,axisX,weight*((.321*pace-.934+.081*sign)*(1-ready)+.226*slam))
              turn(g,4.303,10.89,-.107,axisY,weight*.118*(1-ready))
              g.position.z+=fire*.684*weight
            }
            turn(g,4.09,14.313,.037,axisX,armArc)
            turn(g,4.09,14.313,.037,axisZ,weight*(.196*(1-ready)+.041*pace+.511*slam))
          }
          if(joint!=='hips'){
            turn(g,0,8.392,0,axisX,weight*(-.04-.121*pace-.32*slam+.073*fire))
            turn(g,0,9,0,axisY,sign*weight*((-.137*phaseSin+.116*(1-pace))*(1-ready)-.091*steer))
            if(joint==='head')g.rotateY(-steer*.278*weight)
          }
          g.position.y+=weight*(bob-.204*pace)
        }
      }
    }
    for(const {g,a,b} of linkages){
      g.visible=transition&&t>.006&&t<.994
      if(!g.visible)continue
      const extension=smooth(Math.min(t,1-t)*5)
      pivot.subVectors(b.position,a.position)
      g.position.lerpVectors(a.position,b.position,.5)
      g.scale.set(extension,pivot.length(),extension)
      g.quaternion.setFromUnitVectors(axisY,pivot.normalize())
    }
  }
  update()
  return {root,update}
}
