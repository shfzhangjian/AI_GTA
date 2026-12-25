import {industrial,animateIndustry} from './industrial.js'
import {hardSurface} from './gun-finish.js'
import {buildAirUnit} from './airframes.js'
import {animateFleet, fleetModel, navalKinds} from './fleet.js'
import {createWeapon} from './weapons.js'
export {animateGun} from './weapons.js'
import { assembly, finish, part, sides, lit, TAU, componentFrame } from './model-forge.js'

const dark=0x192839, iron=0x354860, steel=0x667d95, trim=0x9eadbf
const rubber=0x202733, black=0x0c1623, glass=0x123d62
const white=0xf2f6fe, yellow=0xffb531, orange=lit(0xff5c16), signal=lit(0xff2212)
const cyan=lit(0x49d8ff), ice=lit(0xa2faff), green=lit(0x31ffb1)
const half=Math.PI/2
const teamColors=[
  [0x0970db,0x124a9e,0x319cfc],
  [0xe63232,0x9f2435,0xff5143],
]
function paint(team,race) {
  const [a,b,h]=teamColors[team===1?1:0]
  const w=[0xe6eef8,0x94a3b5,0xe6dcff][race] || white
  const lamp=[cyan,lit(0xffae30),team===1?lit(0xff669b):lit(0x3ffffd)][race] || cyan
  return {a,b,h,w,lamp,race}
}

function emblem(m,x,y,z,size,tilt=-half,color=white) {
  m.at(x,y,z,tilt,0,0,()=>{
    for (const side of sides) {
      m.decal(color,[[0,-.1],[.49,.31],[.12,.21]].map(([u,v])=>[u*size*side,v*size]))
      m.decal(color,[[.02,-.16],[.32,.06],[.18,-.18],[.06,-.28]].map(([u,v])=>[u*size*side,v*size]))
    }
    m.decal(color,[[0,.33],[.096,.12],[0,.01],[-.096,.12]].map(([u,v])=>[u*size,v*size]))
  })
}
function antenna(m,x,y,z,h,c) {
  m.cyl(iron,x,y+.12*h,z,.062*h,.24*h,6)
  m.cyl(c,x,y+.25*h,z,.068*h,.06*h,6)
  m.cyl(dark,x,y+.61*h,z,.022*h,.72*h,6,.014*h)
  m.cyl(signal,x,y+.98*h,z,.023*h,.04*h,6)
}
function grille(m,x,y,z,w,d,n=5) {
  m.box(steel,x,y,z,w,.055,d,.04)
  m.box(black,x,y+.03,z,w*.87,.03,d*.89)
  for (let i=0;i<n;i++) m.box(iron,x,y+.05,z+(.5-(i+.5)/n)*d*.86,w*.81,.048,d*.38/n)
}
function hardstand(m,x,z,w,d,c=.53) {
  m.shell(iron,x,z,[[.005,w,d,c],[.14,w,d,c],[.22,w-.14,d-.14,c]])
  m.box(steel,x,.23,z,w-.28,.046,d-.28,c*.91)
}
function gate(m,x,y,z,s,p,landing=true,garage=false) {
  // Include the beam tank's aerial and the deployed missile rack.
  const height=garage?2.79:1.67
  const width=garage?2.8:s<1?1.246:1.83
  m.at(x,y,z,0,0,0,()=>{
    // Metal shutter recessed into a staggered, chamfered blast door.
    for(const [c,dw,dh,z1,d] of [[iron,.76,.326,-.3,1.18],[p.w,.66,.273,.05,.76],[p.a,.384,.179,.31,.46],[dark,.147,.094,.42,.31]]){
      const w=width+dw*s,h=height+dh
      m.shell(c,0,z1*s,[[0,w,d*s],[h-.191,w,d*s],[h,w-.389,s*d]])
    }
    const count=garage?11:7,step=height/count
    for(let i=0;i<count;i++)m.box(i<2?iron:0x2a384a,0,step*(.5+i),.573*s,width,step*.88,.028*s)
    m.box(p.lamp,0,height+.035,.583*s,width*.603,.054,.032*s)
    for (const l of sides) {
      const post=l*(width*.5+.178*s)
      m.shell(steel,post,.61*s,[[0,.29*s,.52*s],[.52*s,.29*s,.28*s,0,0,-.12*s]])
      m.box(p.lamp,post,.15*s,.872*s,.18*s,.084*s,.02*s)
    }
    if (landing) {
      m.shell(steel,0,1.02*s,[[-.21,2.6*s,1.47*s,.28*s],[.04*s,2.55*s,1.42*s,.29*s]])
      for (const l of sides) m.box(yellow,.66*s*l,.042*s,s*1.16,.084*s,.018,.98*s)
      m.box(iron,0,.047*s,1.65*s,1.07*s,.012,.076*s)
    }
  })
}

function crane(root,m,p) {
  const x=2.12,z=-1.38
  m.cyl(iron,x,2.56,z,.78,.46,10,.65)
  m.cyl(p.a,x,2.86,z,.65,.2,10)
  m.cyl(steel,x,3.01,z,.55,.13,10)
  m.box(p.w,x,3.3,z,.88,.68,.65,.13,.06)
  m.rod(dark,[x,3.38,z-.44],[x,3.38,z+.44],.31,10)
  m.rod(p.a,[x,3.38,z-.47],[x,3.38,z+.47],.2,8)
  m.rod(iron,[x+.34,3.29,z],[4.22,4.11,z],.12,6)
  m.rod(steel,[x+.48,3.36,z],[3.2,3.71,z],.18,6)
  m.at(3.18,4.0,z,0,0,.41,()=>{
    m.box(p.a,0,0,0,2.48,.37,.39,.085,.06)
    m.box(p.w,0,.14,0,1.94,.19,.405,.055)
  })
  m.rod(p.b,[4.21,4.44,z-.28],[4.21,4.44,z+.28],.24,8)
  m.rod(steel,[4.21,4.44,z-.29],[4.21,4.44,z+.29],.135,8)
  const load=part(root,'hook',4.21,4.44,z)
  load.cyl(dark,0,-.58,0,.045,1.15,6)
  load.box(p.a,0,-1.11,0,.2,.32,.22,.045)
  for (const l of sides) load.rod(dark,[0,-1.24,0],[.3*l,-1.59,0],.04,5)
  load.box(iron,0,-1.87,0,.69,.64,.67,.067,.04)
  load.box(trim,0,-1.87,0,.46,.44,.68)
  load.box(steel,0,-1.87,0,.7,.44,.45)
  load.box(yellow,0,-1.86,0,.13,.44,.685)
}

function headquarters(root,p) {
  const m=part(root)
  hardstand(m,-.42,-.19,7.98,5.28,.85)
  hardstand(m,-2.2,1.81,3.47,3.1,.43)
  hardstand(m,1.15,1.87,3.68,3.27,.43)
  hardstand(m,3.55,-1.25,1.95,2.78,.37)
  m.shell(dark,-.28,-.19,[[.25,7.29,4.74,.48],[1.94,6.58,4.48,.53],[2.43,6,4,.51]])
  m.shell(p.a,-.28,-.19,[[1.83,6.75,4.52,.53],[2.55,6.08,4,.47],[2.74,5.83,3.82,.51]])
  // The left command bay has a forward-sloped roof and broad wing insignia.
  m.shell(p.w,-2.2,1.12,[[.26,3.08,3.75,.3],[1.8,3.02,3.46,.27],[2.96,2.88,2.22,.21,0,-.59]])
  m.box(iron,-2.2,1.11,2.98,2.44,1.55,.42,.12,.06)
  m.box(p.a,-2.2,1.04,3.05,2.06,1.31,.44,.06)
  m.box(glass,-2.2,1.03,3.3,1.82,1.07,.1)
  m.box(steel,-2.2,.52,3.31,1.96,.27,.16)
  for (let i=-1;i<=1;i++) m.box(p.lamp,-2.2+i*.52,1.38,3.361,.4,.056,.027)
  m.at(-2.2,2.459,2.273,-.765,0,0,()=>{
    m.box(p.a,0,0,0,2.59,1.84,.155)
    emblem(m,0,-.02,.083,1.57,0)
  })
  m.box(p.a,-2.2,2.924,.54,2.58,.19,2.21,.072)
  m.box(steel,-3.72,1.03,1.52,.46,1.67,1.84,.17,.095)
  grille(m,-3.74,1.89,1.68,.39,.88,4)
  // Radio tower with inset lit panels and aerials.
  m.box(iron,-2.34,3.17,.28,1.03,.37,1.17,.16,.065)
  m.box(p.a,-2.34,3.65,.28,.79,.93,.82,.15,.08)
  m.box(dark,-2.34,3.85,.28,.62,.99,.69,.11)
  for (const l of sides) {
    m.box(p.w,-2.34+l*.34,3.83,.28,.15,.81,.66,.04)
    m.box(p.lamp,-2.34+l*.42,3.9,.28,.022,.51,.17)
  }
  m.box(cyan,-2.34,3.87,.64,.17,.63,.035)
  antenna(m,-2.47,4.29,.22,1.61,p.a)
  antenna(m,-1.99,4.1,.07,.94,p.a)
  // Tapered vertical armoured spine.
  m.shell(p.w,.04,-.38,[[2.52,1.66,3.77,.15],[3.18,1.54,3.58,.15],[4.44,1.38,1.57,.15,0,-.65],[4.68,1.29,1.28,.14,0,-.65]])
  m.shell(p.a,.04,-.371,[[2.58,1,3.89,.09],[3.26,1,3.64,.09],[4.46,.89,1.69,.08,0,-.656]])
  m.box(iron,.04,4.686,-1.02,.82,.062,.92,.11)
  grille(m,.04,4.72,-1.02,.61,.72,4)
  for (const l of sides) m.box(p.b,.04+l*.89,2.8,-.77,.31,.46,2.79,.08,.065)
  gate(m,1.41,.25,2.14,1.08,p,false)
  m.box(steel,1.41,.27,3.14,1.88,.051,.63,.065)
  m.box(p.w,1.41,2.137,1.44,2.65,.34,1.66,.24,.079)
  grille(m,1.41,2.337,1.92,1.4,.54)
  // Thin diagonal side buttresses, external machinery and skirting.
  for (const l of sides) {
    const xx=l<0?-.24:3.06
    m.shell(iron,xx,1.15,[[.22,.56,2.81,.12],[1.96,.42,1.89,.09,0,-.4],[2.88,.42,1.41,.089,0,-.66]])
    m.box(p.w,xx,1.86,.62,.45,.43,1.47,.09,.06)
  }
  m.box(steel,-.42,.69,2.51,.9,.91,1.32,.13,.06)
  m.box(p.a,-.42,1.11,2.51,.87,.21,1.16,.1)
  m.box(p.lamp,-.42,.87,3.181,.54,.087,.024)
  m.box(iron,3.56,.77,-1.25,1.61,1.12,2.41,.31,.091)
  for (const z of [-1.78,-.73]) {
    m.box(trim,3.72,1.42,z,1.09,.31,.86,.071,.04)
    grille(m,3.72,1.58,z,.83,.59,3)
    m.box(cyan,4.386,1.02,z,.041,.13,.6)
  }
  m.box(p.w,-.84,1.46,-2.38,5.52,.79,.6,.16,.09)
  m.box(p.a,-.84,1.47,-2.58,4.76,.44,.24,.065)
  for(const l of sides) {
    m.box(dark,1.39*l-.84,1.47,-2.708,2.01,.221,.031)
    for (let i=0;i<4;i++) m.box(p.lamp,1.39*l-.84+(i-1.5)*.422,1.48,-2.736,.32,.073,.026)
    m.box(iron,l*2.58-.83,.747,-2.316,.72,1.045,.73,.116,.06)
  }
  m.box(iron,3.036,1.319,.147,.848,1.391,.925,.112,.058)
  for(const y of [1.09,1.29,1.49,1.69]) m.box(black,3.471,y,.144,.043,.109,.657)
  m.box(p.a,-3.855,.81,-.756,.275,1.091,1.71,.079)
  m.box(trim,-3.945,1.302,-.756,.163,.219,1.793,.054)
  m.box(p.w,1.335,2.733,.226,.655,.064,1.871,.021)
  m.box(iron,1.335,2.777,.239,.419,.046,1.597,.021)
  m.box(p.lamp,1.335,2.806,.284,.125,.026,1.343)
  crane(root,m,p)
}

function factory(root,p) {
  const m=part(root)
  hardstand(m,0,-.34,5.98,3.36,.51)
  // Two parallel barrel-vaulted assembly sheds with stepped roof ribs.
  for (const [x,s,z] of [[-1,1.15,-.16],[1.82,.75,.06]]) {
    const sy=s>1?1.43:1.007
    const arch=(c,w,len,zz,y1,y2,width)=>{
      m.shell(c,x,zz,[[.25,w*s,len,.09],[y1*sy+.25,w*s,len,.09],[y2*sy+.25,width*s,len,.08]])
    }
    arch(iron,2.71,3.03,-.37,1.22,1.94,1.495)
    arch(p.w,2.83,2.75,-.36,1.35,2.01,1.51)
    arch(p.a,2.865,.68,s===.75?-.74:.2,1.36,2.035,1.515)
    arch(trim,2.91,.2,-1.69,1.38,2.06,1.53)
    gate(m,x,.25,z+.87,s*.969,p,s>1,s>1)
    m.box(steel,x,.73,-1.9,1.96*s,.79,.18,.12,.04)
    for (const y of [.53,.75,.97]) m.box(iron,x,y,-2,1.73*s,.113,.038)
    m.box(p.w,x,2.03*sy+.25,-.52,1.45*s,.19,1.58,.09,.042)
    grille(m,x,2.03*sy+.35,-.52,1.03*s,1.25)
    m.box(p.lamp,x,1.53*sy+.25,-1.9,1.16*s,.07,.07)
  }
  for (const [x,z] of [[-2.59,-.78],[2.84,.27]]) {
    m.box(trim,x,.58,z,.27,.65,1.09,.08,.05)
    for (const y of [.47,.62,.77]) m.box(iron,x,y,z,.295,.065,.86)
  }
  m.box(steel,.76,.96,-.44,.5,1.48,2.32,.12,.062)
  m.box(p.a,.76,1.68,-.44,.45,.21,2.13,.082)
}

function reactor(root,p) {
  const m=part(root)
  const x=-.61,z=.15
  hardstand(m,0,0,4.79,3.98,.89)
  m.cyl(iron,x,.47,z,1.86,.49,16,1.77)
  m.cyl(p.b,x,.78,z,1.72,.24,16)
  m.cyl(ice,x,.954,z,1.68,.139,16)
  m.cyl(steel,x,1.057,z,1.71,.089,16)
  m.lathe(p.w,x,z,[[1.08,1.63],[1.46,1.55],[1.9,1.33],[2.25,.99],[2.48,.61],[2.56,.28]],16)
  for (let i=0;i<8;i++) {
    m.at(x,0,z,0,i*TAU/8,0,()=>{
      m.shell(p.w,0,1.71,[[.28,.88,.24,.058],[.69,.81,.25,.046,0,-.047],[.79,.72,.21,.051,0,-.069]])
      if (i%2===0) m.box(p.a,0,.54,1.849,.46,.12,.048)
    })
  }
  m.box(p.a,1.02,1.33,-.4,.82,2.29,2.42,.34,.14)
  m.cyl(iron,1.15,.793,-.68,1.036,1.17,12,.912)
  m.cyl(p.w,1.15,1.5,-.68,.93,.59)
  m.cyl(p.a,1.15,2.067,-.68,.938,.558)
  m.cyl(p.w,1.15,2.49,-.68,.936,.298)
  m.cyl(steel,1.15,2.68,-.68,.86,.2)
  m.cyl(p.lamp,1.15,2.77,-.68,.78,.18)
  m.lathe(white,1.15,-.68,[[2.61,.93],[2.86,.955],[2.98,.876],[2.98,.687],[2.83,.676]],12,false)
}

function lab(root,p) {
  const m=part(root)
  m.cyl(iron,0,.21,0,2.09,.39,10,2.04)
  m.cyl(p.a,0,.61,0,1.94,.49,10,1.81)
  m.cyl(p.w,0,1.03,0,1.86,.39,10,1.58)
  for (let i=0;i<5;i++) m.at(0,0,0,0,i*TAU/5,0,()=>{
    m.shell(iron,0,1.75,[[.16,1.01,.63,.09],[.75,.84,.54,.08,0,-.13]])
    m.box(black,0,.48,1.946,.61,.268,.09)
    m.box(p.lamp,0,.595,2.005,.44,.056,.03)
  })
  m.cyl(steel,0,1.34,0,1.32,.23,10,1.14)
  m.cyl(p.lamp,0,1.49,0,1.05,.082,12)
  m.cyl(iron,0,1.62,0,1.06,.19,12,.94)
  m.box(iron,1.58,.72,.69,.88,1.11,.94,.13,.075)
  m.box(p.w,1.59,1.08,.71,.89,.24,.9,.14)
  antenna(m,1.58,1.27,.69,1.56,p.a)
  const dish=part(root,'dish',0,1.7,0)
  dish.cyl(p.b,0,.097,0,.87,.215,12)
  for (const l of sides) dish.shell(steel,.46*l,-.06,[[.16,.24,.97,.049],[.976,.24,.46,.048,0,-.19]])
  dish.rod(dark,[-.64,.91,-.29],[.64,.91,-.29],.273)
  dish.rod(p.a,[-.66,.91,-.29],[.66,.91,-.29],.165)
  dish.at(0,1.05,-.18,.76,0,0,()=>{
    dish.lathe(iron,0,0,[[-.236,.46],[.045,1.12],[.41,1.553]],12,false)
    dish.lathe(p.w,0,0,[[.37,1.524],[.52,1.649],[.59,1.63],[.59,1.46]],12,false)
    dish.lathe(0xbdcbde,0,0,[[.59,1.464],[.236,1.06],[.033,.58]],12,false)
    dish.cyl(trim,0,.057,0,.648,.11,12)
    dish.cyl(dark,0,.13,0,.29,.165,10)
    for (let i=0;i<3;i++) {
      const a=TAU*i/3
      dish.rod(iron,[Math.cos(a)*.98,.21,Math.sin(a)*.98],[0,1.13,0],.059,6)
    }
    dish.cyl(p.a,0,1.19,0,.179,.31,8)
    dish.cyl(p.lamp,0,1.36,0,.105,.057,8)
  })
}

function soldier(root,p,engineer) {
  if(p.detail)return infantryDetail(root,p,engineer)
  const m=part(root,'aim',0,.6,0)
  const mech=p.race===1, alien=p.race===2
  const suit=mech?iron:alien?0x493971:0x405979
  const shell=p.medic?white:engineer?yellow:p.w
  m.box(dark,0,.055,0,.318,.165,.251,.048)
  m.shell(suit,0,0,[[.082,.296,.218,.035],[.395,.4,.272,.059]])
  m.box(p.a,0,.283,.035,.401,.226,.263,.056)
  m.box(dark,0,.351,.189,.217,.085,.051)
  m.box(engineer?green:p.lamp,0,.355,.218,.107,.027,.011)
  m.box(iron,0,.221,-.189,.337,.341,.17,.04)
  m.box(engineer?yellow:p.a,0,.257,-.23,.323,.196,.14,.043)
  m.box(steel,0,.434,-.012,.181,.127,.166)
  m.box(dark,0,.563,.029,.309,.216,.321,.069)
  m.box(glass,0,.587,.161,.266,.107,.089,.021)
  m.box(p.lamp,0,.591,.212,.206,.029,.015)
  if (alien) {
    m.shell(p.w,0,0,[[.622,.347,.412,.102],[.77,.291,.327,.08,0,-.063],[.91,.09,.08,.02,0,-.219]])
    for(const l of sides) m.rod(p.h,[l*.19,.34,0],[l*.245,.74,-.32],.069,5,.01)
  } else if (mech) {
    m.box(iron,0,.665,-.02,.396,.208,.348,.053,.037)
    m.box(p.a,0,.723,.005,.129,.102,.36)
    for(const l of sides) m.box(steel,l*.18,.553,0,.084,.231,.212)
  } else {
    m.lathe(shell,0,0,[[.614,.205,.219],[.725,.193,.208],[.798,.119,.14]],8)
    m.box(p.a,0,.702,0,.088,.203,.36)
    for(const l of sides) m.box(steel,l*.157,.539,.028,.068,.132,.146,.025)
  }
  if(p.medic)rescuePack(m,p)
  if(p.rescue)return
  for (const l of sides) {
    // Shoulder, elbow and hand positions form a rigid two-handed aiming pose.
    const elbow=[l*.224,.193,l>0?.019:.156]
    const hand=[.123,.326,l>0?.19:.436]
    m.rod(suit,[l*.189,.361,.013],elbow,.083,6)
    m.rod(iron,elbow,hand,.081,6,.064)
    m.box(mech?p.a:p.w,.205*l,.336,.011,mech?.211:.143,mech?.247:.156,.196,.031)
    m.box(black,...hand,.114,.129,.121,.019)
    const leg=part(root,l>0?'right':'left',l*.101,.606,0)
    leg.rod(suit,[0,0,0],[l*.022,-.308,.064],.092,6,.076)
    leg.rod(iron,[l*.022,-.294,.064],[l*.045,-.521,-.027],.084,6,.069)
    leg.box(p.a,l*.036,-.346,.052,.144,.179,.109,.031)
    leg.box(rubber,l*.05,-.535,.013,.171,.131,.253,.046)
    if (mech) leg.box(trim,l*.092,-.262,.026,.107,.132,.224)
  }
  if(p.medic)return injector(m,p)
  m.box(iron,.138,.398,.253,.125,.129,.46,.023)
  if (engineer) {
    m.rod(steel,[.138,.399,.409],[.138,.399,.701],.082,8)
    m.rod(green,[.138,.399,.553],[.138,.399,.624],.091,8)
    for(const l of sides) m.box(yellow,.138+l*.075,.403,.622,.047,.122,.18)
    m.box(white,0,.258,-.308,.192,.048,.019)
    m.box(white,0,.258,-.308,.049,.154,.021)
  } else {
    m.rod(dark,[.138,.4,.457],[.138,.4,.72],.047,6)
    m.rod(steel,[.138,.4,.694],[.138,.4,.777],.057,6)
    m.rod(black,[.138,.4,.772],[.138,.4,.782],.033,6)
    m.box(p.a,.138,.409,.321,.131,.058,.261)
    m.box(black,.138,.484,.242,.059,.058,.166)
  }
}

const mint=0x0cb77e
function rescuePack(m,p) {
  const y=p.race===2?(p.detail?.875:.915):.815
  m.box(white,0,.288,-.284,.339,.306,.108,.026,.013)
  m.box(mint,0,.27,-.34,.236,.069,.015)
  m.box(mint,0,.27,-.341,.067,.225,.017)
  m.box(mint,0,.43,-.278,.308,.046,.106,.015)
  m.box(green,0,.446,-.276,.159,.016,.071)
  if(p.race!==2) {
    m.box(white,0,y-.045,0,.212,.078,.211,.036,.013)
    m.box(mint,0,y,0,.163,.016,.049)
    m.box(mint,0,y,0,.048,.021,.168)
  }
  for(const l of sides){
    m.cyl(iron,l*.178,.248,-.285,.049,.292,7)
    m.cyl(green,l*.178,.268,-.285,.054,.17,7)
    m.cyl(white,l*.178,.397,-.285,.045,.067,7)
  }
  m.box(green,0,.584,.225,.206,.024,.012)
}
function injector(m,p) {
  m.box(white,.138,.397,.262,.131,.128,.383,.033,.013)
  m.box(mint,.138,.432,.278,.137,.067,.161,.013)
  m.rod(dark,[.138,.401,.433],[.138,.401,.69],.083,8)
  m.rod(green,[.138,.401,.477],[.138,.401,.592],.089,8)
  m.rod(white,[.138,.401,.592],[.138,.401,.658],.094,8)
  m.rod(green,[.138,.401,.67],[.138,.401,.707],.054,8)
  for(const l of sides){
    m.box(mint,.225*l,.373,.012,.129,.117,.178,.021)
    if(p.detail) m.box(steel,.138+l*.076,.426,.519,.026,.037,.196,.008)
  }
}

function cannon(m,p,from,to,y,r,energy=false,x=0) {
  const tip=to-.04, z=from+(to-from)*.3
  m.rod(dark,[x,y,from],[x,y,tip],r,8)
  m.rod(steel,[x,y,from],[x,y,z],r*1.53,8,r*1.29)
  m.rod(p.a,[x,y,z],[x,y,z+.114],r*1.33,8)
  if (energy) {
    m.rod(p.lamp,[x,y,z+.14],[x,y,to-.12],r*1.07,8)
    for (const l of sides) {
      m.box(iron,x+l*r*1.28,y,(to+z)/2,r*.94,r*2.0,to-z+.062,r*.38,.028)
      m.box(p.w,x+l*r*1.29,y+r*.74,(to+z)/2,r*.92,r*.66,(to-z)*.79,.033)
    }
  } else {
    m.rod(trim,[x,y,to-r*3.03],[x,y,to-r*2.45],r*1.17,8)
  }
  m.rod(iron,[x,y,to-2.46*r],[x,y,to],r*1.39,8,r*1.23)
  if(p.detail) {
    for(let i=0;i<4;i++) {
      const zz=from+(to-from)*(.112+.058*i)
      m.rod(i===0?p.a:iron,[x,y,zz],[x,y,zz+.031],r*1.573,14)
    }
    for(let i=0;i<2;i++)m.rod(i===0?steel:dark,[x,y,to-r*(1+i)],[x,y,to-r*(.673+i)],r*1.43,14)
  }
  m.rod(energy?p.lamp:black,[x,y,to],[x,y,to+.008],r*.78,8)
}
function turret(root,p) {
  const m=part(root)
  if (p.race===2) {
    m.cyl(iris,0,.177,0,1.276,.294,10,1.137)
    m.cyl(p.a,0,.415,0,1.151,.242,10,.978)
    m.cyl(p.lamp,0,.57,0,.877,.123,10)
    for(let i=0;i<5;i++) m.at(0,0,0,0,TAU*i/5,0,()=>blade(m,p,1.063,-.083,.046,.358,-.267,.16))
    const top=part(root,'aim')
    top.lathe(iris,0,0,[[.724,.444],[1.162,.762],[1.37,.712]],8)
    top.lathe(p.w,0,0,[[1.229,.772],[1.52,.59],[1.641,.24]],8)
    top.cyl(p.lamp,0,1.684,0,.19,.093,8)
    cannon(top,p,.312,1.8,1.3,.135,true)
    return
  }
  m.cyl(iron,0,.18,0,1.31,.34,10,1.22)
  m.cyl(p.a,0,.427,0,1.21,.264,10,1.059)
  m.cyl(p.w,0,.56,0,1.06,.11,10,.956)
  for(let i=0;i<5;i++) m.at(0,0,0,0,TAU*i/5,0,()=>{
    m.shell(p.w,0,1.083,[[.115,.71,.553,.075],[.518,.585,.411,.074,0,-.09]])
  })
  m.cyl(dark,0,.665,0,.763,.205,10)
  const top=part(root,'aim')
  top.box(p.b,0,.872,0,1.09,.331,1.26,.172,.051)
  top.shell(iron,0,-.065,[[.912,1.309,1.348,.188],[1.489,1.11,1.143,.121,0,-.155],[1.619,.851,1.003,.124,0,-.185]])
  for (const l of sides) {
    top.shell(p.w,l*.519,-.114,[[.872,.364,1.429,.084],[1.5,.304,1.019,.081,0,-.219]])
    top.box(p.a,l*.546,1.04,-.128,.349,.113,1.21,.065)
  }
  top.box(p.lamp,0,1.104,-.761,.47,.084,.022)
  if(p.race===1) {
    for (const l of sides) cannon(top,p,.294,1.8,1.3,.106,false,l*.209)
  } else cannon(top,p,.297,1.8,1.3,.134,p.race===2)
}

// Road wheels and drive sprockets are longitudinally spaced in the chassis
// drawing, then generated as true circles after setting the track pitch.
function tracks(m,p,x,len,w,h) {
  const dims=p.chassis
  for(const l of sides) {
    m.at(x*l,0,0,0,0,half,()=>m.box(rubber,h/2,0,0,h,w,len,h*.41))
    m.shell(p.w,x*l,0,[[h*.844,w*1.1,len*.921,.088],[h*1.122,w*1.04,len*.779,.074]])
    m.box(p.a,x*l,h,-len*.133,w*1.123,h*.271,len*.207,.041)
    m.box(yellow,x*l,h*.937,len*.438,.171,.054,.064)
    for(let i=-3;i<=3;i++)m.box(steel,x*l,h*1.125,i*.103*len,w*.937,.016,.026)
  }
  dims.axle=x*dims.w
  dims.track=w*dims.w
  dims.span=len*dims.d
  dims.h=h*dims.y
}
function roadGear(root,p) {
  const m=part(root,'runningGear'), {axle,span,track,h}=p.chassis
  const pitch=span/(p.carrier?10:8)
  for(const l of sides){
    const x=l*axle
    const n=p.carrier?10:8
    const wheel=h*.38
    for(let j=0;j<n;j++) {
      const end=j===0||j===n-1,z=(j-(n-1)*.5)*pitch,y=end?h*.55:h*.467
      const r=end?wheel*.86:wheel
      const spoke=(color,a,b,radius)=>m.rod(color,[x+l*track*a,y,z],[x+l*track*b,y,z],radius,p.detail?14:9)
      spoke(iron,.453,.541,r)
      spoke(steel,.533,.581,r*.717)
      spoke(dark,.574,.619,r*.418)
      spoke(j%2?trim:p.a,.61,.658,r*.224)
      if(p.detail)for(let k=0;k<7;k++){
        const a=k*TAU/7,yy=y+.526*r*Math.sin(a),zz=z+.526*r*Math.cos(a)
        m.rod(trim,[x+l*track*.577,yy,zz],[x+l*track*.615,yy,zz],.017,5)
      }
    }
    for(let j=0;j<7;j++){
      const z=(j-3)*span*.117
      m.box(j===1?p.a:p.w,x+l*track*.51,h*.878,z,track*.201,h*.391,span*.11,.026,.012)
      if(p.detail)for(const k of sides)rimBolt(m,x+l*track*.629,h*.916,z+k*span*.031,.037,0,l*half)
    }
    if(!p.detail)continue
    const links=Math.ceil((span-.61)/.148)
    for(let j=0;j<links;j++){
      const z=(j+.5-links/2)*(span-.61)/links
      m.box(iron,x,.052,z,track*1.068,.087,.105,.014)
      m.box(black,x,.032,z,track*1.085,.057,.066)
    }
    for(const k of sides)for(let i=-2;i<=2;i++) {
      m.at(x,h*(.5+.18*i),k*(span/2-.063*Math.abs(i)),k*i*-.437,0,0,()=>{
        m.box(black,0,0,0,track*1.072,h*.163,.077,.024)
        m.box(iron,0,0,.041*k,track*.83,.041,.042)
      })
    }
  }
}
function scoutBody(m,p) {
  m.box(dark,0,.476,0,1.09,.521,2.18,.251,.062)
  for (const l of sides) for (const z of [-.866,-.291,.291,.866]) {
    m.at(.627*l,.346,z,0,0,0,()=>{
      m.m.scale({x:1,y:1,z:.553})
      const hub=(c,a,b,r)=>m.rod(c,[a*l,0,0],[b*l,0,0],r,p.detail?16:10)
      hub(rubber,-.241,.203,.339)
      hub(iron,.191,.221,.251)
      hub(p.w,.203,.248,.192)
      hub(steel,.234,.264,.084)
    })
  }
  m.shell(p.w,0,0,[[.62,1.598,2.5,.228],[.866,1.566,2.423,.182],[1.051,1.268,1.764,.166,0,-.056]])
  m.shell(p.a,0,0,[[.735,1.624,2.52,.232],[.869,1.572,2.434,.19]])
  m.at(0,.982,1.002,-1.077,0,0,()=>m.box(glass,0,0,0,1.05,.379,.042,.021))
  m.box(iron,0,.551,1.213,1.04,.193,.109,.033)
  for(const x of [-.296,-.146,0,.146,.296]) m.box(black,x,.566,1.282,.068,.112,.024)
  for (const l of sides) {
    m.box(ice,l*.479,.779,1.26,.176,.087,.022)
    m.box(signal,l*.51,.782,-1.24,.162,.062,.039)
  }
  grille(m,0,1.057,-.662,.868,.353,3)
}
function tankBody(m,p,beam) {
  const length=beam?3.48:3.13
  m.box(dark,0,.383,0,1.39,.456,length*.876,.28)
  tracks(m,p,beam?.911:.833,length,beam?.549:.512,.723)
  m.shell(p.w,0,0,[[.472,1.431,length*.992,.238],[.809,1.582,length*.874,.189],[.958,1.427,length*.723,.165]])
  m.shell(p.a,0,0,[[.493,.79,length*.997,.127],[.811,.818,length*.887,.093],[.973,.76,length*.728,.076]])
  m.box(iron,0,.52,length*.495,.53,.11,.057)
  m.at(0,.702,length*.468,-.633,0,0,()=>emblem(m,0,0,.027,.461,0))
  m.box(p.lamp,0,.578,-length*.477,.468,.068,.055)
  grille(m,0,.977,-length*.284,1.192,.361,3)
  if (p.race===1) for(const l of sides) {
    m.box(iron,.894*l,.964,-.994,.49,.402,.672,.072,.042)
    m.cyl(steel,.894*l,1.215,-1.081,.158,.317,7)
    m.cyl(black,.894*l,1.383,-1.081,.1,.026,7)
  }
}
function missileCarrier(root,p) {
  p.carrier=true
  const m=part(root),top=part(root,'aim')
  tankBody(m,p,true)
  m.box(iron,0,1.038,1.056,1.43,.316,.683,.14,.052)
  m.box(p.a,0,1.174,1.019,1.322,.194,.538,.116,.043)
  m.box(glass,0,1.116,1.375,.853,.089,.079)
  for (const l of sides)m.box(p.lamp,l*.546,1.121,1.371,.137,.043,.071)
  top.cyl(dark,0,1.135,-.114,.887,.38,12)
  top.cyl(p.a,0,1.317,-.114,.813,.172,12)
  top.box(steel,0,1.466,-.246,1.646,.334,.824,.136,.065)
  for(const l of sides){
    top.rod(iron,[l*.843,1.459,-.214],[l*1.014,1.459,-.214],.265,10)
    top.rod(p.a,[l*.97,1.459,-.214],[l*1.048,1.459,-.214],.168,10)
    top.at(l*.515,1.797,-.091,-.256,0,0,()=>{
      top.box(p.w,0,0,0,.934,.993,2.163,.107,.071)
      top.box(p.a,0,0,-.282,.959,1.029,.6,.071,.044)
      top.box(iron,0,0,.906,.962,1.024,.218,.052,.028)
      top.box(dark,0,0,1.077,.875,.935,.21,.06,.038)
      for(const side of sides) {
        top.rod(steel,[0,.231*side,1.123],[0,.231*side,1.221],.228,10)
        top.rod(black,[0,.231*side,1.219],[0,.231*side,1.246],.183,10)
        top.rod(l===1?yellow:p.h,[0,.231*side,1.237],[0,.231*side,1.409],.126,10,.019)
        top.rod(iron,[0,.231*side,-1.086],[0,.231*side,-1.191],.214,10)
        top.rod(black,[0,.231*side,-1.19],[0,.231*side,-1.213],.142,10)
      }
      top.box(steel,0,.504,.491,.442,.069,.579,.048)
      for(let j=-1;j<=1;j++)top.box(p.lamp,j*.103,.547,.496,.052,.021,.394)
      top.box(iron,.458*l,0,.226,.087,.54,.372,.032)
      top.box(yellow,.502*l,0,.219,.029,.344,.109,.012)
      if(p.race===2)blade(top,p,l*.258,-.834,.287,.314,l*.144,-.224)
    })
  }
}

function vehicle(root,p,kind) {
  const m=part(root), top=part(root,'aim')
  const scout=kind==='scout', beam=kind==='beam'
  if (scout&&p.race===1) walker(root,p)
  else if (scout) scoutBody(m,p)
  else tankBody(m,p,beam)
  const y=scout?1.44:beam?1.55:1.35
  const s=scout?.7:beam?1.135:1
  const z=scout?-.085:.061
  top.cyl(iron,0,y-.336,z,.689*s,scout?.127:beam?.582:.211,10)
  top.cyl(p.a,0,y-.174,z,.753*s,.177,10,.69*s)
  top.shell(p.w,0,z,[[y-.184,1.262*s,1.461*s,.236*s],[y+.208*s,1.118*s,1.27*s,.209*s,0,-.069],[y+.308*s,.907*s,1.105*s,.16*s,0,-.127]])
  top.box(steel,0,y,z+.681*s,.572*s,.511*s,.363*s,.071,.055)
  top.box(iron,0,y+.317*s,z-.259*s,.548*s,.099*s,.487*s,.068)
  top.box(p.a,0,y+.377*s,z-.263*s,.359*s,.05,.356*s,.046)
  for(const l of sides) {
    top.box(p.a,l*.569*s,y,z-.107,.133*s,.24*s,.799*s,.033)
    top.box(p.lamp,l*.638*s,y+.054*s,z+.013,.022,.069*s,.35*s)
    if (beam) {
      top.box(iron,l*.541,y+.207,z-.309,.26,.327,.854,.042,.037)
      top.box(cyan,l*.541,y+.376,z-.312,.12,.026,.56)
    }
  }
  if(p.detail)turretDetail(top,p,s,y,z,beam)
  antenna(top,.362*s,y+.241*s,z-.436*s,scout?.161:.322,p.a)
  const end=scout?1.5:beam?2.5:2.4
  const from=z+.561*s
  if(p.race===1) {
    for (const l of sides) cannon(top,p,from,end,y,.085*s,beam,l*.171*s)
  } else cannon(top,p,from,end,y,.118*s,beam)
}

const industryKinds=['dock','mine','hauler','jammer','drone','usv']
const cache=new Map()
function template(kind,team,race,detail) {
  const key=kind+'-'+team+'-'+race+'-'+detail
  if(!cache.has(key)) {
    const root=assembly(), p=paint(team,race)
    p.detail=detail
    p.chassis=kind==='missile'?{w:.945,y:1.398,d:2.511}:kind==='beam'?{w:1.147,y:1.083,d:1.637}:{w:1.239,y:1.129,d:1.798}
    const base=['hq','lab','factory','reactor'].includes(kind)
    if(industryKinds.includes(kind)) industrial(root,kind,p)
    else if(base && race===1) ironBase(root,p,kind)
    else if(base && race===2) psiBase(root,p,kind)
    else if(kind==='hq') headquarters(root,p)
    else if(kind==='factory') factory(root,p)
    else if(kind==='reactor') reactor(root,p)
    else if(kind==='lab') lab(root,p)
    else if(kind==='turret') turret(root,p)
    else if(kind==='infantry'||kind==='engineer'||kind==='medic') soldier(root,{...p,medic:kind==='medic'},kind==='engineer')
    else if(kind==='missile') missileCarrier(root,p)
    else if(navalKinds.includes(kind)) fleetModel(root,p,kind)
    else if(['heli','fighter','bomber','sam','airfield'].includes(kind)) buildAirUnit(root,p,kind)
    else if(race===2) psiVehicle(root,p,kind)
    else vehicle(root,p,kind)
    if (['scout','tank','beam','missile'].includes(kind))fitArmor(root,p,kind)
    if (base||kind==='turret')fitFacility(root,p,kind)
    root.name=kind
    root.userData={race,team,detail}
    finish(root)
    if (detail)hardSurface(root,true)
    if(kind==='fighter')root.userData.beaconY=root.getObjectByName('beacon').position.y
    if(kind==='fighter')for(const n of root.children)if(n.name==='gear'||n.name==='tailhook')n.visible=false
    cache.set(key,root)
  }
  return cache.get(key)
}
export function makeModel(kind,team=0,race=0) {
  return template(kind,team,race,false).clone()
}

// The rescue animation supplies its own arms, tools and leg chains.
export function makeRescueTorso(kind,team=0,race=0,detail=true) {
  const key=['torso',kind,team,race,detail].join('-')
  if(!cache.has(key)) {
    const root=assembly()
    soldier(root,{...paint(team,race),detail,medic:kind==='medic',rescue:true},kind==='engineer')
    finish(root)
    if(detail)hardSurface(root,true)
    cache.set(key,root)
  }
  return cache.get(key).clone()
}

export function animateModel(root,t,moving=false,aim=0,recoil=0,detail=false,e,state,bridgeView=false) {
  if (root.userData.detail!==detail) {
    const source=template(root.name,root.userData.team,root.userData.race,detail)
    for (const dst of root.children) {
      const src=source.children.find(c=>c.name===dst.name)
      if(src){dst.geometry=src.geometry;dst.material=src.material}
    }
    root.userData.detail=detail
  }
  if(industryKinds.includes(root.name))return animateIndustry(root,t,e,state)
  if(navalKinds.includes(root.name))return animateFleet(root,t,moving,aim,recoil,e,state,bridgeView)
  const soldier=root.name==='infantry'||root.name==='engineer'||root.name==='medic'
  const phase=t*13+root.id*1.256
  const stride=moving?Math.sin(phase)*.647:.123
  const bob=moving?Math.abs(Math.sin(phase))*.058:Math.sin(t*3+root.id)*.01
  if(root.name==="infantry"&&e)fieldPose(root,e,bob,phase,aim,recoil,moving)
  const extension=!e?.deck?0:e.deck==='takeoff'?Math.max(0,Math.min(1,(1-e.deckProgress)*15)):1
  for (const node of root.children) {
    if(root.name==='fighter'){
      if(node.name==='body')node.position.y=.716*extension
      if(node.name==='beacon')node.position.y=root.userData.beaconY+.716*extension
      if(node.name==='gear') {
        node.visible=extension>.002
        node.scale.y=extension
        node.position.y=.517*(1-extension)
      }
      if(node.name==='tailhook') {
        node.visible=extension>.002
        node.position.y=.49+.716*extension
        node.rotation.x=e?.deck==='landing'?-.281:-.097
      }
    }
    switch(node.name) {
      case 'left': case 'right':
        node.rotation.x=node.name==='left'?stride:-stride
        node.position.y=.606-(moving?bob:0)
        break
      case 'aim': {
        const kick=(soldier?.067:root.name==='missile'?.3:.128)*recoil
        node.rotation.y=aim
        node.position.x=-Math.sin(aim)*kick
        node.position.z=-Math.cos(aim)*kick
        node.position.y=soldier?.6-bob:0
        if(root.name==='missile'){
          node.rotation.order='YXZ'
          node.rotation.x=-.043*recoil
          node.position.y-=.07*recoil
        }
        break
      }
      case 'scan': node.rotation.y=t*.89; break
      case 'core':
        node.rotation.y=t*1.37
        node.rotation.z=Math.sin(t*1.511)*.091
        break
      case 'stepA': case 'stepB':
        node.position.z=moving?(node.name==='stepA'?1:-1)*.233*Math.cos(phase):0
        node.position.y=.862+(moving?.136*Math.max(0,(node.name==='stepA'?1:-1)*Math.sin(phase)):0)
        break
      case 'dish': node.rotation.y=t*(root.name==='lab'?.67:2.5); break
      case 'rotor': node.rotation.y=t*16.1; break
      case 'tail': node.rotation.x=t*23.3; break
      case 'beacon': node.visible=t%1.37<.185; break
      case 'hook': node.rotation.z=.064*Math.sin(t*1.7); break
    }
  }
}

// Foundry automatons: split armour, heat exchangers, amber optical slits.
function stripes(m,x,y,z,w,d) {
  m.box(dark,x,y,z,w,.055,d,.016)
  const n=Math.max(2,Math.round(w/d*1.7)), step=w/n
  for(let i=0;i<n;i++) m.at(x-w/2+(i+.5)*step,y+.029,z,-half,0,0,()=>{
    const a=step*.24, b=d*.456
    m.decal(yellow,[[-1.7*a,-b],[0,-b],[1.7*a,b],[0,b]])
  })
}
function furnace(m,p,x,z,y,r) {
  m.cyl(iron,x,y*.495,z,r*1.05,y*.986,8,r*.88)
  m.cyl(p.a,x,y*.68,z,r,y*.37,8,r*.92)
  m.cyl(p.w,x,y*.814,z,r*.963,y*.072,8)
  m.cyl(black,x,y*.963,z,r,.177,8)
  m.cyl(orange,x,y,z,r*.76,.091,8)
  m.lathe(iron,x,z,[[y-.19,r*1.027],[y+.153,r*1.02],[y+.153,r*.8],[y-.011,r*.7]],8,false)
  for(const l of sides) m.box(p.lamp,x+l*.923*r,y*.681,z,.069,y*.192,r*.183)
}
function ironBase(root,p,kind) {
  const m=part(root)
  if (kind==='hq') {
    hardstand(m,0,0,8.75,6.47,.94)
    m.shell(iron,0,-.21,[[.24,8.34,5.43,.75],[1.91,7.95,5.12,.71],[2.5,6.98,4.61,.616]])
    m.box(p.a,0,2.524,-.25,6.49,.29,3.24,.48,.108)
    m.box(dark,0,3.014,-.269,4.135,.89,3.747,.49,.121)
    m.box(p.lamp,0,3.211,-.261,4.156,.304,3.817,.51)
    m.box(p.a,0,3.599,-.298,4.434,.57,4.012,.6,.135)
    m.box(p.w,0,3.932,-.88,3.17,.275,2.259,.27,.079)
    grille(m,0,4.084,-1.168,2.206,1.136,6)
    stripes(m,0,3.889,1.128,2.87,.419)
    gate(m,0,.25,2.535,1.239,p,false)
    for (const l of sides) {
      furnace(m,p,l*2.811,-1.698,4.457,.83)
      m.shell(p.w,l*2.731,1.345,[[.275,2.189,2.565,.25],[2.257,2.123,2.43,.218],[3.293,1.982,1.426,.17,0,-.622]])
      m.box(p.a,l*2.731,1.237,2.431,2.059,1.763,.652,.158,.081)
      for(const y of [.758,1.221,1.684]) {
        m.box(iron,l*2.731,y,2.753,1.448,.354,.146,.04)
        m.box(orange,l*2.731,y,2.84,1.09,.074,.05)
      }
      grille(m,l*2.731,3.291,.663,1.207,1.139,5)
      antenna(m,l*1.428,4.014,-1.473,l>0?1.645:1.126,p.a)
      for (const j of [-1,0,1]) {
        m.box(steel,l*4.056,1.261,j*1.237-.221,.665,1.802,.859,.118,.098)
        m.box(p.a,l*4.39,1.261,j*1.237-.221,.058,1.301,.468)
      }
    }
    const radar=part(root,'scan',0,4.28,-.658)
    radar.cyl(iron,0,-.07,0,.508,.411,8)
    radar.box(dark,0,.124,0,1.604,.517,.58,.097,.058)
    radar.box(p.lamp,0,.148,.286,1.218,.212,.042)
  } else if(kind==='factory') {
    hardstand(m,0,-.22,6.013,3.679,.461)
    m.box(dark,0,1.378,-.306,5.349,2.358,3.336,.286,.171)
    gate(m,0,.251,.918,1.061,p,false,true)
    m.box(iron,0,.219,1.627,2.744,.185,1.108,.119)
    stripes(m,0,.327,1.879,2.441,.302)
    m.box(p.a,0,2.725,-.299,4.038,.645,3.466,.241,.094)
    for (const l of sides) {
      m.box(p.w,2.194*l,1.298,-.213,1.073,2.229,3.791,.249,.154)
      m.box(iron,l*2.194,1.299,1.641,.772,1.342,.372,.091,.073)
      m.box(p.lamp,l*2.194,1.387,1.834,.242,.901,.028)
      m.box(p.a,l*2.717,1.165,-.136,.23,1.804,1.877,.069,.059)
      grille(m,l*2.194,2.433,-.292,.757,2.127,8)
    }
    m.box(steel,0,3.029,-.384,2.682,.177,2.477,.175)
    grille(m,0,3.148,-.632,2.216,1.512,5)
    stripes(m,0,3.162,.527,2.152,.298)
  } else if(kind==='reactor') {
    hardstand(m,0,0,4.77,3.851,.636)
    m.box(iron,0,.817,0,4.119,1.262,3.264,.467,.106)
    furnace(m,p,1.15,-.68,2.935,.973)
    furnace(m,p,-.971,-.681,2.505,.997)
    m.box(p.a,0,1.151,.994,3.843,1.712,1.415,.216,.083)
    m.box(steel,0,1.961,.932,3.853,.239,1.499,.172)
    for (let i=-2;i<=2;i++) {
      const x=i*.676
      m.box(iron,x,1.119,1.691,.493,1.298,.299,.06,.036)
      m.box(p.lamp,x,1.179,1.846,.182,.857,.026)
      m.rod(trim,[x,2.07,1.528],[x,2.07,.335],.127,7)
    }
  } else if(kind==='lab') {
    hardstand(m,0,0,4.051,3.996,.74)
    m.box(iron,0,.732,0,3.846,.979,3.819,.732,.122)
    m.box(p.a,0,1.189,0,3.521,.482,3.524,.627,.117)
    m.cyl(steel,0,1.515,0,1.457,.265,8)
    m.cyl(dark,0,1.711,0,1.203,.309,10)
    for (let i=0;i<4;i++) m.at(0,0,0,0,i*half,0,()=>{
      m.box(p.w,0,.829,1.845,1.639,.922,.415,.084,.064)
      m.box(iron,0,.823,2.04,1.288,.502,.138,.02)
      m.box(p.lamp,0,.865,2.122,1.039,.112,.036)
    })
    const radar=part(root,'scan',0,1.808,0)
    for (const x of [-.693,.693]) radar.box(iron,x,.592,0,.388,1.241,.692,.083)
    radar.at(0,1.231,0,-.385,0,0,()=>{
      radar.box(p.a,0,0,0,3.217,2.014,.534,.102,.078)
      radar.box(iron,0,0,.127,3.043,1.769,.393,.044)
      for(let i=0;i<5;i++) {
        radar.box(steel,(i-2)*.567,0,.33,.47,1.663,.104)
        for (let j=0;j<4;j++) radar.box(j===2?orange:dark,(i-2)*.567,(j-1.5)*.39,.395,.393,.29,.029)
      }
      radar.box(p.w,0,0,-.263,.581,1.754,.225,.078)
      radar.box(p.lamp,0,0,-.388,.267,1.343,.06)
    })
  }
}

function walker(root,p) {
  const m=part(root)
  m.box(dark,0,.744,0,1.242,.503,1.944,.284,.068)
  m.box(p.a,0,.916,0,1.304,.34,1.937,.214,.087)
  m.box(iron,0,.889,.907,.927,.296,.233,.039)
  m.box(p.lamp,0,.899,1.035,.598,.079,.024)
  for(const l of sides) {
    const pair=part(root,l<0?'stepA':'stepB',0,.709,0)
    for(const s of sides) {
      const x=l*s
      pair.rod(steel,[x*.442,0,s*.41],[x*.842,.089,s*.758],.164,7)
      pair.rod(iron,[x*.842,.052,s*.758],[x*.761,-.568,s*1.012],.146,6)
      pair.box(p.w,x*.787,-.199,s*.908,.349,.543,.424,.077,.065)
      pair.box(p.a,x*.821,.071,s*.778,.368,.24,.38,.069)
      pair.box(black,x*.759,-.591,s*1.062,.434,.223,.474,.091)
    }
  }
}

// Psionic architecture: levitating cores, ceramic ribs and iridescent vanes.
const iris=0x302d55
function blade(m,p,x,z,y,s,lean,depth=0) {
  m.shell(p.w,x,z,[
    [y,s*.722,s*1.418,s*.207],
    [y+s*.59,s*.956,s*1.612,s*.244,lean*.28,depth*.35],
    [y+s*1.87,s*.661,s*1.119,s*.193,lean*.861,depth],
    [y+s*2.84,s*.078,s*.154,s*.031,lean,depth*1.28],
  ])
  m.shell(p.a,x,z,[
    [y+s*.111,s*.769,s*.69,s*.182,lean*.033,depth*.06],
    [y+s*.59,s*1.008,s*.704,s*.185,lean*.28,depth*.35],
    [y+s*1.87,s*.721,s*.584,s*.122,lean*.861,depth],
    [y+s*2.71,s*.149,s*.135,s*.039,lean*.99,depth*1.24],
  ])
}
function halo(m,c,x,y,z,r,h=.092,n=16) {
  const w=r*.073
  m.lathe(c,x,z,[[y-h/2,r],[y+h/2,r],[y+h/2,r-w],[y-h/2,r-w],[y-h/2,r]],n,false)
}
function crystal(m,p,s) {
  m.lathe(p.h,0,0,[[-1.29*s,.013],[-.291*s,.658*s],[.297*s,.658*s],[1.4*s,.018]],6)
  m.lathe(p.lamp,0,0,[[-.88*s,.019],[0,.691*s],[.9*s,.019]],6,true,Math.PI/6)
  halo(m,p.w,0,-.068,0,.733*s,.13*s,6)
}
function psiBase(root,p,kind) {
  const m=part(root)
  const origins={hq:[0,4.031,-.094],factory:[0,2.435,-.37],reactor:[0,2.128,0],lab:[0,2.616,0]}
  const core=part(root,'core',...origins[kind])
  if(kind==='hq') {
    m.lathe(iris,0,0,[[.04,4.462,3.444],[.29,4.453,3.434],[.744,3.753,2.722]],12)
    m.lathe(p.a,0,0,[[.68,3.948,2.803],[.839,3.712,2.673],[1.187,3.502,2.439]],12)
    m.lathe(p.lamp,0,0,[[1.136,3.522,2.438],[1.257,3.478,2.328]],12)
    m.lathe(iris,0,0,[[1.23,3.542,2.367],[1.942,2.469,1.859]],12)
    m.cyl(p.w,0,2.129,0,1.792,.391,10,1.406)
    m.cyl(p.lamp,0,2.341,0,1.212,.137,10)
    for(const l of sides) {
      blade(m,p,2.578*l,-.518,.529,1.63,-.779*l,-1.038)
      blade(m,p,2.531*l,1.061,.383,1.043,.782*l,.619)
      blade(m,p,1.618*l,-1.984,.381,.859,.839*l,-.834)
      m.at(l*1.441,1.058,1.735,0,l*.238,l*.627,()=>{
        m.box(p.w,0,0,0,.641,2.442,1.381,.214,.106)
        m.box(p.a,0,.049,.671,.383,1.848,.159,.052)
        m.box(p.lamp,0,.083,.754,.131,1.369,.047)
      })
    }
    crystal(core,p,1.106)
    core.at(0,.063,0,.581,0,.256,()=>halo(core,p.lamp,0,0,0,1.631,.073))
    core.at(0,.063,0,-.691,0,.02,()=>halo(core,p.w,0,0,0,1.581,.101))
  } else if(kind==='factory') {
    m.lathe(iris,0,0,[[.018,3,2.038],[.361,2.954,2.014],[.684,2.286,1.96]],12)
    m.lathe(p.a,0,-.16,[[.596,2.556,1.694],[1.271,2.209,1.386]],12)
    m.box(iris,0,1.124,.533,2.777,1.336,1.646,.261,.239)
    m.box(p.lamp,0,1.308,1.303,2.043,.518,.152,.051)
    m.box(iris,0,1.205,1.411,1.931,.551,.114,.024)
    for (const l of sides) for(let i=0;i<3;i++) {
      blade(m,p,l*(2.29-i*.24),.827-i*.911,.451,.821+i*.053,-l*(.856+i*.238),-.29)
    }
    m.cyl(p.w,0,1.622,-.537,1.278,.426,10,.816)
    halo(core,p.lamp,0,.05,0,.997,.077)
    crystal(core,p,.59)
  } else if(kind==='reactor') {
    m.lathe(iris,0,0,[[.015,2.461,1.989],[.341,2.36,1.968],[.819,1.887,1.54]],12)
    m.lathe(p.a,0,0,[[.791,1.944,1.647],[1.014,1.746,1.288]],12)
    for (const l of sides) {
      blade(m,p,l*1.181,.567,.341,.807,l*.597,.392)
      blade(m,p,l*1.131,-.88,.598,.916,l*.318,-.379)
    }
    m.cyl(p.lamp,0,1.029,0,1.033,.202,10)
    crystal(core,p,.726)
    halo(core,p.w,0,-.369,0,1.181,.147)
    halo(core,p.lamp,0,.257,0,1.062,.084)
  } else if(kind==='lab') {
    m.cyl(iris,0,.268,0,2.011,.503,10,1.693)
    m.cyl(p.a,0,.623,0,1.669,.266,10,1.344)
    m.cyl(p.lamp,0,.778,0,1.207,.108,12)
    for(let i=0;i<5;i++) m.at(0,0,0,0,TAU*i/5,0,()=>blade(m,p,1.354,0,.123,.571,-.651,.082))
    core.at(0,0,0,1.152,0,0,()=>{
      halo(core,p.a,0,0,0,1.634,.229)
      halo(core,p.lamp,0,0,0,1.459,.094)
      halo(core,p.w,0,0,0,1.296,.123)
      for(let i=0;i<6;i++) core.at(0,0,0,0,TAU*i/6,0,()=>{
        core.box(iris,1.463,0,0,.482,.437,.359,.093,.069)
        core.box(p.lamp,1.474,0,0,.249,.453,.173,.043)
      })
    })
    crystal(core,p,.732)
  }
}
function psiVehicle(root,p,kind) {
  const m=part(root), top=part(root,'aim')
  const scout=kind==='scout', beam=kind==='beam'
  const s=scout?.734:beam?1.072:1
  const y=scout?1.44:beam?1.55:1.35
  const floor=scout?.561:.28
  m.lathe(iris,0,0,[[floor,.44*s,.991*s],[floor+.327,.922*s,1.543*s],[floor+.459,.811*s,1.223*s]],8)
  m.cyl(p.lamp,0,floor+.019,0,.613*s,.075,10)
  m.lathe(p.a,0,0,[[floor+.378,.938*s,1.3*s],[y-.27,.742*s,.883*s]],8)
  for(const l of sides) {
    // Keep the wide grav vanes clear of the ground on the heavy chassis.
    const vaneY=floor+(scout ? .215 : .64)
    m.at(l*.75*s,vaneY,.077,half,l*.088,0,()=>{
      blade(m,p,0,.112,-1.513*s,.961*s,.036*l,-.236)
      m.cyl(p.lamp,0,-1.524*s,0,.287*s,.096,8)
    })
    m.box(p.lamp,l*.992*s,floor+.379,-.201,.12,.074,1.279*s,.043)
    if (!scout) blade(m,p,l*.69,-.883,floor+.291,.349,l*.266,-.671)
    if (beam) {
      m.rod(p.a,[l*.701,.713,-.919],[l*.884,1.594,-1.303],.132,6,.089)
      m.rod(p.lamp,[l*.884,1.594,-1.303],[l*.968,1.999,-1.524],.086,6,.013)
    }
  }
  if(scout) halo(m,p.lamp,0,.516,0,.561,.037)
  top.cyl(iris,0,y-.193,0,.691*s,.316,8)
  top.lathe(p.w,0,0,[[y-.155,.719*s,.944*s],[y+.084,.668*s,.734*s],[y+.299,.352*s,.411*s]],8)
  top.cyl(p.a,0,y+.332,0,.357*s,.102,8)
  top.cyl(p.lamp,0,y+.422,0,.223*s,.114,6,.076*s)
  cannon(top,p,.468*s,scout?1.5:beam?2.5:2.4,y,.11*s,true)
}

export function makeGun(kind,team=0,race=0) {
  const key='gun-'+kind+'-'+team+'-'+race
  if(!cache.has(key))cache.set(key,createWeapon(kind,paint(team,race)))
  return cache.get(key).clone()
}

// Deform a cached model into a permanent collapse pose once. All debris for
// that kind/race is batched with the hull and can be reused across events.
export function makeWreck(kind,race=0,team=0) {
  const foot=kind==='infantry'||kind==='engineer'||kind==='medic'
  const livery=foot?team:0
  const key='wreck-'+kind+'-'+race+'-'+livery
  if(!cache.has(key)) {
    const base=makeModel(kind,livery,race), root=assembly(), b=part(root)
    const size={hq:14,reactor:9.3,lab:8.6,factory:13.2,sam:5.1,airfield:20,dock:32,mine:7.1,turret:2.8}[kind]||0
    const air=kind==='heli'||kind==='fighter'||kind==='bomber'||kind==='drone'
    const naval=navalKinds.includes(kind)||kind==='usv'
    const radius=size||({heli:4.6,fighter:5.1,bomber:12.6,drone:.67,hauler:2.9,tank:2.7,beam:2.7,missile:3.5}[kind]??(foot?.397:1.9))
    for(const mesh of base.children) {
      if (['dish','core','scan','hook','rotor','tail','beacon','handlers','navRadar','gear','tailhook'].includes(mesh.name)) continue
      if(mesh.name==='gunMount')mesh.rotation.set(.218,-.621,-.245)
      if(mesh.name==='aim'&&!foot) {
        mesh.rotation.set(-.253,-.51,-.218)
        mesh.position.set(-.098,-.258,-.204)
      }
      if(mesh.name==='left') mesh.rotation.x=.296
      if(mesh.name==='right') mesh.rotation.x=-.374
      mesh.updateMatrix()
      const mat=mesh.matrix.elements
      const g=mesh.geometry, position=g.attributes.position.array, color=g.attributes.color.array
      const offset=b.p.length/3
      for(let i=0;i<position.length;i+=3) {
        const u=position[i],v=position[i+1],w=position[i+2]
        let x=mat[0]*u+mat[4]*v+mat[8]*w+mat[12]
        let y=mat[1]*u+mat[5]*v+mat[9]*w+mat[13]
        let z=mat[2]*u+mat[6]*v+mat[10]*w+mat[14]
        if (foot) {
          const side=x
          x=y-.701
          y=.162-side*.542
          z+=Math.sin(x*2)*.079
        } else if(naval) {
          const extent={carrier:132,destroyer:62,landing:52.8,submarine:44,boat:9.6,usv:4.6}[kind]
          const breakAtBow=Math.max(0,z/extent-.417)
          y-=breakAtBow*breakAtBow*extent*.24
          x+=breakAtBow*breakAtBow*extent*.141
          if(mesh.name==='island'){x+=y*.147;y*=.872}
        } else if(air) {
          // A crushed cockpit, fractured starboard wing and a buckled tail.
          const split=Math.max(0,x-1.01),tail=Math.max(0,-z-1.22)
          y=.157+y*.593-.12*x-.067*z+split*.43
          z-=split*.417
          x+=tail*.496
          if(kind==='heli')y-=.331
        } else if(size) {
          const dent=(1+Math.sin(x*1.21-z*.425))*.5
          y*=.197+dent*.265
          x+=y*.27
          z-=y*.166
        } else {
          y=y*.838-.094-.111*x
          if(race===2) y-=.15
        }
        b.p.push(x,y,z)
        const luminance=.25*color[i]+.565*color[i+1]+.185*color[i+2]
        const soot=.014+.048*luminance
        const shade=foot?.291:naval?.097:.012
        b.c.push(soot+color[i]*shade,soot+color[i+1]*shade,soot*1.083+color[i+2]*shade)
        b.l.push(0)
      }
      for(const i of g.index.array) b.indices.push(offset+i)
    }
    if(!foot&&!naval) {
      const count=size?15:6
      for(let i=0;i<count;i++){
        const t=TAU*i/count,a=radius*(1.154+.177*Math.sin(i*7.524))
        const s=radius*(.097+.046*Math.sin(i*3.254))
        b.at(Math.cos(t)*a,s*.178,Math.sin(t)*a,.312*i,t,.514*i,()=>{
          b.box(i%2?0x393b40:0x271f1f,0,0,0,s,s*.688,s*1.89,.178*s)
        })
      }
    }
    root.name='wreck'
    cache.set(key,finish(root))
  }
  return cache.get(key).clone()
}

// The close meshes share the same moving parts and pivots as the strategic
// models. Extra plating and mechanisms remain in the same draw call.
function rimBolt(m,x,y,z,r,rx=0,ry=0) {
  m.at(x,y,z,rx,ry,0,()=>{
    m.rod(dark,[0,0,-.08*r],[0,0,.102*r],r,8)
    m.rod(trim,[0,0,.1*r],[0,0,.28*r],r*.672,6)
  })
}

function infantryDetail(root,p,engineer) {
  const m=part(root,'aim',0,.6,0)
  const mech=p.race===1,alien=p.race===2
  const helmet=engineer?yellow:p.w, fabric=mech?0x3a3f46:alien?0x473958:0x304058
  const glow=engineer?green:p.lamp
  m.box(fabric,0,.091,0,.31,.224,.231,.06,.025)
  m.shell(fabric,0,0,[[.087,.293,.212,.045],[.338,.401,.252,.071],[.396,.287,.223,.071]])
  m.box(black,0,.089,0,.346,.086,.271,.061,.009)
  m.box(steel,0,.089,.139,.095,.061,.019,.01)
  m.box(p.a,0,.245,.069,.346,.206,.159,.047,.026)
  m.box(iron,0,.331,.116,.272,.087,.113,.037,.014)
  m.box(black,0,.336,.171,.192,.043,.019,.007)
  m.box(glow,0,.337,.183,.131,.017,.005)
  m.box(dark,0,.259,-.159,.348,.333,.174,.043,.022)
  m.box(engineer?yellow:p.a,0,.288,-.232,.317,.189,.099,.042,.018)
  m.box(iron,0,.163,-.238,.307,.068,.071,.01,.012)
  for(let i=-2;i<=2;i++)m.box(black,i*.047,.164,-.276,.021,.044,.012)
  if(engineer) {
    m.box(white,0,.297,-.286,.143,.033,.01)
    m.box(white,0,.297,-.286,.034,.125,.014)
  }else {
    m.box(dark,0,.299,-.282,.17,.112,.021,.004)
    for(let i=-2;i<=2;i++)m.box(i<2?glow:steel,i*.026,.297,-.296,.013,.061,.006)
  }
  for (const l of sides) {
    m.box(iron,l*.147,.161,.091,.086,.12,.108,.021,.011)
    m.box(steel,l*.143,.189,.144,.078,.04,.034,.006)
    m.box(black,l*.154,.315,-.195,.073,.184,.106,.018,.014)
    m.box(steel,l*.153,.271,-.21,.055,.034,.093,.008)
    m.box(iron,l*.181,.084,-.029,.074,.136,.092,.012,.009)
  }
  // Neck cuff, breathing filter and floating tinted visor.
  m.cyl(black,0,.437,0,.119,.145,10)
  m.cyl(steel,0,.439,0,.131,.036,10)
  m.lathe(dark,0,.012,[[.454,.118,.148],[.509,.157,.166],[.644,.173,.186],[.724,.149,.156]],12)
  m.box(black,0,.536,.161,.284,.138,.091,.029,.018)
  m.box(glass,0,.562,.191,.257,.087,.056,.024,.012)
  m.box(glow,0,.575,.221,.19,.013,.008)
  m.box(steel,0,.47,.161,.148,.101,.069,.022,.012)
  for(let i=-1;i<=1;i++)m.box(black,0,.476+i*.019,.196,.099,.009,.009)
  if(alien) {
    m.shell(helmet,0,.014,[[.604,.346,.423,.091],[.717,.29,.357,.084,0,-.027],[.872,.081,.068,.017,0,-.241]])
    for(const l of sides)m.rod(p.a,[l*.191,.329,-.064],[l*.281,.674,-.337],.063,7,.006)
  } else if(mech){
    m.box(iron,0,.649,-.025,.396,.229,.351,.045,.035)
    m.box(p.a,0,.675,-.018,.118,.202,.367,.031,.021)
    m.box(iron,0,.671,.153,.379,.096,.113,.019,.013)
  } else {
    m.lathe(helmet,0,0,[[.603,.189,.228],[.645,.201,.222],[.74,.181,.194],[.795,.123,.144],[.813,.064,.073]],16)
    m.box(helmet,0,.628,.151,.347,.059,.172,.042,.012)
    m.box(p.a,0,.742,-.008,.078,.151,.318,.026,.013)
    m.box(black,0,.665,.178,.129,.096,.054,.016,.007)
    m.box(steel,0,.679,.205,.079,.067,.01,.004)
    m.box(glow,0,.674,.212,.048,.013,.008)
  }
  for(const l of sides) {
    m.rod(black,[l*.114,.573,0],[l*.203,.573,0],.083,12)
    m.rod(steel,[l*.198,.573,0],[l*.216,.573,0],.062,9)
    m.rod(p.a,[l*.213,.573,0],[l*.223,.573,0],.043,10)
    m.rod(iron,[l*.171,.552,.049],[l*.118,.474,.174],.023)
    m.rod(p.w,[l*.129,.487,.17],[l*.095,.47,.176],.021)
  }
  antenna(m,-.12,.368,-.205,.28,p.a)
  // Upper arms, gauntlets, thigh protection and articulated greaves.
  if(p.medic)rescuePack(m,p)
  if(p.rescue)return
  for(const l of sides){
    const elbow=[l*.235,.171,l>0?.003:.137]
    const hand=[.118,.315,l>0?.186:.435]
    m.rod(fabric,[l*.183,.34,0],elbow,.084,9,.074)
    m.rod(iron,elbow,hand,.082,9,.063)
    m.box(dark,...elbow,.146,.121,.131,.031,.018)
    m.box(black,...hand,.123,.123,.119,.024,.017)
    for(let i=-1;i<=1;i++)m.box(steel,.072,.322,.035*i+hand[2],.045,.079,.021,.006)
    m.box(p.w,.215*l,.337,0,mech?.188:.136,mech?.225:.164,.212,.049,.027)
    m.box(p.a,.25*l,.33,.006,.09,.113,.169,.03,.019)
    m.box(steel,.276*l,.293,.011,.049,.03,.112,.009)
    const leg=part(root,l>0?'right':'left',l*.101,.606,0)
    leg.rod(fabric,[0,0,0],[l*.031,-.306,.062],.093,9,.069)
    leg.rod(dark,[l*.031,-.265,.061],[l*.046,-.541,-.033],.078,9,.064)
    leg.box(iron,l*.084,-.172,.037,.076,.131,.114,.024,.013)
    leg.box(steel,l*.031,-.309,.114,.132,.127,.074,.021,.012)
    leg.box(p.a,l*.03,-.403,.052,.146,.138,.083,.027,.015)
    leg.box(rubber,l*.046,-.52,.012,.162,.147,.243,.037,.021)
    leg.box(iron,l*.046,-.544,.091,.163,.066,.125,.022,.011)
    leg.box(black,l*.046,-.591,.012,.168,.034,.253,.031,.006)
  }
  // Service rifle and sight on the shoulder axis.
  if(p.medic)return injector(m,p)
  m.box(iron,.139,.391,.226,.115,.123,.441,.021,.011)
  m.box(dark,.139,.397,.057,.123,.127,.21,.016,.012)
  m.box(p.a,.139,.389,.347,.118,.07,.216,.009,.008)
  m.box(black,.139,.464,.21,.082,.038,.193,.012)
  m.rod(iron,[.139,.49,.154],[.139,.49,.312],.047,10)
  m.rod(glow,[.139,.49,.313],[.139,.49,.319],.031,9)
  for(let i=0;i<4;i++)m.box(black,.139,.402,.288+i*.035,.125,.044,.017)
  if(engineer) {
    m.rod(iron,[.138,.399,.394],[.138,.399,.69],.073,12)
    for(let i=0;i<4;i++)m.rod(green,[.138,.399,.472+i*.059],[.138,.399,.497+i*.059],.077,12)
    for(const l of sides)m.box(yellow,.138+l*.074,.4,.603,.041,.108,.219,.009,.006)
  } else {
    m.rod(dark,[.138,.4,.431],[.138,.4,.73],.038,12)
    m.rod(steel,[.138,.4,.542],[.138,.4,.61],.052,12)
    m.rod(iron,[.138,.4,.669],[.138,.4,.777],.054,12)
    m.rod(black,[.138,.4,.772],[.138,.4,.782],.034,12)
    m.box(steel,.138,.45,.547,.037,.066,.029)
  }
}

function turretDetail(m,p,s,y,z,beam) {
  for(const l of sides) {
    const x=l*.462*s
    m.box(iron,x,y+.172*s,z+.186*s,.249*s,.218*s,.271*s,.038,.021)
    m.box(black,x,y+.194*s,z+.314*s,.193*s,.156*s,.044,.009)
    m.rod(steel,[x,y+.201*s,z+.33*s],[x,y+.201*s,z+.385*s],.068*s,12)
    m.rod(l>0?p.lamp:orange,[x,y+.201*s,z+.38*s],[x,y+.201*s,z+.4*s],.043*s,10)
    m.box(iron,x,y+.16*s,z-.571*s,.326*s,.28*s,.248*s,.045,.017)
    for(let i=-1;i<=1;i++)m.box(black,x,y+.14*s+i*.053*s,z-.694*s,.244*s,.032*s,.019*s)
    m.rod(iron,[l*.634*s,y-.046*s,z-.362*s],[l*.701*s,y+.012*s,z-.29*s],.028*s)
    m.rod(iron,[l*.701*s,y+.012*s,z-.29*s],[l*.701*s,y+.012*s,z+.266*s],.028*s)
    m.rod(iron,[l*.701*s,y+.012*s,z+.266*s],[l*.634*s,y-.046*s,z+.318*s],.028*s)
    m.box(steel,l*.195*s,y+.327*s,z+.211*s,.17*s,.057*s,.134*s,.023)
    rimBolt(m,l*.19*s,y+.354*s,z+.216*s,.036*s,-half)
  }
  m.box(dark,0,y+.209*s,z-.639*s,.72*s,.207*s,.207*s,.017,.009)
  m.box(p.a,0,y+.247*s,z-.736*s,.57*s,.106*s,.029*s)
  m.box(p.lamp,0,y+.241*s,z-.76*s,.347*s,.024*s,.03*s)
  if(!beam) {
    m.cyl(iron,0,y+.39*s,z-.259*s,.217*s,.081*s,14)
    m.cyl(steel,0,y+.435*s,z-.259*s,.204*s,.037*s,14)
    m.cyl(p.a,0,y+.457*s,z-.259*s,.174*s,.043*s,14)
    for (const l of sides)m.box(iron,l*.122*s,y+.49*s,z-.262*s,.039*s,.027*s,.123*s)
  }
}


// The hull length, traverse pivot and bore are independent dimensions. A
// gun must stay round and a turret retain its diameter at any traverse.
function fitArmor(root,p,kind) {
  const {w,d,y}=p.chassis
  const psi=p.race===2
  if(kind==='scout') {
    componentFrame(root,name=>{
      if(name==='aim')return [1.352,psi?1.126:1.221,1.723]
      return [[1.254,1.115,1.31][p.race],1.218,[2.016,2.002,2.297][p.race]]
    })
  } else if(kind==='missile'){
    componentFrame(root,name=>name==='aim'?[1.128,psi?1.35:1.41,2.171]:[w,y,d])
    roadGear(root,p)
  } else {
    const beam=kind==='beam'
    const vehicleLength=psi?2.906:beam?2.897:2.891
    const barrelEnd=beam?2.531:psi?2.431:2.408
    const pivot=beam?.971:.839
    const sx=beam?1.36:1.45
    const sy=psi?1.175:beam?1.09:1.13
    componentFrame(root,name=>name==='aim'?[sx,sy,sx]:psi?[beam?1.176:1.259,1.154,1.643]:[w,y,d])
    const top=root._parts.find(item=>item.name==='aim').b
    const gunStart=pivot*sx
    const travel=(7.84-vehicleLength-gunStart)/(barrelEnd-pivot)
    for(let i=2;i<top.p.length;i+=3) {
      if(top.p[i]>gunStart)top.p[i]=gunStart+(top.p[i]/sx-pivot)*travel
    }
    if(!psi)roadGear(root,p)
  }
}

// Civil works sit in metres-derived, fixed-size modules. The apron is drawn
// across X; the command tower and production buildings have independent bays.
function fitFacility(root,p,kind) {
  const r=p.race
  if(kind==='turret'){
    componentFrame(root,name=>name==='body'?[r===2?2.306:2.03,r===2?2.31:2.47,r===2?2.194:2.1]:[2.019,r===2?2.31:2.47,1.53])
    return
  }
  const [sx,sy,sz]={
    hq:[[3.746,2.847,4.041],[3.802,2.97,3.73],[3.765,3.011,3.718]],
    factory:[[5.351,3.565,4.781],[5.321,3.564,5.221],[5.333,3.68,5.492]],
    reactor:[[3.936,4.295,4.784],[4.025,4.145,4.985],[3.901,4.001,4.827]],
    lab:[[4.206,3.348,4.21],[4.112,3.562,4.112],[4.601,3.466,4.376]],
  }[kind][r]
  componentFrame(root,()=>[sx,sy,sz])
  const m=part(root,'services')
  function entrance(x,y,z,w=1.134) {
    m.box(iron,x,y+.923,z,w+.29,1.946,.564,.117,.052)
    m.box(black,x,y+.895,z+.292,w,1.79,.042)
    m.box(steel,x,y+.88,z+.322,w-.097,1.727,.043)
    m.box(glass,x,y+1.298,z+.351,w*.721,.35,.051)
    m.box(yellow,x+.339,y+.764,z+.378,.137,.036,.047)
    m.box(p.lamp,x,y+1.893,z+.297,w*.763,.056,.048)
    for(let i=0;i<Math.floor(y/.164);i++)m.box(steel,x,y-.099-i*.168,z+.43+.269*i,w+.239,.173,.271)
  }
  if(r!==2 && (kind==='factory'||kind==='hq')){
    const factory=kind==='factory'
    const x=factory?(r?0:-sx):(r?0:1.41*sx)
    const z=(factory?(r?1.540807:1.364123):(r?3.262293:2.77396))*sz
    const y=.252*sy, width=(factory?2.8:1.83)*sx, height=(factory?2.79:1.67)*sy
    const bays=factory?3:1
    for(let i=0;i<bays;i++){
      const xx=x+(i-(bays-1)/2)*width/bays
      const w=width/bays
      m.box(iron,xx,y+height*.508,z+.056,w-.068,height-.085,.103)
      for(let j=0;j<Math.floor(height/.29);j++)m.box(dark,xx,y+.175+.29*j,z+.125,w-.237,.264,.072)
      for(let j=-2;j<=2;j++)m.box(glass,xx+j*.714,y+height*.672,z+.179,.559,.443,.061)
      for(const l of sides){
        m.box(steel,xx+l*(w*.5-.087),y+height*.5,z+.15,.137,height-.064,.292)
        for(let j=0;j<9;j++)m.box(j%2?black:yellow,xx+l*(w*.5-.087),y+.127+.224*j,z+.311,.139,.22,.043)
      }
    }
    entrance(x-width*.5+.996,y,z+.171)
  } else {
    const z=(kind==='hq'?10.023:kind==='factory'?7.811:kind==='lab'?6.062:6.816)
    m.box(p.w,0,1.286,z-.852,3.629,2.391,3.817,.327,.194)
    m.box(p.a,0,2.548,z-.872,3.132,.139,3.271,.216)
    entrance(0,.511,z+1.073)
  }
  if(!p.detail)return
  if(kind==='hq' && !r){
    for(let j=-3;j<=3;j++)m.box(steel,-2.2*sx+j*.866,1.023*sy,3.357*sz,.082,1.022*sy,.118)
  }
  if(kind==='factory' && !r){
    entrance(1.82*sx,.252*sy,1.356602*sz+.048)
    for(let j=-2;j<=2;j++)m.box(glass,1.82*sx+j*1.034,4.72,1.356602*sz+.073,.893,.466,.097)
  }
  if(kind==='reactor'){
    for(let i=0;i<18;i++)m.box(trim,-1.356,.754+i*.347,7.734,.723,.058,.081)
    for(const l of sides)m.box(iron,-1.356+l*.32,3.59,7.708,.078,6.236,.095)
  }
}

// Share the static geometry of the lower poses. The weapon pivots and both
// knee chains move independently during a crawl or a short crouched run.
const fieldMeshes=new Map()
function fieldParts(team,race,pose,kit){
  const key=[team,race,pose,kit].join('/')
  if(fieldMeshes.has(key))return fieldMeshes.get(key)
  const p=paint(team,race),root=assembly(),m=part(root,'vest')
  const flat=pose==='prone', low=pose==='crouch', fabric=race===1?0x404750:race===2?0x514066:0x354561
  const y=flat?.36:low?.88:1.23, z=flat?.43:low?.095:0
  if(flat||low){
    const center=flat?.19:.57
    m.at(0,center,flat?.026:0,flat?1.31:.24,0,0,()=>{
      m.box(fabric,0,0,0,.365,.445,.25,.056,.032)
      m.box(p.a,0,.032,.072,.372,.26,.16,.041)
      m.box(black,0,-.146,0,.405,.083,.28,.03)
      m.box(iron,0,.05,-.147,.319,.34,.15,.031)
      m.box(p.a,0,.068,-.203,.28,.199,.075,.024)
      for(const side of sides){
        m.box(steel,side*.164,-.122,.113,.117,.146,.071,.014)
        m.box(dark,side*.091,.049,-.25,.069,.285,.031,.009)
      }
    })
    m.box(dark,0,y-.027,z,.302,.227,.324,.064)
    m.lathe(p.w,0,z,[[y+.012,.193,.208],[y+.09,.18,.198],[y+.137,.11,.136]],10)
    m.box(p.a,0,y+.052,z,.067,.155,.35,.023)
    m.box(glass,0,y,z+.151,.274,.094,.075,.022)
    m.box(p.lamp,0,y,z+.192,.194,.021,.014)
    for(const s of sides){
      const shoulder=[s*.18,y-.177,z-.14],elbow=[s*.259,flat?.083:.49,z+(s===1?.056:.228)]
      const hand=[.121,y-.126,z+(s===1?.207:.464)]
      m.rod(fabric,shoulder,elbow,.085,8)
      m.rod(iron,elbow,hand,.073,8,.059)
      m.box(p.w,...shoulder,.121,.17,.169,.032)
      m.box(black,...hand,.105,.116,.114,.024)
      const ly=flat?.134:.394,lz=flat?-.182:-.047
      const limb=part(root,s<0?'trail':'lead',s*.113,ly,lz)
      const knee=flat?[s*.071,-.039,-.325]:s<0?[-.07,-.283,.107]:[.05,-.081,.349]
      const ankle=flat?[s*.127,-.051,-.63]:s<0?[-.09,-.316,-.184]:[.069,-.314,.235]
      limb.rod(fabric,[0,0,0],knee,.095,8,.081)
      limb.box(iron,...knee,.167,.162,.156,.034)
      limb.rod(fabric,knee,ankle,.078,7,.068)
      limb.box(black,ankle[0],ankle[1],ankle[2]+.011,.139,.146,.202,.033,.021)
    }
    const gun=part(root,'rifle',.121,y-.067,z)
    gun.box(dark,0,0,.306,.104,.104,.468,.013)
    gun.box(iron,0,.013,.423,.093,.086,.284,.015)
    gun.box(steel,0,.055,.275,.047,.044,.107,.006)
    gun.box(black,0,-.091,.278,.059,.154,.074,.008)
    gun.rod(black,[0,.02,.505],[0,.02,.692],.026,8)
    gun.rod(iron,[0,.02,.672],[0,.02,.761],.038,8)
    for(let k=0;k<5;k++)gun.box(black,0,.03,.366+k*.031,.096,.043,.016)
  }
  if(kit!=='rifle')m.at(0,flat?.355:y-.367,flat?.041:z-.325,flat?1.42:.05,0,0,()=>{
    if(kit==='aa'){
      m.rod(0x515c47,[-.24,-.36,0],[.236,.43,0],.091,10)
      m.rod(black,[.2,.366,0],[.264,.471,0],.112,12)
      m.rod(yellow,[.155,.29,0],[.175,.322,0],.097,10)
      m.rod(dark,[-.221,-.322,0],[-.265,-.4,0],.113,10)
    }else{
      m.box(dark,0,0,0,.312,.309,.127,.019)
      for(const s of sides){
        m.rod(black,[s*.108,.03,0],[s*.173,.442,0],.015,6)
        m.box(kit==='jam'?yellow:p.h,s*.108,.082,-.074,.052,.112,.019)
        if(kit==='uav')for(const n of sides){
          m.rod(steel,[0,0,-.081],[s*.188,n*.14,-.081],.019,6)
          m.box(black,s*.188,n*.14,-.081,.118,.066,.044,.013)
        }
      }
      m.box(kit==='jam'?green:cyan,0,.013,-.083,.067,.031,.009)
    }
  })
  finish(root);fieldMeshes.set(key,root)
  return root
}
function fieldPose(root,e,bob,phase,aim,recoil,moving){
  const {team,race}=root.userData,pose=e.stance||'stand',kit=e.kit||'rifle'
  const low=pose==='crouch'||pose==='prone',key=pose+'/'+kit
  if(root.userData.rig!==key){
    if(root.gear){root.remove(root.gear);root.gear=null}
    for(const node of root.children)node.visible=!low
    if(low||kit!=='rifle'){
      root.gear=fieldParts(team,race,pose,kit).clone()
      root.add(root.gear)
    }
    root.userData.rig=key
  }
  if(!root.gear)return
  root.gear.rotation.y=aim
  root.gear.position.y=low?-bob*.24:-bob
  for(const n of root.gear.children){
    if(n.name==='rifle')n.rotation.x=-recoil*.064
    if(n.name==='lead'||n.name==='trail'){
      const shift=moving?(n.name==='lead'?1:-1)*Math.sin(phase*.72):0
      n.rotation.x=shift*(pose==='prone'?.071:.192)
      n.rotation.y=shift*.099
    }
  }
}
