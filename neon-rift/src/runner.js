import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const V = THREE.Vector3
const { sin, cos, PI, sqrt, max, min } = Math
const { clamp, damp } = THREE.MathUtils
const rubber = 0x121721, shell = 0x293341, steel = 0x465463, edge = 0x798a97
const ivory = 0xb9c8cc, voidBlack = 0x080c13, orange = 0xff4514, coal = 0x1b232d
const ice = 0x71ffff, cyan = 0x00cfe5, amber = 0xff7020

// A seamless, seeded stipple catches the rim lights on the wet armor.
function patina() {
  const size=256, data=new Uint8Array(size*size*4)
  let seed=1451
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<size*size;i++){
    const x=(i%size)*PI/128, y=Math.floor(i/size)*PI/128
    const wear=188+44*rand()+10*sin(x*5+sin(y*2))+8*cos(y*7+cos(x*4))+(rand()<.022?-88:0)
    data.set([wear,wear,wear,255],i*4)
  }
  for (let i=0;i<110;i++){
    const a=rand()*size,b=rand()*size,dx=rand()-.5,dy=rand()-.5,len=3+rand()*56
    const value=i%2?246:133
    for(let j=0;j<len;j++){
      const k=((Math.floor(a+dx*j)&255)+((Math.floor(b+dy*j)&255)<<8))*4
      data.set([value,value,value,255],k)
    }
  }
  const map=new THREE.DataTexture(data,size,size)
  map.wrapS=map.wrapT=THREE.RepeatWrapping
  map.minFilter=THREE.LinearMipmapLinearFilter
  map.magFilter=THREE.LinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  return map
}

// All rigid detail on each bone is baked down to a solid and a luminous mesh.
function workshop() {
  const map=patina()
  const solid = new THREE.MeshStandardMaterial({
    vertexColors:true, roughness:.54, metalness:.34,
    map, roughnessMap:map, bumpMap:map, bumpScale:.00072
  })
  const lamp = new THREE.MeshBasicMaterial({ vertexColors:true, toneMapped:false })
  const parts = new Map()
  const transform = new THREE.Matrix4()
  const turn = new THREE.Euler()
  const color = new THREE.Color()
  function place(parent, geo, tint, x=0, y=0, z=0, rx=0, ry=0, rz=0) {
    const lit = tint === ice || tint === cyan || tint === amber
    const types = parts.get(parent) || []
    parts.set(parent, types)
    const buf = types[+lit] ??= { pos:[], norm:[], rgb:[], ix:[] }
    transform.makeRotationFromEuler(turn.set(rx,ry,rz,'YXZ')).setPosition(x,y,z)
    geo.applyMatrix4(transform)
    const p = geo.getAttribute('position')
    const first = buf.pos.length / 3
    buf.pos.push(...p.array)
    buf.norm.push(...geo.getAttribute('normal').array)
    color.setHex(tint)
    for (let i = 0; i < p.count; i++) buf.rgb.push(color.r,color.g,color.b)
    if (geo.index) for (const i of geo.index.array) buf.ix.push(first+i)
    else for (let i = 0; i < p.count; i++) buf.ix.push(first+i)
    geo.dispose()
  }
  function bake() {
    for (const [group, types] of parts) {
      types.forEach(({pos,norm,rgb,ix}, lit) => {
        const geo = new THREE.BufferGeometry()
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos,3))
        geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm,3))
        geo.setAttribute('color', new THREE.Float32BufferAttribute(rgb,3))
        if(!lit){
          const uv=[]
          for(let i=0;i<pos.length;i+=3)
            uv.push(2.9*pos[i]+1.8*pos[i+2],2.7*pos[i+1]-2*pos[i+2])
          geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
        }
        geo.setIndex(ix)
        const mesh = new THREE.Mesh(geo, lit ? lamp : solid)
        mesh.castShadow = !lit
        group.add(mesh)
      })
    }
    parts.clear()
  }
  function box(g,c,x,y,z,w,h,d,r=0,rx=0,ry=0,rz=0) {
    place(g, r ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz)
  }
  function pin(g,c,x,y,z,r,d,ry=0,n=12) {
    place(g,new THREE.CylinderGeometry(r,r,d,n),c,x,y,z,PI/2,ry)
  }
  function cable(g,c,r,points) {
    const curve = new THREE.CatmullRomCurve3(points.map(v => new V(...v)))
    place(g,new THREE.TubeGeometry(curve,points.length*3,r,6),c)
  }
  // Local XY silhouette, with an optional rotation onto a side or a sloping surface.
  function plate(g,c,points,x,y,z,depth=.01,b=.002,rx=0,ry=0,rz=0) {
    const path = new THREE.Shape(points.map(([a,b])=>new THREE.Vector2(a,b)))
    const geo = new THREE.ExtrudeGeometry(path,{depth,bevelEnabled:b>0,
      bevelSize:b,bevelThickness:b,bevelSegments:1})
    geo.translate(0,0,-depth/2)
    place(g,geo,c,x,y,z,rx,ry,rz)
  }
  // Cross sections from the bottom up, each with its own width, depth and offset.
  function loft(g,c,rings,power=.72,steps=16) {
    const pts=[], ix=[]
    const spow = x => Math.sign(x)*Math.abs(x)**power
    for (const [y,w,d,z=0,x=0] of rings) {
      for (let i=0; i<steps; i++) {
        const theta = 2*PI*i/steps
        pts.push(x + w*.5*spow(cos(theta)),y,z + d*.5*spow(sin(theta)))
      }
    }
    for (let j=0;j<rings.length-1;j++) for (let i=0;i<steps;i++) {
      const a = j*steps + i, b = j*steps + (i+1)%steps
      ix.push(a,a+steps,b,b,a+steps,b+steps)
    }
    for (let i=1;i<steps-1;i++) {
      const u=(rings.length-1)*steps
      ix.push(0,i,i+1,u,u+i+1,u+i)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3))
    geo.setIndex(ix)
    geo.computeVertexNormals()
    place(g,geo,c)
  }
  return {box,pin,cable,plate,loft,bake,map}
}

function helmet(head, {box,pin,cable,plate,loft}) {
  loft(head, rubber, [[-.025,.15,.16],[.035,.185,.22,-.012],[.092,.222,.27,-.016],
    [.195,.24,.298,-.006],[.24,.193,.246],[.267,.106,.13]],.76)
  // Recessed wraparound optical slit and a stepped, split crown.
  loft(head, voidBlack, [[.094,.226,.292,-.016],[.112,.255,.335,-.015],
    [.171,.262,.334,-.011],[.20,.25,.302,-.008]],.76)
  loft(head, cyan, [[.134,.258,.338,-.015],[.152,.264,.343,-.012]],.76)
  loft(head, ice, [[.14,.261,.344,-.014],[.146,.265,.346,-.013]],.76)
  loft(head, shell, [[.172,.272,.356,-.01],[.188,.278,.354,-.009],
    [.227,.255,.31,-.002],[.26,.205,.263],[.282,.131,.19],[.288,.096,.114]],.77)
  loft(head, coal, [[.025,.156,.193],[.079,.222,.269,-.009],[.12,.253,.312,-.008]],.62)
  box(head,voidBlack,0,.118,.147,.101,.072,.033,.009)
  box(head,rubber,0,.18,.162,.079,.033,.025,.004)
  box(head,steel,0,.18,.176,.064,.012,.002)
  box(head,ice,0,.144,.166,.089,.007,.004)
  box(head,shell,0,.108,.165,.054,.033,.013,.003)
  for(let i=-1;i<=1;i++) box(head,voidBlack,i*.012,.108,.172,.007,.021,.003)
  for (const s of [-1,1]) {
    plate(head,shell,[[-.047*s,-.014],[.032*s,-.033],[.053*s,-.01],
      [.04*s,.021],[-.011*s,.038],[-.041*s,.022]],.075*s,.209,.143,.009,.002,-.49,.63*s)
    pin(head,steel,.106*s,.201,.129,.005,.006,.74*s)
    cable(head,voidBlack,.0035,[[.027*s,.179,.168],[.03*s,.228,.152],[.035*s,.252,.134],
      [.038*s,.29,.04],[.052*s,.28,-.075],[.067*s,.211,-.155]])
    cable(head,steel,.0035,[[.121*s,.18,.094],[.114*s,.211,.083],[.089*s,.261,.047],
      [.056*s,.282,.026]])
    box(head,coal,.124*s,.126,0,.035,.127,.108,.012,.21)
    pin(head,voidBlack,.14*s,.121,-.004,.054,.02,s*PI/2)
    pin(head,steel,.152*s,.121,-.004,.038,.012,s*PI/2,8)
    pin(head,rubber,.159*s,.121,-.004,.024,.005,s*PI/2)
    pin(head,amber,.162*s,.121,-.004,.011,.004,s*PI/2)
    plate(head,coal,[[-.09,-.038],[-.042,.045],[.032,.064],[.081,.028],[.058,-.018],[0,-.05]],
      .103*s,.072,-.059,.016,.004,0,PI/2)
    box(head,steel,.104*s,.101,.113,.058,.055,.023,.006,-.15,.66*s)
    for (let i=0;i<3;i++) box(head,voidBlack,.104*s,.087+i*.013,.127,.036,.006,.008,0,-.15,.66*s)
    box(head,orange,.06*s,.203,.164,.019,.006,.006,.001,-.43,.64*s)
  }
  box(head,coal,0,.056,-.151,.085,.077,.05,.011,-.24)
  for(let i=0;i<3;i++) box(head,voidBlack,0,.043+i*.014,-.177,.06,.006,.01)
  box(head,ice,0,.144,-.188,.113,.009,.009,.002)
}

function rig(torso,hips,{box,pin,cable,plate,loft}) {
  loft(hips, rubber, [[-.083,.31,.21],[.027,.402,.277,.009],[.117,.37,.245],[.159,.32,.22]])
  loft(hips, coal, [[.056,.408,.279],[.067,.416,.288],[.13,.399,.281],[.136,.367,.26]],.56)
  box(hips,voidBlack,0,.087,.148,.161,.09,.028,.009)
  box(hips,steel,0,.095,.17,.115,.057,.022,.006)
  box(hips,coal,0,.092,.182,.085,.035,.008,.003)
  box(hips,cyan,0,.095,.188,.017,.027,.003)
  loft(torso, rubber, [[.071,.317,.194],[.145,.318,.226],[.232,.329,.226],
    [.337,.39,.249],[.433,.49,.282,-.01],[.512,.512,.29,-.017],
    [.558,.493,.25],[.639,.264,.21],[.69,.16,.165]],.83)
  loft(torso,coal,[[.279,.366,.226],[.36,.444,.283],[.494,.544,.334,-.007],
    [.568,.497,.294,-.014],[.615,.368,.243]],.59)
  loft(torso,voidBlack,[[.571,.183,.197],[.728,.154,.144]],.85)
  for(let i=0;i<3;i++){
    const y=.173+i*.05
    loft(torso,i===0?rubber:coal,[[y-.024,.321+i*.014,.239],[y+.015,.35+i*.017,.26],
      [y+.023,.34+i*.015,.249]],.57)
  }
  for (const s of [-1,1]) {
    const side = pts => pts.map(([x,y]) => [x*s,y])
    for(let i=0;i<2;i++){
      box(hips,rubber,s*(.134+i*.066),.049,.135-i*.052,.082,.172,.066,.01,.05,s*(.27+.8*i))
      box(hips,shell,s*(.144+i*.079),.093,.169-i*.059,.073,.053,.019,.005,.05,s*(.27+.8*i))
      box(hips,steel,s*(.15+i*.081),.073,.178-i*.068,.027,.02,.006,.001,.05,s*(.27+.8*i))
      box(hips,i?orange:shell,s*(.145+i*.08),.018,.171-i*.073,.019,.064,.009,.002,.05,s*(.27+.8*i))
    }
    box(hips,coal,s*.196,.067,-.071,.069,.111,.101,.009,0,-s*.44)
    cable(torso,voidBlack,.019,[[s*.084,.168,.1],[s*.121,.275,.11],[s*.196,.405,.111],[s*.221,.52,.086]])
    cable(torso,steel,.009,[[s*.072,.147,.122],[s*.096,.25,.131],[s*.168,.356,.13],[s*.194,.478,.125]])
    // Overlapping shoulder blades with a recessed radial vent.
    plate(torso,shell,side([[-.086,-.103],[-.009,-.066],[.083,.013],[.099,.095],
      [.055,.12],[-.089,.108],[-.105,.037]]),s*.144,.448,.145,.042,.006,0,s*.24)
    plate(torso,steel,side([[-.074,-.004],[.09,.054],[.097,.096],[.049,.12],
      [-.083,.11]]),s*.145,.445,.17,.018,.004,-.06,s*.26)
    box(torso,rubber,s*.148,.44,.178,.139,.04,.013,.003,-.12,s*.24,s*.49)
    box(torso,shell,s*.15,.443,.187,.119,.015,.004,0,-.12,s*.24,s*.49)
    box(torso,orange,s*.166,.451,.184,.027,.006,.004,0,-.12,s*.24,s*.49)
    for(let i=0;i<3;i++)
      box(torso,rubber,s*.16,.49+i*.013,.188,.077,.006,.009,0,0,s*.24,s*.33)
    for(let i=0;i<2;i++) {
      plate(torso,shell,side([[-.072,-.055],[.058,.008],[.067,.051],[-.077,.002]]),
        s*(.125-.01*i),.346-i*.061,.135-i*.006,.026,.003,0,s*.28)
    }
    box(torso,steel,s*.222,.569,.023,.057,.046,.208,.01,-.11,0,-s*.29)
    box(torso,shell,s*.222,.59,.052,.052,.011,.044,.002,-.13,0,-s*.29)
    // Harness straps curve inward toward the power bus.
    for(let i=0;i<4;i++) {
      const x=s*(.108+.017*i), y=.42+.052*i, z=.211-.004*i*i
      box(torso,rubber,x,y,z,.06,.071,.033,.005,-.18*i,s*.21,-s*.32)
      box(torso,i===2?steel:shell,x,y,z+.019,.05,.043,.011,.003,-.18*i,s*.21,-s*.32)
      pin(torso,edge,x,y,z+.026,.005,.005,s*.21)
    }
    plate(torso,shell,side([[-.09,-.126],[.087,-.069],[.099,.067],[.021,.115],[-.11,.093]]),
      s*.127,.458,-.155,.035,.007,-.105,-s*.2)
  }
  // Spinal mounting rail and power cells.
  box(torso,voidBlack,0,.375,.166,.117,.409,.089,.023)
  for(let i=0;i<7;i++){
    const y=.167+i*.063
    const z=.185+.044*sin(i*.42)
    box(torso,rubber,0,y,z,.074,.061,.047,.007)
    box(torso,cyan,0,y,z+.024,.024,.057,.011,.005)
    box(torso,ice,0,y,z+.03,.008,.048,.005)
    for(const s of [-1,1]){
      box(torso,shell,s*.044,y,z+.002,.041,.056,.06,.006,.15,s*.16,-s*.12)
      box(torso,steel,s*.036,y+.021,z+.031,.056,.019,.023,.005,0,s*.13,-s*.14)
      pin(torso,edge,s*.051,y+.018,z+.044,.0045,.007,s*.13)
    }
  }
  // Gathered collar, woven in asymmetrical folds.
  for(let i=0;i<4;i++){
    const y=.582+i*.029
    loft(torso,[0x8e1509,0xcf2406,0xf32a04,0xca240b][i],
      [[y,.318-i*.011,.277-i*.009,.006,-.013],[y+.013,.363-i*.021,.308-i*.014,.005,-.01],
        [y+.043,.309-i*.017,.275-i*.007,.008,.011]],.92)
  }
  cable(torso,0xe93409,.025,[[-.172,.654,.029],[-.145,.621,.124],[-.061,.616,.146],[.099,.664,.125],[.158,.675,.029]])
  box(torso,0xe22d09,-.124,.629,.117,.107,.104,.106,.024,.23,-.31,.29)
}

function leg(s,thigh,calf,foot,{box,pin,cable,plate,loft}) {
  loft(thigh,rubber,[[-.479,.125,.143],[-.371,.157,.162],[-.195,.193,.218],
    [-.095,.212,.234,.013],[-.019,.19,.218,.009],[.056,.142,.163]],.91)
  loft(thigh,shell,[[-.367,.15,.16],[-.311,.186,.196],[-.15,.222,.239],
    [-.079,.201,.23]],.77)
  for(let i=0;i<2;i++){
    const y=-.311+i*.171,w=.199+i*.034
    loft(thigh,coal,[[y-.023,w,w+.018],[y+.023,w+.008,w+.024]],.7)
    box(thigh,i?rubber:steel,.057*s,y,.092,.05,.056,.031,.005,0,s*.54)
  }
  plate(thigh,coal,[[-.082,.119],[.038,.142],[.092,.089],[.069,-.079],[.015,-.154],[-.058,-.119]],
    s*.101,-.228,0,.038,.005,0,s*PI/2)
  plate(thigh,s===1?steel:shell,[[-.064,.089],[.025,.109],[.06,.065],[.044,-.052],[-.041,-.102]],
    s*.128,-.228,.008,.023,.005,0,s*PI/2)
  box(thigh,rubber,s*.093,-.204,.084,.053,.191,.028,.004,.09,s*.55,-.09*s)
  for(let i=0;i<4;i++)
    box(thigh,s<0?orange:steel,s*(.108-.003*i),-.155-i*.036,.099,.043,.018,.007,.001,.09,s*.55,.45)
  box(thigh,voidBlack,s*.129,-.148,.061,.031,.06,.042,.004)
  if(s>0) {
    box(thigh,coal,.144,-.212,0,.074,.205,.14,.011)
    box(thigh,shell,.181,-.176,0,.024,.117,.14,.008)
    box(thigh,rubber,.191,-.201,0,.012,.171,.043,.004)
    box(thigh,steel,.196,-.232,0,.017,.039,.062,.004)
  }
  for(let i=0;i<3;i++) box(thigh,rubber,0,-.365-i*.026,.077,.103,.015,.022,.003)
  loft(calf,rubber,[[-.467,.133,.138],[-.35,.144,.153],[-.253,.173,.176,.01],
    [-.154,.177,.189,.019],[-.071,.156,.16],[.032,.156,.159],[.076,.114,.116]],.92)
  pin(calf,coal,0,-.004,0,.076,.176,PI/2)
  pin(calf,steel,s*.089,-.004,0,.048,.02,PI/2)
  pin(calf,voidBlack,s*.101,-.004,0,.032,.011,PI/2)
  pin(calf,edge,s*.107,-.004,0,.018,.012,PI/2,8)
  box(calf,shell,0,-.021,-.085,.146,.196,.09,.028,-.084)
  box(calf,steel,0,-.019,-.125,.12,.103,.041,.013,-.084)
  loft(calf,shell,[[-.39,.144,.152],[-.305,.167,.174,.006],[-.204,.19,.216,.013],
    [-.143,.191,.198,.013],[-.112,.159,.176,.012]],.62)
  plate(calf,coal,[[-.068,.085],[0,.118],[.068,.085],[.034,-.121],[0,-.154],[-.034,-.121]],
    0,-.228,.094,.034,.003,-.199)
  box(calf,steel,0,-.228,.118,.058,.184,.026,.005,-.199)
  box(calf,voidBlack,0,-.227,.134,.034,.157,.01,.003,-.199)
  box(calf,cyan,0,-.216,.14,.011,.109,.005,.002,-.199)
  for(const side of [-1,1]){
    cable(calf,edge,.011,[[side*.069,-.069,.017],[side*.089,-.149,.063],[side*.077,-.29,.064],[side*.054,-.401,.041]])
  }
  loft(calf,coal,[[-.417,.148,.161],[-.4,.164,.174],[-.371,.162,.175]],.72)
  loft(foot,rubber,[[-.116,.157,.31,-.055],[-.049,.16,.318,-.058],[.019,.146,.204,-.014],[.069,.129,.158]],.56)
  box(foot,voidBlack,0,-.098,-.061,.167,.049,.338,.012)
  box(foot,steel,0,-.051,-.17,.16,.078,.137,.018,-.19)
  box(foot,shell,0,-.022,.083,.144,.131,.067,.014)
  box(foot,orange,0,-.018,.117,.086,.019,.009,.002)
  for(let i=0;i<6;i++) box(foot,coal,0,-.119,.071-i*.054,.144,.012,.032,.003)
}

function arm(s,upper,lower,{box,pin,plate,loft}) {
  loft(upper,rubber,[[-.345,.126,.139],[-.267,.13,.139],[-.15,.15,.17],
    [-.056,.17,.179],[.057,.146,.147]],.87)
  loft(upper,shell,[[-.249,.139,.152],[-.196,.164,.176],[-.126,.17,.179],[-.107,.149,.156]],.68)
  box(upper,coal,s*.077,-.177,0,.041,.115,.134,.011)
  box(upper,steel,s*.092,-.177,.003,.021,.087,.105,.008)
  loft(upper,coal,[[-.134,.192,.208,0,s*.019],[-.053,.231,.229,0,s*.021],[.018,.226,.226,0,s*.015],
    [.087,.121,.134]],.8)
  loft(upper,steel,[[-.098,.19,.235,0,s*.047],[-.061,.219,.245,0,s*.036],
    [.029,.229,.237,0,s*.017],[.078,.169,.201,0,s*.007],[.094,.127,.156]],.64)
  plate(upper,shell,[[-.075,.049],[.039,.059],[.091,.018],[.084,-.047],[-.073,-.047],[-.089,-.035]],
    s*.138,-.035,0,.018,.004,-.29,s*PI/2)
  for(let i=0;i<3;i++){
    plate(upper,orange,[[-.026,-.016],[.002,-.016],[.026,.016],[-.002,.016]],
      .156*s,-.053,s*(.05-.052*i),.002,0,-.29,s*PI/2)
  }
  pin(upper,edge,.147*s,-.012,-.048,.007,.007,PI/2)
  box(upper,shell,s*.053,-.046,.118,.139,.064,.017,.005,0,s*.24)
  for(let i=0;i<3;i++) box(upper,orange,s*(.012+.038*i),-.055,.139-.009*i,.022,.034,.005,0,0,s*.24,-s*.55)
  pin(upper,edge,.091*s,-.025,.124,.006,.008,s*.24)
  pin(lower,coal,0,0,0,.067,.144,PI/2)
  pin(lower,steel,s*.073,0,0,.042,.012,PI/2)
  pin(lower,rubber,s*.08,0,0,.025,.012,PI/2)
  loft(lower,rubber,[[-.328,.098,.109],[-.207,.143,.141],[-.076,.152,.158],[.02,.113,.124]],.83)
  loft(lower,shell,[[-.272,.125,.136],[-.241,.145,.16],[-.089,.172,.18],[-.058,.15,.165]],.61)
  box(lower,coal,s*.069,-.151,0,.041,.206,.14,.014,0,0,-s*.085)
  box(lower,s===1?steel:ivory,s*.093,-.137,0,.02,.138,.119,.008,0,0,-s*.085)
  box(lower,cyan,s*.09,-.156,.055,.012,.097,.013,0,0,0,-s*.085)
  loft(lower,voidBlack,[[-.295,.127,.132],[-.271,.136,.141]],.69)
}

// The pulse projector and both gloves form one rigid unit. Wrists are IK targets.
function projector(gun,{box,pin,plate}) {
  box(gun,rubber,0,.088,.137,.081,.121,.242,.012)
  box(gun,shell,0,.08,.215,.098,.149,.044,.01,.03)
  box(gun,steel,0,.098,.12,.086,.076,.109,.007)
  box(gun,coal,0,-.009,0,.052,.17,.071,.008,-.19)
  box(gun,shell,0,.088,-.206,.115,.142,.47,.014)
  box(gun,voidBlack,0,.163,-.215,.073,.023,.47,.005)
  box(gun,steel,0,.097,-.453,.111,.122,.178,.011)
  box(gun,coal,0,.088,-.556,.099,.109,.091,.009)
  box(gun,rubber,0,.14,-.486,.09,.075,.074,.005)
  box(gun,coal,0,.222,-.123,.074,.089,.084,.009)
  pin(gun,cyan,0,.222,-.078,.023,.012)
  pin(gun,coal,0,.097,-.629,.049,.115,0,8)
  pin(gun,cyan,0,.097,-.676,.046,.027)
  pin(gun,steel,0,.097,-.728,.055,.087,0,8)
  pin(gun,voidBlack,0,.097,-.773,.04,.01)
  pin(gun,ice,0,.097,-.78,.024,.008)
  for(const s of [-1,1]){
    plate(gun,steel,[[-.109,-.058],[.059,-.048],[.102,-.019],[.111,.06],[-.094,.051]],
      .058*s,.091,-.122,.012,.003,0,s*PI/2)
    box(gun,voidBlack,s*.064,.092,-.31,.018,.068,.182,.004)
    box(gun,cyan,s*.074,.092,-.313,.005,.033,.154)
    for(let i=0;i<5;i++) box(gun,coal,.079*s,.094,-.242-.031*i,.018,.071,.013,.002,-.24)
    box(gun,orange,s*.069,.09,-.105,.007,.032,.073)
    for(let i=0;i<3;i++) box(gun,rubber,s*.055,.102,-.453-.026*i,.009,.061,.013,0,.01)
  }
  for(let i=0;i<10;i++) box(gun,coal,0,.178,-.221-.025*i,.08,.008,.013)
  box(gun,coal,.036,-.007,.019,.084,.112,.104,.015,-.08)
  box(gun,steel,.079,-.006,.022,.017,.082,.099,.006)
  box(gun,rubber,-.046,.008,-.283,.086,.08,.136,.016)
  box(gun,shell,-.058,.003,-.283,.076,.059,.115,.011)
  for(let i=0;i<4;i++){
    box(gun,rubber,-.011,.034-i*.024,-.042,.089,.022,.042,.007)
    box(gun,coal,.021,.036,-.238-i*.03,.082,.061,.028,.008)
  }
}

// Two independently deforming woven strips share the knot. The bias-cut hem
// changes the silhouette while the folds travel away from the neck.
function streamers(body,map) {
  const segments=36, across=13, strips=3
  const geometry=new THREE.BufferGeometry()
  const pos=new THREE.BufferAttribute(new Float32Array((segments+1)*across*strips*3),3)
  pos.setUsage(THREE.DynamicDrawUsage)
  const ix=[], rgb=[], uv=[], color=new THREE.Color()
  for(let strip=0;strip<strips;strip++) for(let i=0;i<=segments;i++) for(let j=0;j<across;j++){
    const at=(strip*(segments+1)+i)*across+j
    if(i<segments && j<across-1) ix.push(at,at+1,at+across,at+1,at+across+1,at+across)
    const seam = j===0 || j===across-1
    color.setHex(seam ? 0xfc4511 : strip ? 0xc51c08 : 0xf52a06)
    rgb.push(color.r,color.g,color.b)
    uv.push(i/12,j/19)
  }
  geometry.setIndex(ix)
  geometry.setAttribute('position',pos)
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3))
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  const textile=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,map,
    roughness:.94,emissive:0x7e0a01,emissiveIntensity:.67})
  const cloth=new THREE.Mesh(geometry,textile)
  cloth.frustumCulled=false
  body.add(cloth)
  return function billow(knot,t,speed,air,vy,dash,strafe) {
    cloth.position.copy(knot)
    const wind=speed*.33+dash*.57+air*.16
    const flutter = 4.75*t
    for(let strip=0;strip<strips;strip++) for(let i=0;i<=segments;i++){
      const u=i/segments, a=flutter-u*9.3+strip*1.6
      const length=(strip===2 ? .97 : strip ? .81 : 1.06)*u
      const drift=1+.08*sin(2*t+strip)
      const x=-length*(drift-.29*wind+.24*strafe+.09*sin(a*.7))
      const y=length*(-.25-u*.11+.29*wind-.12*strip-.24*air*clamp(vy*.17,-1,1))
        + .105*sin(a)*u + .043*cos(1.6*a)*u
      const z=length*(.37+.74*wind+.16*strip+.08*cos(a))+.058*sin(u*PI)
      const roll=u*(.84*cos(a*.78)+.34)
      const width=(strip===2 ? .015 : strip ? .072 : .092)*(1-.27*u)*(.39+.61*min(1,u*6))
      for(let j=0;j<across;j++){
        const v=2*j/(across-1)-1
        const fold=.012*sin(v*4+a*.37)
        const cut=u**9*(.079*v+.09*cos(11*v)+.046*sin(21*v))
        const wave=.012*sin(a*2+v*2)*u
        pos.setXYZ((strip*(segments+1)+i)*across+j,
          x+cut-width*v*.31, y+width*v*cos(roll)+wave,
          z+width*v*sin(roll)+fold-.39*cut)
      }
    }
    pos.needsUpdate=true
    geometry.computeVertexNormals()
  }
}

// Analytic two-bone IK. The pole selects which side the elbow or knee folds to.
function solver() {
  const dir=new V(), bend=new V(), pivot=new V(), x=new V(), y=new V(), z=new V()
  const matrix=new THREE.Matrix4()
  function segment(bone,start,end,span,turn) {
    bone.position.copy(start)
    y.subVectors(start,end)
    bone.scale.y=y.length()/span
    y.normalize()
    x.set(cos(turn),0,-sin(turn))
    z.crossVectors(x,y).normalize()
    x.crossVectors(y,z)
    matrix.makeBasis(x,y,z)
    bone.quaternion.setFromRotationMatrix(matrix)
  }
  return function solve(upper,lower,from,to,pole,a,b,turn=0) {
    dir.subVectors(to,from)
    const d=max(.001,dir.length())
    dir.multiplyScalar(1/d)
    bend.copy(pole).addScaledVector(dir,-dir.dot(pole)).normalize()
    const along=(d*d+a*a-b*b)/(2*d)
    pivot.copy(from).addScaledVector(dir,along).addScaledVector(bend,sqrt(max(.000012,a*a-along*along)))
    segment(upper,from,pivot,a,turn)
    segment(lower,pivot,to,b,turn)
  }
}

export function createRunner() {
  function node(parent,name) {
    const g=new THREE.Group()
    g.name=name
    parent?.add(g)
    return g
  }
  const root=node(null,'Runner')
  const body=node(root,'Pelvis'), torso=node(body,'Torso'), head=node(body,'Helmet')
  const gun=node(body,'Pulse'), muzzle=node(gun,'Muzzle')
  muzzle.position.set(0,.097,-.789)
  const build=workshop()
  helmet(head,build)
  rig(torso,body,build)
  projector(gun,build)
  const sides=[-1,1].map(s=>{
    const upper=node(body,'Arm'),lower=node(body,'Forearm')
    const thigh=node(root,'Thigh'),calf=node(root,'Shin'),foot=node(root,'Boot')
    leg(s,thigh,calf,foot,build)
    arm(s,upper,lower,build)
    return {s,upper,lower,thigh,calf,foot}
  })
  build.bake()
  const billow=streamers(body,build.map), solve=solver()
  const a=new V(), b=new V(), pole=new V()
  let phase=0, spring=0, air=0, motion=0, slide=0, lastVy=0, wind=0
  let lateral=0, advance=0
  function update(dt, state={}) {
    const {time=0,speed=0,strafe=0,forward=0,grounded=true,vy=0,
      dash=0,aim=0,recoil=0,pitch=0} = state
    const step=clamp(dt,0,.07)
    if(grounded && lastVy<-2) spring=min(.132,-lastVy*.014)
    lastVy=vy
    spring=damp(spring,0,13,step)
    air=damp(air,grounded?0:1,grounded?24:18,step)
    slide=damp(slide,dash,dash>slide?48:11,step)
    motion=damp(motion,speed,17,step)
    lateral=damp(lateral,strafe,17,step)
    advance=damp(advance,forward,17,step)
    wind+=step*(1+.74*motion+1.32*slide)
    phase=(phase+step*(1.16+1.04*motion)*min(1,motion*4))%1
    const swing=sin(phase*PI*2), run=motion*(1-air)*(1-slide)
    const bob=.5+.5*cos(4*PI*(phase-.18))
    const breath=sin(2.6*time)
    body.position.set(.023*swing*run,.986-.034*aim-.06*bob*run-.151*slide-spring+.003*breath,.019*aim)
    const tuck=clamp(pitch,-1.2,1.2)
    torso.rotation.set(-.125-.166*advance*motion-.29*slide+tuck*.37+.014*breath+.04*recoil,
      -.292+.085*run*swing-.07*aim,-.183*lateral-.028*run*swing+.041*aim,'YXZ')
    head.position.set(0,.716,-.023).applyQuaternion(torso.quaternion)
    head.rotation.set(tuck*.79-.068*motion-.17*slide+.016*breath,
      -.055+.034*run*swing,-.102*lateral-.089*aim,'YXZ')
    // Sightline stays level through the independent torso sway.
    gun.rotation.set(tuck+.062*recoil-.044*(1-aim)-.078*slide,
      -.012+.019*run*swing,-.073+.06*aim+.124*slide,'YXZ')
    a.set(.224,.512+.085*aim,.021).applyQuaternion(torso.quaternion)
    gun.position.set(0,-.018,-.334+.064*recoil+.037*slide).applyQuaternion(gun.quaternion).add(a)
    for(const {s,upper,lower,thigh,calf,foot} of sides) {
      a.set(.237*s,.523,-.003).applyQuaternion(torso.quaternion)
      if(s>0) b.set(.043,-.002,.042)
      else b.set(-.061,.006,-.256)
      b.applyQuaternion(gun.quaternion).add(gun.position)
      pole.set(s*(s>0 ? .84 : .49),-1,.24)
      solve(upper,lower,a,b,pole,.318,.318,-s*.18)

      // A short, planted support phase followed by a longer recovery arc.
      const f=(phase+(s===1 ? .5 : 0))%1
      const lift=clamp((f-.36)/.64,0,1)
      const footArc=sin(PI*lift)
      const stride=(f<.36?1-2*f/.36:-cos(PI*lift))*run
      const rise=air*(.5+.5*clamp(vy*.18,-1,1))
      const strideX=clamp(lateral*stride*.274,-.253,.253)
      const strideZ=-advance*stride*(.36+.1*motion)
      const width=.216-.074*run+.024*aim
      const x=s*width+strideX+.135*lateral*slide*s
      const z=.163*s*(1-run)+strideZ+.19*air*s+.34*slide*s+.124*s*run*Math.abs(lateral)
      const y=.125+run*footArc*(.325+.096*cos(PI*lift))+
        (s<0 ? .215*air+.19*rise : .121*air+.059*rise)+.116*slide
      foot.position.set(x,y,z)
      foot.rotation.set(-.84*footArc*run-.32*air-.26*slide,-s*.13-lateral*.24,0,'YXZ')
      a.set(s*.106,0,s*.026+.053*swing*run*s).add(body.position)
      pole.set(s*.29+lateral*.42,0,-1)
      solve(thigh,calf,a,foot.position,pole,.469,.452,-s*.117-lateral*.24)
    }
    a.set(-.139,.63,.151).applyQuaternion(torso.quaternion)
    billow(a,wind,motion,air,vy,slide,lateral)
  }
  update(0)
  return {root,muzzle,update}
}
