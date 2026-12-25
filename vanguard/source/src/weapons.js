import * as T from 'three'
import { assembly, finish, part, sides, lit, TAU } from './model-forge.js'
import { hardSurface, reflexGlass, stencil } from './gun-finish.js'
import {createCockpit,animateCockpit} from './cockpits.js'
import {createBridge,animateBridge} from './ship-bridge.js'
import {navalKinds} from './fleet.js'

const half=Math.PI*.5
const carbon=0x202832, black=0x0a1016, leather=0x222422, rubber=0x171a1e
const iron=0x374554, steel=0x657789, chrome=0x98abbc, tungsten=0x475466
const ceramic=0xcbd4de, brass=0xb6823f, signal=0xffa619
const cold=lit(0x30ccfa,1.13), red=lit(0xff572f,1.21), green=lit(0x36ecae,1.22)

function socket(m,x,y,z,r,rx=0,ry=0) {
  m.at(x,y,z,rx,ry,0,()=>{
    m.rod(black,[0,0,-.22*r],[0,0,.07*r],r,12)
    m.rod(steel,[0,0,.03*r],[0,0,.24*r],r*.785,12,r*.715)
    m.rod(black,[0,0,.22*r],[0,0,.281*r],r*.413,6)
  })
}
function collar(m,c,x,y,z,r,len,bevel=.002,n=32) {
  const d=len*.5, b=Math.min(bevel,d*.84,r*.3)
  m.at(x,y,z,half,0,0,()=>{
    m.lathe(c,0,0,[[-d,r-b],[-d+b,r],[d-b,r],[d,r-b]],n)
  })
}
function hollow(m,c,x,y,z,inner,outer,d,n=40,ratio=1) {
  const b=Math.min((outer-inner)*.26,d*.19)
  m.at(x,y,z,half,0,0,()=>{
    const a=d*.5
    const rings=[[-a,outer-b],[-a+b,outer],[a-b,outer],[a,outer-b],[a,inner+b],[a-b,inner],[-a+b,inner],[-a,inner+b],[-a,outer-b]]
    m.lathe(c,0,0,rings.map(([z,r])=>[z,r,r*ratio]),n,false)
  })
}
function tube(m,col,points,r,n=10) {
  for(let i=1;i<points.length;i++)m.rod(col,points[i-1],points[i],r,n)
}
function optic(m,p) {
  // A wide, through-bored reflex sight with a narrow coated inner edge.
  const y=.218,z=-.274
  m.box(black,0,.097,z,.151,.028,.192,.016,.004)
  m.box(iron,0,.111,z,.173,.02,.183,.018,.004)
  m.box(carbon,0,.127,z,.151,.021,.157,.012,.004)
  m.box(tungsten,0,.125,z+.092,.123,.033,.041,.009,.004)
  m.box(black,0,.13,z+.114,.102,.018,.008,.002)
  for(let i=-2;i<=2;i++)m.box(i<2?p.lamp:iron,i*.018,.131,z+.118,.012,.006,.002)
  hollow(m,black,0,y,z,.084,.106,.081,40,.81)
  hollow(m,iron,0,y,z-.008,.096,.11,.061,40,.81)
  hollow(m,steel,0,y,z+.031,.085,.102,.012,40,.81)
  hollow(m,carbon,0,y,z+.04,.084,.103,.009,40,.81)
  hollow(m,p.a,0,y,z+.044,.086,.088,.004,40,.81)
  hollow(m,steel,0,y,z-.042,.085,.101,.008,40,.81)
  for(const l of sides) {
    m.at(l*.088,.177,z,0,0,-l*.32,()=>{
      m.box(iron,0,0,0,.037,.114,.094,.013,.007)
      m.box(tungsten,l*.014,-.002,0,.017,.094,.076,.006,.002)
      m.box(p.a,l*.023,-.022,0,.004,.018,.067)
      socket(m,0,-.026,.048,.008)
    })
    m.box(carbon,l*.085,.119,z+.022,.047,.052,.117,.008,.005)
    socket(m,l*.088,.115,z+.079,.013)
    // Torx heads, elevation knob and detent marks.
    m.at(l*.122,.198,z,0,l*half,0,()=>{
      collar(m,black,0,0,-.019,.032,.029,.004)
      collar(m,steel,0,0,-.004,.027,.018)
      collar(m,iron,0,0,.006,.029,.023)
      for(let i=0;i<24;i++) m.at(0,0,0,0,0,i*TAU/24,()=>{
        m.box(i===0?signal:carbon,0,.029,.006,.004,.003,.018)
      })
      socket(m,0,0,.018,.017)
    })
  }
  for(let i=-6;i<=6;i++)m.at(0,y,z,0,0,i*.136,()=>{
    m.box(i%3===0?chrome:tungsten,0,.077,.045,.0018,.004,.0017)
  })
  m.box(iron,0,.305,z-.009,.071,.015,.064,.012,.004)
  m.box(p.a,0,.311,z-.009,.051,.009,.048,.009,.003)
  m.box(signal,0,.305,z+.024,.017,.004,.003)
}

function gauntlet(m,p) {
  const a=[-.571,-.298,-.108],b=[-.144,-.102,-.583]
  const pt=t=>a.map((v,i)=>v+(b[i]-v)*t)
  const sleeve=(c,t1,t2,r,r2,n=16)=>m.rod(c,pt(t1),pt(t2),r,n,r2)
  sleeve(carbon,-.09,.97,.127,.079)
  sleeve(iron,.06,.54,.141,.11)
  sleeve(p.w,.14,.466,.14,.122)
  sleeve(p.a,.24,.31,.138,.134)
  sleeve(tungsten,.435,.505,.128,.123)
  sleeve(carbon,.49,.725,.124,.102)
  // Two webbing seams follow the taper of the sleeve up to the wrist.
  const axis=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
  const front=new T.Vector3().crossVectors(axis,new T.Vector3(0,1,0)).normalize()
  const up=new T.Vector3().crossVectors(front,axis).normalize()
  for(const angle of [.293,.874]) {
    const radial=front.clone().multiplyScalar(Math.sin(angle)).addScaledVector(up,Math.cos(angle))
    const thread=t=>new T.Vector3(...pt(t)).addScaledVector(radial,.124-(t-.49)*.091).toArray()
    for(let i=0;i<12;i++){
      const t=.508+i*.017
      m.rod(i<2?signal:steel,thread(t),thread(t+.011),.00165,5)
    }
  }
  for(let i=0;i<6;i++) sleeve(i%2?0x364452:0x2f3c48,.519+i*.033,.542+i*.033,.121-.003*i,.118-.003*i)
  sleeve(rubber,.701,.854,.115,.098)
  sleeve(tungsten,.724,.75,.119,.115)
  sleeve(iron,.794,.821,.112,.109)
  sleeve(leather,.83,1,.098,.086)
  m.at(...pt(.598),.16,-.69,.24,()=>{
    m.box(iron,0,.111,0,.124,.034,.156,.024,.007)
    m.box(rubber,0,.129,0,.103,.027,.131,.017,.006)
    m.box(steel,0,.142,0,.075,.009,.057,.011)
    m.box(p.lamp,0,.147,0,.04,.003,.019)
    for(const l of sides) {
      for (const z of [-.045,.045])socket(m,l*.034,.141,z,.006,-half)
      m.box(l<0?tungsten:signal,l*.054,.121,0,.01,.017,.089,.004)
    }
    for(let i=-1;i<=1;i++)m.box(chrome,.01*i,.143,.044,.005,.002,.011)
  })
  // Left palm, curved underside grip and independent finger armour.
  m.at(-.128,-.091,-.574,-.138,.078,-.555,()=>{
    m.box(leather,0,0,0,.146,.179,.207,.044,.039)
    m.box(rubber,-.056,-.018,0,.062,.161,.172,.028,.018)
    m.box(iron,-.084,.006,0,.028,.106,.136,.019,.011)
    for(let i=-1;i<=1;i++)m.box(carbon,-.102,.012,.04*i,.011,.071,.026,.006,.004)
  })
  for(let i=0;i<4;i++) {
    const z=-.646+i*.047,dy=i===3?-.014:0
    const tip=[.088,-.048+dy,z]
    const middle=[.074,-.128+dy,z]
    const knuckle=[-.021,-.158+dy,z]
    tube(m,leather,[[-.103,-.115,z],knuckle,middle,tip],.029)
    m.rod(iron,[.086,-.102+dy,z],[.092,-.057+dy,z],.023,9,.019)
    m.rod(rubber,[-.069,-.134,z],[-.019,-.156,z],.031)
    m.box(tungsten,-.129,-.091,-.646+i*.045,.066,.065,.038,.012,.013)
  }
  // The thumb rests on the support rail, away from the muzzle.
  m.rod(leather,[-.142,-.091,-.517],[-.142,-.014,-.532],.053,12,.044)
  m.rod(leather,[-.144,-.032,-.511],[-.112,.04,-.604],.044,12,.037)
  m.rod(leather,[-.112,.04,-.604],[-.084,.053,-.682],.037,12,.028)
  m.rod(tungsten,[-.152,.004,-.547],[-.129,.044,-.601],.032,10,.028)
  m.rod(iron,[-.125,.056,-.622],[-.105,.07,-.661],.022,10,.016)
  m.rod(rubber,[-.123,.032,-.593],[-.112,.043,-.609],.04,12,.038)
}

function carbine(root,p,tool,medic) {
  const m=part(root,'receiver'),bolt=part(root,'bolt'),barrel=part(root,'slide')
  const accent=medic?0x0cb77e:tool?signal:p.a, body=medic?0x657384:tool?0x957855:0x384754, lamp=tool?green:p.lamp
  // A tapered load-bearing spine and separate outer shells show the bore,
  // handguard, return spring, bolt and clamping rails in distinct materials.
  m.box(black,0,-.032,-.259,.135,.148,.872,.023,.018)
  m.box(carbon,0,.012,-.208,.164,.132,.627,.034,.013)
  m.box(body,0,.029,-.206,.162,.098,.614,.026,.015)
  m.box(tungsten,0,.071,-.111,.111,.025,.427,.017,.005)
  m.box(black,0,.081,-.169,.074,.013,.471,.011,.003)
  m.box(steel,0,.083,.028,.133,.018,.202,.012,.005)
  m.box(carbon,0,.091,.028,.114,.012,.185,.012,.003)
  m.box(accent,0,.097,.073,.064,.008,.085,.007)
  for(const l of sides){
    m.box(iron,l*.052,.079,-.072,.019,.031,.189,.006,.004)
    for(let i=0;i<9;i++)m.box(carbon,l*.051,.096,-.153+i*.019,.029,.008,.012,.004,.002)
    for(const z of [-.066,.067])socket(m,l*.052,.098,z,.009,-half)
    m.box(black,l*.079,-.009,-.054,.037,.105,.309,.023,.01)
    m.box(p.w,l*.093,-.009,-.053,.023,.106,.264,.011,.006)
    m.box(accent,l*.103,-.008,-.052,.013,.072,.195,.005,.004)
    for(const z of [-.137,.031])socket(m,l*.11,-.009,z,.012,0,l*half)
    m.box(black,l*.082,-.028,-.315,.017,.129,.227,.014,.005)
    m.box(iron,l*.091,-.013,-.294,.013,.106,.186,.009,.004)
    m.box(rubber,l*.099,-.014,-.294,.012,.068,.155,.006,.002)
    for(let i=0;i<7;i++)m.box(i===6?signal:lamp,l*.107,-.017,-.35+.019*i,.005,.045,.009)
    m.box(steel,l*.084,.042,-.218,.016,.031,.045,.005)
    socket(m,l*.093,.042,-.218,.009,0,l*half)
  }
  // Exposed reciprocating charging sleeve behind the optic.
  m.box(black,0,.085,-.089,.066,.011,.158,.008)
  for(let i=0;i<9;i++) m.box(tungsten,0,.093,-.16+.015*i,.046,.006,.009,.002)
  bolt.box(iron,0,.103,-.13,.073,.031,.058,.01,.007)
  bolt.box(black,0,.104,-.101,.05,.017,.004,.002)
  bolt.box(steel,0,.115,-.128,.058,.014,.044,.007,.002)
  bolt.box(carbon,0,.124,-.128,.046,.007,.027,.004)
  bolt.box(lamp,0,.128,-.128,.024,.003,.007)
  bolt.box(iron,-.089,.069,-.359,.112,.032,.064,.009,.006)
  bolt.box(carbon,-.145,.071,-.359,.042,.043,.097,.011,.008)
  for(let i=0;i<5;i++)bolt.box(tungsten,-.147,.094,-.39+i*.016,.033,.006,.007,.001)
  m.box(black,0,-.142,-.36,.111,.146,.162,.02,.009)
  m.box(iron,0,-.228,-.369,.103,.13,.154,.016,.011)
  for(let i=0;i<5;i++)m.box(carbon,0,-.22,-.424+i*.026,.107,.098,.013)
  // Segmented forend and vented heat shroud.
  m.box(accent,0,-.006,-.618,.166,.143,.342,.021,.012)
  m.box(iron,0,.065,-.626,.126,.042,.361,.013,.006)
  for(let i=0;i<13;i++){
    const z=-.444-i*.027
    m.box(i===12?accent:tungsten,0,.088,z,.071,.015,.019,.002,.003)
  }
  for (const l of sides){
    m.at(l*.068,.042,-.636,0,0,-l*.836,()=>{
      m.box(p.w,0,0,0,.067,.037,.307,.01,.005)
      for(let i=0;i<7;i++)m.box(black,0,.019,-.12+.04*i,.039,.003,.024,.004)
    })
    m.box(carbon,l*.081,-.036,-.648,.031,.06,.281,.012,.005)
    for(let i=0;i<8;i++)m.box(iron,l*.096,-.036,-.755+i*.031,.018,.049,.019,.004,.002)
    for(const z of [-.452,-.779])socket(m,l*.082,.017,z,.011,0,l*half)
  }
  collar(barrel,black,0,.007,-.873,.052,.361)
  collar(barrel,steel,0,.007,-.821,.075,.069,.009)
  collar(barrel,accent,0,.007,-.848,.073,.019)
  if(tool) {
    for(let i=0;i<6;i++) {
      collar(barrel,iron,0,.008,-.899-i*.043,.081,.038,.005)
      collar(barrel,green,0,.008,-.913-i*.043,.084,.017)
    }
    for(const l of sides)barrel.box(accent,l*.081,.006,-1,.035,.109,.303,.01,.007)
    if(medic) {
      barrel.box(ceramic,0,.084,-1,.116,.028,.153,.013,.007)
      barrel.box(accent,0,.099,-1,.077,.004,.021)
      barrel.box(accent,0,.099,-1,.021,.005,.089)
    }
  } else {
    collar(barrel,iron,0,.007,-.926,.059,.091)
    collar(barrel,black,0,.007,-1.035,.065,.147)
    for(let i=0;i<5;i++)collar(barrel,tungsten,0,.007,-.982-i*.025,.071,.013)
    collar(barrel,accent,0,.007,-1.111,.072,.022)
  }
  collar(barrel,carbon,0,.007,-1.145,.079,.056,.007)
  hollow(barrel,steel,0,.007,-1.174,.056,.079,.024)
  optic(m,p)
  gauntlet(m,p)
  return [[0,.007,-1.193]]
}

function warning(m,x,y,z,w,d) {
  m.box(black,x,y,z,w,.005,d,.003)
  const n=Math.ceil(w/d*1.6),unit=w/n
  for(let i=0;i<n;i++)m.at(x-w*.5+(i+.5)*unit,y+.003,z,-half,0,0,()=>{
    const a=unit*.25,b=d*.46
    m.decal(signal,[[-a*1.86,-b],[-.04*a,-b],[a*1.86,b],[.04*a,b]])
  })
}
function deck(m,p,kind) {
  const boat=kind==='boat',light=kind==='scout'
  const width=boat?.701:light?.624:.561
  m.box(carbon,0,-.62,-.722,2.127,.25,1.004,.154,.045)
  m.box(iron,0,-.479,-.849,1.77,.102,.666,.072,.024)
  for(let i=-4;i<=4;i++)m.box(black,i*.092,-.434,-1.006,.063,.026,.164,.011,.006)
  for (const l of sides) {
    m.at(l*width,-.459,-.763,-.04,l*.057,-l*.067,()=>{
      m.box(black,0,-.011,0,.53,.185,.834,.069,.028)
      m.box(p.w,0,.044,0,.498,.115,.802,.075,.021)
      m.box(iron,l*.189,.084,0,.094,.041,.599,.026,.006)
      m.box(p.a,l*.012,.101,.018,.227,.039,.713,.037,.012)
      m.box(carbon,l*.012,.121,.107,.172,.015,.405,.017,.006)
      m.box(tungsten,l*.012,.128,.123,.156,.023,.361,.014,.007)
      m.box(black,l*.012,.141,.126,.142,.009,.323,.014)
      for(let i=0;i<10;i++)m.at(l*.012,.147,.013+i*.027,.31,0,0,()=>{
        m.box(i===0?p.lamp:iron,0,0,0,.132,.018,.019,.004,.003)
      })
      m.box(carbon,-l*.171,.116,-.179,.088,.057,.337,.02,.008)
      m.box(steel,-l*.171,.143,-.128,.069,.011,.184,.017,.003)
      for (const z of [-.298,-.119,.119,.298]) {
        socket(m,l*.19,.106,z,.016,-half)
        if(z>.1)socket(m,-l*.17,.103,z,.014,-half)
      }
      m.box(black,-l*.171,.124,-.011,.07,.041,.018,.003)
      m.box(p.lamp,-l*.171,.124,.001,.059,.017,.006)
      warning(m,l*.012,.123,-.268,.157,.039)
      m.box(iron,l*.012,.121,-.165,.173,.008,.117,.008)
      m.box(tungsten,l*.067,.126,-.158,.031,.004,.08)
      m.box(p.lamp,l*.067,.13,-.158,.012,.007,.058)
      for(let i=0;i<4;i++)m.box(i===3?signal:chrome,-l*.027,.127,-.19+i*.019,.071,.006,.01)
    })
    // Tilted identification plates, below the pilot's line of sight.
    m.box(iron,l*width,-.322,-.842,.209,.073,.067,.011,.007)
    m.at(l*width,-.288,-.842,-.66,-l*.33,0,()=>{
      m.box(tungsten,0,0,0,.254,.062,.023,.007,.004)
      m.box(carbon,0,0,.011,.208,.046,.009,.004,.002)
      for (const j of sides)socket(m,j*.114,0,.012,.007)
    })
    if (boat) {
      // Tubular bow rails, posts and navigation lights.
      for(const z of [-1.398,-.792]) {
        m.cyl(steel,l*.943,-.428,z,.025,.287,12)
        m.cyl(iron,l*.943,-.529,z,.048,.066)
      }
      const rail=[ [l*1.207,-.272,-.395],[l*.943,-.272,-.793],[l*.943,-.272,-1.391],[l*.661,-.279,-1.558] ]
      tube(m,chrome,rail,.019,12)
      tube(m,iron,rail.map(([x,y,z])=>[x,y-.135,z]),.013,12)
      m.cyl(carbon,l*.704,-.369,-1.459,.064,.178,14)
      m.cyl(l>0?green:red,l*.704,-.263,-1.459,.055,.046)
      m.cyl(steel,l*.704,-.234,-1.459,.061,.021)
    } else {
      m.box(black,l*.936,-.469,-.657,.191,.19,.506,.037,.014)
      for(let i=0;i<5;i++)m.box(steel,l*.936,-.36,-.787+i*.073,.173,.041,.037,.01,.005)
    }
  }
}
function cannon(m,slide,p,x,y,r,rail) {
  // The barrel, brake and recoil sleeve slide inside a fixed mount.
  collar(m,carbon,x,y,-.572,r*1.48,.404,.02)
  for (const l of sides) m.at(x,y,-.458,0,0,l*.37,()=>{
    m.box(iron,0,r*1.465,0,r*.38,.022,.169,.011,.005)
    m.box(black,0,r*1.465+.012,0,r*.271,.009,.136,.006,.003)
    for(let i=0;i<5;i++)m.box(i===0?signal:tungsten,0,r*1.465+.017,-.051+i*.024,r*.226,.008,.011,.002)
  })
  collar(m,iron,x,y,-.654,r*1.537,.201,.011)
  for(let i=0;i<12;i++)m.at(x,y,-.659,0,0,i*TAU/12,()=>{
    m.box(i===0?p.a:steel,0,r*1.509,0,r*.568,r*.12,.166,.009,.004)
    for (const z of [-.048,.048])socket(m,0,r*1.566,z,r*.095,-half)
  })
  collar(m,black,x,y,-.779,r*1.397,.073)
  collar(m,p.a,x,y,-.775,r*1.415,.032)
  collar(slide,steel,x,y,-.774,r*1.056,.608,.012)
  collar(slide,chrome,x,y,-.976,r*1.065,.194)
  collar(slide,black,x,y,-1.046,r*1.149,.06)
  collar(slide,iron,x,y,-1.285,r,1.111,.012)
  for(let i=0;i<6;i++){
    const z=-1.061-.032*i
    collar(slide,i===1?p.lamp:tungsten,x,y,z,r*1.114,.022,.004)
  }
  collar(slide,p.w,x,y,-1.413,r*1.078,.313,.007)
  collar(slide,p.a,x,y,-1.351,r*1.093,.079)
  collar(slide,p.a,x,y,-1.411,r*1.093,.016)
  collar(slide,carbon,x,y,-1.637,r*1.065,.124,.007)
  for(let i=0;i<5;i++)collar(slide,steel,x,y,-1.597-.018*i,r*1.099,.006)
  collar(slide,black,x,y,-1.787,r*.947,.234)
  collar(slide,iron,x,y,-1.845,r*1.213,.211,.016)
  for(let i=0;i<12;i++)slide.at(x,y,-1.843,0,0,i*TAU/12,()=>{
    slide.box(carbon,0,r*1.18,0,r*.475,.012,.118,.004)
    for(let j=0;j<3;j++)slide.box(black,0,r*1.219,.038*j-.038,r*.427,.009,.019)
  })
  collar(slide,tungsten,x,y,-1.954,r*1.186,.029)
  if(rail) {
    for (const side of sides){
      slide.box(iron,x+side*r*.824,y+.046,-1.317,.059,.039,.962,.01,.007)
      slide.box(p.w,x+side*r*.817,y+.067,-1.317,.045,.023,.764,.009,.005)
    }
    slide.box(black,x,y+r,-1.308,r*1.25,.063,1.057,.016,.009)
    slide.box(cold,x,y+r+.031,-1.332,r*.83,.021,.963,.009)
    for(let i=0;i<8;i++)slide.box(tungsten,x,y+r+.042,-.891-.125*i,r*1.21,.014,.024,.004,.002)
  } else {
    slide.box(carbon,x,y+r*1.057,-1.339,.038,.019,.379,.006)
    slide.box(tungsten,x,y+r*1.121,-1.344,.021,.011,.346,.004)
  }
}
function rocketPods(m,slide,p) {
  for(const l of sides) {
    m.at(l*.5,-.591,-.962,.083,0,0,()=>{
      m.box(black,0,0,0,.594,.528,.982,.057,.041)
      m.box(p.w,0,.006,0,.568,.551,.887,.042,.027)
      collar(m,iron,0,-.063,-.382,.156,.476,.017)
      collar(m,black,0,-.063,-.568,.17,.083,.009)
      collar(m,p.a,0,-.063,-.56,.174,.029)
      for(const z of [-.342,.019,.285]) {
        m.box(iron,0,.025,z,.611,.56,.077,.015,.011)
        for(const s of sides)socket(m,s*.234,.303,z,.022,-half)
      }
      m.box(p.a,0,.27,-.135,.403,.042,.29,.027,.006)
      warning(m,0,.294,-.204,.334,.041)
    })
    slide.at(l*.5,-.307,-.962,.083,0,0,()=>{
      collar(slide,carbon,0,0,0,.148,1.063,.022)
      collar(slide,steel,0,0,-.5,.175,.161,.007)
      collar(slide,black,0,0,-.557,.184,.064,.005)
      for(let i=0;i<4;i++)collar(slide,i===2?signal:iron,0,0,-.209-.047*i,.161,.026)
      collar(slide,p.a,0,0,.046,.152,.304)
      collar(slide,p.w,0,0,.292,.152,.134)
      hollow(slide,iron,0,0,.522,.11,.163,.049,32)
      collar(slide,black,0,0,.503,.111,.034)
      for(let i=0;i<6;i++)slide.at(0,0,.521,0,0,i*TAU/6,()=>{
        socket(slide,0,.136,.027,.011)
      })
      slide.box(tungsten,0,.153,-.007,.098,.031,.711,.014,.007)
      slide.box(black,0,.169,-.066,.069,.02,.513,.011,.004)
      for(let i=0;i<6;i++)slide.box(i===5?signal:p.lamp,0,.18,-.282+i*.068,.034,.006,.039)
    })
  }
}
function mounted(root,p,kind) {
  const m=part(root,'chassis'),slide=part(root,'slide'),bolt=part(root,'bolt')
  const beam=kind==='beam',boat=kind==='boat',scout=kind==='scout',missile=kind==='missile'
  const light=boat||scout, dual=beam||light||p.race===1
  if(missile)rocketPods(m,slide,p)
  else deck(m,p,kind)
  if(light||missile){
    m.box(iron,0,-.421,-.81,.371,.221,.451,.064,.022)
    m.box(tungsten,0,-.316,-.821,.327,.072,.308,.046,.011)
    m.box(black,0,-.279,-.838,.271,.039,.274,.036,.007)
    for(let i=-3;i<=3;i++) {
      m.box(i===0?p.lamp:steel,.032*i,-.258,-.889,.016,.014,.093,.004)
      m.box(carbon,.032*i,-.248,-.788,.02,.029,.057,.004,.005)
    }
    for (const l of sides)socket(m,.142*l,-.275,-.726,.012,-half)
    warning(m,0,-.277,-.697,.221,.032)
    m.box(carbon,0,-.397,-.585,.239,.118,.012,.004,.003)
    for(const l of sides) socket(m,l*.105,-.367,-.578,.009)
    for(let i=0;i<3;i++)m.box(i===0?p.a:tungsten,0,-.409-i*.017,-.577,.201,.009,.013,.002)
    if(!missile)for(let i=0;i<8;i++)m.box(i===7?signal:steel,-.073+.021*i,-.367,-.578,.014,.023,.006)
  }
  if(missile)return [[-.5,-.26,-1.558],[.5,-.26,-1.558]]
  const tubes=dual?sides:[0], x=light?.324:beam?.225:.18, y=light?-.42:-.459
  const r=light?.064:dual?.083:.119
  for(const l of tubes) {
    cannon(m,slide,p,l*x,y,r,beam||p.race===2)
    for (const s of sides){
      const xx=l*x+r*.994*s
      const yy=y+r*1.027
      collar(m,black,xx,yy,-.603,.024,.389,.005,16)
      collar(m,steel,xx,yy,-.778,.026,.096,.003,16)
      collar(bolt,chrome,xx,yy,-.907,.014,.301,.003,16)
      collar(bolt,iron,xx,yy,-1.028,.019,.103,.003,16)
      tube(m,black,[[xx,yy,-.654],[xx+s*.016,yy+.036,-.617],[xx+s*.016,yy+.036,-.557],[xx,yy,-.513]],.013,8)
      m.box(tungsten,xx,yy,-.65,.048,.059,.029,.008,.004)
    }
    if(light) {
      for(let i=0;i<4;i++) {
        const a=i*half
        const cx=l*x+Math.sin(a)*r,cy=y+Math.cos(a)*r
        collar(slide,tungsten,cx,cy,-1.079,.024,.573,.003,12)
      }
      collar(slide,iron,l*x,y,-1.178,r*1.378,.061,.007)
    }
  }
  return tubes.map(l=>[l*x,y,-1.983])
}

// Shoulder-fired tube, heat shields, clamps and folding reflex sight.
function launcher(root,p){
  const m=part(root,'receiver'),tube=part(root,'slide')
  const olive=0x5a6745
  collar(tube,olive,.036,.016,-.49,.119,1.36,.006)
  for(const z of [.09,-.14,-.24,-.69,-.9,-1.15]){
    collar(tube,black,.036,.016,z,.129,.049)
    collar(tube,steel,.036,.016,z,.131,.015)
    for(const s of sides)socket(tube,.036+s*.121,.025,z,.014,0,s*half)
  }
  for(let i=0;i<16;i++)collar(tube,rubber,.036,.016,-.312-i*.021,.124,.013)
  for(const z of [-.78,-.825,-1.05])collar(tube,signal,.036,.016,z,.121,.029)
  collar(tube,iron,.036,.016,-1.169,.148,.127,.01)
  hollow(tube,black,.036,.016,-1.23,.104,.155,.069)
  m.box(iron,-.064,.106,-.31,.12,.074,.34,.009,.008)
  m.box(black,-.124,.11,-.293,.015,.052,.245,.006)
  m.box(green,-.133,.12,-.222,.005,.009,.044)
  m.box(iron,0,.142,-.271,.071,.051,.157,.004)
  m.box(rubber,-.04,-.121,-.576,.096,.177,.123,.02)
  optic(m,p)
  gauntlet(m,p)
  return [[.036,.016,-1.277]]
}

export function createWeapon(kind,p) {
  if(navalKinds.includes(kind))return createBridge(kind,p)
  if(kind==='heli'||kind==='fighter'||kind==='bomber')return createCockpit(kind,p)
  const root=assembly(),medic=kind==='medic',foot=kind==='at'||kind==='infantry'||kind==='engineer'||medic
  const muzzles=kind==='at'?launcher(root,p):foot?carbine(root,p,kind==='engineer'||medic,medic):mounted(root,p,kind)
  finish(root,true)
  hardSurface(root)
  if(foot) {
    reflexGlass(root,.218,-.272,.084,.0682)
    if(kind==='at')stencil(root,'AT–6    /    HEAT',-.134,.104,-.351,.115,.024,0,-half)
    else stencil(root,medic?'XR–9  /  MED':kind==='engineer'?'E–09  /  ARC':'VX–41  /  MOD. II',-.112,-.008,-.049,.131,.033,0,-half)
    if(kind!=='at')stencil(root.getObjectByName('bolt'),'R–07',0,.104,-.0986,.035,.014)
  } else if(kind==='missile') {
    stencil(root,'M–27   /   MLRS',0,-.367,-.578,.166,.035)
  } else {
    const w=kind==='boat'?.701:kind==='scout'?.624:.561
    for(const l of sides) {
      const label=l===1?({beam:'L–09    FLUX',tank:'T–11    M.B.T.',boat:'S–07   NAVY',scout:'R–41    SCOUT'}[kind]):'NO   STEP'
      stencil(root,label,l*(w-.0042),-.278,-.8297,.166,.035,-.66,-l*.33)
    }
  }
  for (const [i,pt] of muzzles.entries()) {
    const marker=new T.Object3D()
    marker.name=i?'muzzle2':'muzzle'
    marker.position.set(...pt)
    root.getObjectByName('slide').add(marker)
  }
  root.name=kind
  root.userData.foot=foot
  animateGun(root,0,false,0,0)
  return root
}

export function animateGun(root,t,moving=false,recoil=0,ads=0,aspect=1.6,e,state) {
  if(root.userData.bridge)return animateBridge(root,t,moving,recoil,ads,aspect,e,state)
  if(root.userData.cockpit)return animateCockpit(root,t,moving,recoil,ads,aspect,e,state)
  const foot=root.userData.foot
  const loose=1-ads
  const cycle=t*(foot?11:7)
  const sway=(moving?Math.sin(cycle)*.011:Math.sin(t*1.71)*.0019)*loose
  const rise=(moving?Math.sin(cycle*2)*.009:Math.sin(t*2.19)*.0024)*loose
  const pull=Math.max(0,Math.min(1,recoil))
  if(foot) {
    const lateral=Math.min(.271,.091+.161*aspect)
    root.position.set(lateral*loose+sway,-.218-.113*loose+rise,-.142-.293*loose+pull*.043)
    root.rotation.set(.067*loose+pull*(.039-.027*ads),.132*loose+sway*.38,-.057*loose+sway*.8,'YXZ')
  }else {
    root.position.set(sway*.51,-ads*.294+rise*.55,0)
    root.rotation.set(.022*pull,0,sway*.52,'YXZ')
  }
  for(const n of root.children) {
    if(n.name==='slide')n.position.z=pull*(foot?.026:.141)
    if(n.name==='bolt')n.position.z=Math.sin(Math.PI*Math.pow(pull,.613))*(foot?.085:.128)
  }
}
