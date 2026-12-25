import {DECK_LANE} from './scale.js'
// Naval stations are [longitudinal position, half beam]. The origin is
// at the waterline and +Z runs from the stern toward the bow.
import {part,lit,sides,TAU} from './model-forge.js'
const black=0x101b26,rubber=0x1d2027,dark=0x25374c,slate=0x405368,deck=0x51677b
const steel=0x738699,alloy=0x98adbc,white=0xf1f6f9,glass=0x102e46
const ochre=0xffbf43,orange=0xf4742f,oxide=0x873331,bronze=0xb77e4a
const red=lit(0xff362f,2),green=lit(0x40ffbc,2),amber=lit(0xffb32e,1.8)
const half=Math.PI*.5
export const navalKinds=['carrier','destroyer','landing','submarine','boat']
export const mounts={
  carrier:[22,17.8,90,3.5],destroyer:[0,7.3,39,7.5],landing:[5.7,6.8,31,3.6],boat:[0,1.75,5.5,2.25]
}
function hull(m,col,stations,levels) {
  m.loft(col,levels.map(([y,beam=1,length=1,bias=0])=>{
    const points=stations.map(([z,w])=>[w*beam,y,z*length+bias])
    return [...points,...points.map(([x,y,z])=>[-x,y,z]).reverse()]
  }))
}
function rod(m,col,pts,r,n=6) {
  for(let j=1;j<pts.length;j++)m.rod(col,pts[j-1],pts[j],r,n)
}
function number(m,value,x,y,z,scale,rx=0,ry=0,color=white) {
  const chars=String(value)
  const faces=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgecd','abc','abcdefg','abfgcd']
  const bars=[[0,.456,1],[.285,.229,0],[.285,-.229,0],[0,-.456,1],[-.285,-.229,0],[-.285,.229,0],[0,0,1]]
  m.at(x,y,z,rx,ry,0,()=>{
    for(let j=0;j<chars.length;j++){
      const shift=(j-(chars.length-1)*.5)*.831
      for(const id of faces[chars[j]]){
        const [x,y,h]=bars[id.charCodeAt(0)-97]
        m.box(color,(shift+x)*scale,y*scale,0,(h?.532:.116)*scale,(h?.111:.423)*scale,.014)
      }
    }
  })
}
function rail(m,x,y,a,b,size=.61) {
  const count=Math.max(2,Math.ceil(Math.abs(b-a)/2.22))
  for(let i=0;i<=count;i++)m.cyl(steel,x,y+size*.5,a+(b-a)*i/count,.027,size,5)
  for(const h of [size*.49,size])m.rod(alloy,[x,y+h,a],[x,y+h,b],.025,6)
}
function lifeRing(m,x,y,z,s=.24) {
  m.at(x,y,z,0,x>0?half:-half,0,()=>{
    const pt=j=>[Math.cos(j*TAU/12)*s,Math.sin(j*TAU/12)*s,0]
    for(let j=0;j<12;j++)m.rod(j%3?orange:white,pt(j),pt(j+1),s*.208,6)
    m.box(steel,0,0,-.079,.065,2.31*s,.059)
  })
}
function mast(m,p,x,y,z,h) {
  m.cyl(steel,x,y+h*.374,z,.119,h*.748,7,.062)
  m.cyl(dark,x,y+h*.764,z,.058,h*.469,6,.032)
  m.box(steel,x,y+h*.64,z,.783,.056,.064)
  m.cyl(red,x,y+h,z,.061,.117,6)
  for(const l of sides)m.rod(alloy,[x,y+.241,z],[x+l*.357,y+.637*h,z],.021,5)
}
function radar(root,p,x,y,z,s) {
  const m=part(root,'navRadar',x,y,z)
  m.cyl(dark,0,.155*s,0,.252*s,.345*s,10)
  m.box(steel,0,.342*s,0,1.657*s,.274*s,.372*s,.07*s,.041*s)
  m.box(black,0,.348*s,.18*s,1.336*s,.227*s,.063*s,.011*s)
  for(let j=-4;j<=4;j++)m.box(j===2?p.lamp:p.h,j*.141*s,.342*s,.216*s,.105*s,.146*s,.036*s)
  for(const l of sides)m.box(p.a,l*.761*s,.336*s,0,.193*s,.312*s,.393*s,.059*s)
}
function vents(m,x,y,z,w,d,n=6) {
  m.box(dark,x,y,z,w,.063,d,.07)
  for(let j=0;j<n;j++)m.box(steel,x,y+.048,z+d*((j+.5)/n-.5)*.922,w*.89,.059,.49*d/n)
}
function ports(m,p,x,y,z,n,gap=.518){
  for(let j=0;j<n;j++){
    const zz=z+gap*(j-(n-1)*.5)
    m.box(black,x,y,zz,.094,.232,.68*gap,.022)
    m.box(j%5===2?amber:p.lamp,x+Math.sign(x)*.048,y,zz,.019,.088,.44*gap)
  }
}
function propeller(root,x,y,z,s){
  const m=part(root,x<0?'propLeft':'propRight',x,y,z)
  m.rod(bronze,[0,0,.58*s],[0,0,-.217*s],.134*s,9,.088*s)
  for(let j=0;j<5;j++)m.at(0,0,0,0,0,j*TAU/5,()=>{
    m.shell(bronze,0,0,[[0,.135*s,.151*s],[.356*s,.304*s,.081*s,0,.085*s,.079*s],[.551*s,.176*s,.046*s,0,.203*s,.131*s]])
  })
}
function artillery(root,p,kind) {
  const [x,y,z,len]=mounts[kind],s=len/2.95
  const m=part(root,'gunMount',x,y,z)
  m.cyl(dark,0,-.503*s,0,1.125*s,.419*s,12,.986*s)
  m.cyl(p.a,0,-.341*s,0,.988*s,.161*s,12)
  m.shell(p.w,0,-.059*s,[[-.289*s,1.912*s,1.972*s,.368*s],[.198*s,1.734*s,1.832*s,.287*s],[.507*s,1.211*s,1.299*s,.189*s,0,-.208*s]])
  m.box(p.a,0,.456*s,-.19*s,.622*s,.163*s,1.413*s,.048)
  m.box(steel,0,.548*s,-.464*s,.388*s,.087*s,.47*s,.071)
  m.box(dark,0,.043*s,.813*s,1.197*s,.492*s,.501*s,.126*s,.051*s)
  for (const l of sides){
    m.box(p.a,l*.839*s,.031*s,0,.142*s,.247*s,1.081*s,.031)
    m.box(p.lamp,l*.911*s,.031*s,.052*s,.026*s,.086*s,.615*s)
  }
  for(const l of kind==='carrier'?sides:[0]){
    const run=(c,a,b,r,t=r)=>m.rod(c,[l*.234*s,0,a*s],[l*.234*s,0,b*s],r*s,9,t*s)
    run(dark,.929,2.928,.151,.095)
    run(steel,1.012,1.584,.189,.174)
    run(p.a,1.421,1.52,.192)
    run(steel,2.66,2.921,.124)
    run(black,2.914,2.95,.087)
  }
}
// Bridge glazing is human height even on the carrier. Divide longer
// wheelhouses into more panes, never into bigger windows.
function bridge(m,p,x,y,z,w,d) {
  m.at(x,y,z,0,0,0,()=>{
    m.shell(p.w,0,0,[[-1.49,w*.82,d*.86,.33],[-.52,w,d,.45],[-.42,w,d,.46]])
    m.shell(glass,0,0,[[-.43,w-.14,d-.14,.41],[.6,w+.18,d+.18,.52]])
    m.box(steel,0,.72,0,w+.61,.29,d+.64,.46,.075)
    m.box(p.w,0,.925,0,w+.46,.182,d+.49,.38)
    m.box(p.a,0,1.07,0,w*.78,.138,d*.81,.31)
    for(const l of sides){
      for(let i=1;i<w/1.1;i++)m.box(steel,(i/Math.ceil(w/1.1)-.5)*w,.083,l*(d*.5+.05),.096,1.048,.169)
      for(let i=1;i<d/1.1;i++)m.box(steel,l*(w*.5+.05),.083,(i/Math.ceil(d/1.1)-.5)*d,.169,1.048,.096)
      m.box(l>0?red:green,l*w*.51,.743,d*.434,.142,.106,.206)
      m.box(p.lamp,0,-.564,l*(d*.5+.016),w*.62,.077,.065)
    }
  })
}
function lifeboat(m,x,y,z,l){
  m.at(x,y,z,0,0,0,()=>{
    m.shell(orange,0,0,[[0,1.26,4.9,.53],[.74,2.13,6.17,.88],[1.36,1.98,5.56,.764],[1.88,1.24,4.63,.518]])
    m.box(white,0,.792,0,2.145,.15,6.13,.845)
    m.box(glass,0,1.451,1.217,1.901,.336,1.597,.396)
    for(const a of sides){
      m.box(steel,0,.16,2.036*a,2.169,.307,.248)
      m.rod(alloy,[0,1.79,1.746*a],[-l*.584,2.437,1.746*a],.065,5)
      m.rod(steel,[-l*1.35,.18,1.746*a],[-l*.584,2.437,1.746*a],.123,6)
    }
  })
}
function portal(m,x,y,z,l=1){
  m.box(black,x,y+.85,z,.104,1.696,.95,.065)
  m.box(steel,x+.052*l,y+.844,z,.089,1.57,.826,.041)
  m.box(glass,x+.11*l,y+1.248,z,.029,.319,.468)
  m.box(ochre,x+.131*l,y+.67,z+.187,.041,.05,.117)
}
function commandMast(root,m,p,x,y,z,top){
  const h=top-y
  m.shell(slate,x,z,[[y,3.75,4.9,.671],[y+h*.43,2.36,3.53,.343],[y+h*.68,1.16,1.14,.225]])
  for(const l of sides){
    m.box(p.w,x,y+h*.337,z+l*1.991,2.194,2.261,.312,.21)
    m.box(glass,x,y+h*.337,z+l*2.176,1.904,1.984,.124,.092)
    m.box(p.a,x+l*.81,y+h*.53,z,.372,.374,3.136,.053)
    mast(m,p,x+l*2.548,y+.02,z-1.263,h*.728)
  }
  m.cyl(steel,x,y+.704*h,z,.409,.132*h,8)
  radar(root,p,x,y+h*.76,z,2.829)
  mast(m,p,x,y+h*.635,z-.65,h*.365-.06)
}
function launcher(m,p,x,y,z,n=3) {
  m.box(steel,x,y,z,1.136,.191,n*.441+.19,.079,.036)
  for(const l of sides)for(let j=0;j<n;j++){
    const zz=z+(j-(n-1)*.5)*.443
    m.box(dark,x+l*.258,y+.1,zz,.459,.093,.388,.046)
    m.box(deck,x+l*.258,y+.144,zz,.369,.035,.309,.033)
    m.box(j===0?ochre:alloy,x+l*.258,y+.166,zz+.112,.214,.022,.032)
  }
}
function hoist(m,p,x,y,z,l) {
  m.cyl(dark,x,y+.237,z,.284,.467,8)
  m.cyl(p.a,x,y+.526,z,.239,.217,8)
  m.rod(steel,[x,y+.507,z],[x+.143*l,y+.996,z+.313],.111,7)
  m.box(ochre,x+.18*l,y+.987,z+.641,.199,.149,1.069,.043)
  m.rod(dark,[x+.18*l,y+.958,z+1.159],[x+.18*l,y+.58,z+1.159],.027,5)
  m.box(black,x+.18*l,y+.546,z+1.159,.131,.116,.115)
}
// A folded-wing reserve airframe stays on the lift. Active aircraft are
// simulation entities and follow the catapult track independently.
function foldedJet(m,p,x,y,z) {
  m.at(x,y,z,0,-.087,0,()=>{
    m.m.scale({x:2.08,y:2.4,z:2.501})
    function fuselage(c,offset,rows){
      m.at(offset,.592,0,half,0,0,()=>m.lathe(c,0,0,rows,9))
    }
    fuselage(p.w,0,[[-2.55,.619,.161],[-.832,.797,.339],[.84,.502,.288],[2.268,.24,.157],[2.972,.038,.026]])
    fuselage(p.a,0,[[-2.417,.293,.254],[-1.036,.434,.403],[.706,.284,.399],[1.38,.174,.31]])
    m.at(0,.819,0,half,0,0,()=>m.lathe(glass,0,0,[[.439,.147,.168],[.914,.349,.401],[1.274,.316,.376],[2.167,.143,.057]],10))
    for(const l of sides){
      m.rod(steel,[l*.49,.523,-2.766],[l*.49,.523,.448],.233,9,.275)
      m.rod(black,[l*.49,.523,-2.78],[l*.49,.523,-2.712],.189,10)
      m.at(l*.942,.634,-.254,0,l*.164,0,()=>{
        m.box(p.w,0,0,0,.938,.132,2.342,.281,.041)
        m.box(p.a,0,.021,0,.219,.155,1.971,.042)
      })
      m.at(l*1.382,.644,-.494,0,0,-l*.172,()=>{
        m.shell(p.w,0,0,[[0,.156,1.922,.056],[1.067,.091,.788,.023,0,-.46]])
        m.shell(p.a,0,0,[[.471,.143,1.502,.041,0,-.18],[.873,.144,1.027,.035,0,-.374]])
      })
      m.at(l*.506,.652,-1.92,0,0,-l*.335,()=>{
        m.shell(p.a,0,0,[[0,.161,1.121,.05],[.881,.084,.39,.032,0,-.598]])
        m.box(white,0,.768,-.525,.101,.078,.481)
      })
      m.rod(dark,[l*.632,.131,-.533],[l*.632,.651,-.533],.051,6)
      m.rod(rubber,[l*.664,.142,-.533],[l*.771,.142,-.533],.143,9)
    }
    m.cyl(steel,0,.304,1.66,.045,.443,7)
    m.rod(black,[-.079,.132,1.688],[.079,.132,1.688],.124,8)
  })
}
function deckCrew(m,x,z,jacket,pose){
  // Same 1.4-unit stature as the ground infantry.
  m.at(x,16.023,z,0,-1.607,0,()=>{
    m.box(dark,0,.651,0,.346,.228,.249,.079)
    m.box(jacket,0,.87,0,.427,.429,.272,.071,.029)
    m.box(white,0,.769,0,.431,.069,.277,.066)
    m.cyl(black,0,1.18,0,.139,.234,8)
    m.cyl(jacket,0,1.312,0,.19,.172,8,.133)
    m.box(glass,0,1.213,.126,.216,.087,.119,.032)
    for(const l of sides){
      m.rod(slate,[l*.093,.666,0],[l*.129,.108,l*.071],.096,6)
      m.box(rubber,l*.126,.083,l*.071+.028,.167,.136,.266,.037)
      m.rod(jacket,[l*.141,.991,0],[l*.278,.846,.037],.074,7)
      m.rod(dark,[l*.278,.846,.037],[l*.384,.764+pose*l,.251],.065,6)
    }
  })
}
export function fleetModel(root,p,kind) {
  if(kind==='carrier')carrier(root,p)
  else if(kind==='destroyer')destroyer(root,p)
  else if(kind==='landing')landing(root,p)
  else if(kind==='boat')patrol(root,p)
  else submarine(root,p)
}
export function animateFleet(root,t,moving,aim,recoil,e,state,bridgeView) {
  const gun=mounts[root.name]
  const plane=root.name==='carrier'&&e&&state?.entities?.find(a=>a.carrier===e.id&&a.deck)
  const phase=plane?.deckProgress||0
  const localZ=plane?(plane.x-e.x)*Math.sin(e.yaw)+(plane.z-e.z)*Math.cos(e.yaw):0
  const open=e?.loadingUntil>state?.time?Math.min(1,(e.loadingUntil-state.time)/.92):e?.cargo!==0?0:e?.landedAt==null?1:Math.max(0,Math.min(1,(state.time-e.landedAt)/.86))
  const stowed=e?.assault?1.29:0
  const angle=stowed+(1.912-stowed)*open*open*(3-2*open)
  const reach=Math.min(1,Math.max(0,(open-.17)*1.27))
  const takeoff=plane?.deck==='takeoff',landing=plane?.deck==='landing'
  for(const n of root.children){
    switch(n.name){
      case 'island':n.visible=!bridgeView;break
      case 'navRadar':n.visible=!bridgeView;n.rotation.y=t*2.187;break
      case 'propLeft':case 'propRight':n.rotation.z=(moving?16:1.16)*t*(n.name==='propRight'?1:-1);break
      case 'gunMount':
        n.rotation.y=aim
        n.position.set(gun[0]-.166*recoil*Math.sin(aim),gun[1],gun[2]-.166*recoil*Math.cos(aim))
        break
      case 'bowRamp':case 'rampMid':case 'rampTip':{
        const i=n.name==='bowRamp'?0:n.name==='rampMid'?1:2
        const y=2.95*i*reach,z=.158*i
        n.rotation.x=angle
        n.position.y=3.15+y*Math.cos(angle)-z*Math.sin(angle)
        n.position.z=52.2+y*Math.sin(angle)+z*Math.cos(angle)
        break
      }
      case 'redSignal':n.visible=open<.96;break
      case 'greenSignal':n.visible=open>=.96;break
      case 'baffle':n.rotation.x=-.984*(takeoff?Math.max(0,Math.min(1,phase*9,(.7-phase)*5)):0);break
      case 'shuttle':
        if(takeoff){
          n.position.z=-68.05+Math.min(92,Math.max(0,localZ+72))
          n.userData.released=t
        } else {
          const elapsed=Math.max(0,t-(n.userData.released??-10))
          n.position.z=-68.05+92*Math.max(0,1-elapsed/2.37)
        }
        break
      case 'cableA':case 'cableB':{
        const pull=landing?Math.max(0,localZ+109-8.03)*Math.max(0,Math.min(1,(1-phase)*24)):0
        const angle=Math.atan2(pull,11.4)
        n.rotation.y=n.name==='cableA'?-angle:angle
        n.scale.x=1/Math.cos(angle)
        break
      }
    }
  }
}

// Longitudinal stations follow the waterline. Underwater hull, armour belt,
// freeboard and weather decks have separate profiles and tapers.
function displacement(m,p,form,h,d) {
  hull(m,oxide,form,[[-d,.443,.844],[-.42*d,.791,.931],[-.19,.924,.981]])
  hull(m,dark,form,[[-.21,.927,.982],[.37,.94,.985],[h*.574,.988,.997]])
  hull(m,p.a,form,[[.31,.944,.986],[h*.342,.988,.998]])
  hull(m,steel,form,[[h*.344,.987,.997],[h-.671,1,1]])
  hull(m,p.w,form,[[h-.721,1,1],[h-.138,.998,1]])
  hull(m,deck,form,[[h-.147,.997,1],[h,.986,.999]])
}
function destroyer(root,p) {
  const m=part(root),u=part(root,'island')
  const form=[[-62,5.17],[-60,6.57],[-33,7.91],[11,8],[27,7.41],[42,5.68],[55,2.917],[62,.119]]
  displacement(m,p,form,5.61,5.23)
  for(const l of sides){
    propeller(root,l*3.03,-2.738,-57.64,3.369)
    number(m,'47',l*7.965,3.527,-15,1.963,0,l*half)
    ports(m,p,l*7.992,4.51,2.946,11,1.196)
    lifeboat(m,l*6.535,6.109,-19,l)
    lifeRing(m,l*6.959,6.596,-8.6,.283)
    launcher(m,p,l*1.217,5.823,26,9)
    launcher(m,p,l*2.687,5.823,26,9)
    if(p.detail){
      rail(m,l*7.423,5.61,-29,21,.824)
      rail(m,l*5.716,5.61,-56,-36,.824)
      for(let j=0;j<11;j++)m.box(j%3?white:p.lamp,l*5.562,5.655,-55+1.865*j,.123,.048,.425)
      for(let j=0;j<3;j++)portal(u,l*5.345,6.16,-12+j*5,l)
    }
    m.box(steel,l*3.753,5.675,39,.283,.134,12)
    for(const z of [35,43,49])m.cyl(steel,l*3.256,5.932,z,.354,.736,8)
  }
  u.shell(slate,0,-6,[[5.55,12.34,39,1.562],[8.13,10.78,35,1.301],[10.98,9.999,32,1.201]])
  u.box(p.a,0,8.91,-5.556,10.773,1.368,34.317,1.379)
  u.shell(p.w,0,1,[[9.733,10.217,17.51,1.291],[13.764,9.641,11.265,1.341]])
  bridge(u,p,0,14.4,0,11.54,7.52)
  commandMast(root,u,p,0,15.494,-1.264,30.4)
  u.shell(p.a,0,-14.672,[[10.958,6.472,9.109,.86],[16.646,4.558,7.403,.627,0,-1.507]])
  vents(u,0,16.676,-16.179,4.164,6.672,11)
  u.box(p.w,0,8.112,-28.759,11.324,5.033,10.419,.997,.86)
  u.box(black,0,7.826,-33.98,8.198,4.135,.13)
  for(let j=0;j<9;j++)u.box(steel,0,6.073+.441*j,-34.065,8.091,.41,.097)
  m.lathe(white,0,-46.5,[[5.635,5.772],[5.635,5.602]],32,false)
  for(const l of sides)m.box(white,l*1.969,5.658,-46.5,.592,.054,5.442)
  m.box(white,0,5.658,-46.5,4.498,.052,.594)
  number(m,'47',0,5.646,-56,2.668,-half)
  artillery(root,p,'destroyer')
}

function patrol(root,p) {
  const m=part(root),u=part(root,'island')
  displacement(m,p,[[-9.6,1.582],[-8.8,2.147],[-3,2.4],[3,2.261],[7.5,1.219],[9.6,.094]],1.198,1.153)
  u.box(p.a,0,2.073,-.733,3.384,1.78,5.647,.378,.177)
  bridge(u,p,0,3.44,0,3.324,3.596)
  mast(u,p,0,4.435,-1.031,1.106)
  for(const l of sides) {
    propeller(root,l*.894,-.63,-8.746,.744)
    rail(m,l*1.894,1.184,-6.828,2.5,.662)
    lifeRing(m,l*1.768,2.512,-2.421,.283)
    m.box(steel,l*1.029,1.521,-5.983,1.165,.662,3.064,.165,.062)
    m.box(p.a,l*1.029,1.877,-5.983,1.181,.107,2.393,.079)
    number(m,'11',l*2.404,.799,-2.5,.391,0,l*half)
  }
  artillery(root,p,'boat')
}

function landing(root,p) {
  const m=part(root),u=part(root,'island')
  displacement(m,p,[[-52.8,7.51],[-49,8.81],[32,9.2],[46,8.323],[52.23,5.733]],3.15,3.79)
  for(const l of sides){
    propeller(root,l*4.461,-1.832,-49.246,2.452)
    const x=l*6.329
    m.box(slate,x,4.322,-1.706,4.243,2.391,93.509,.615,.136)
    m.box(p.w,x,5.583,-1.714,4.36,.231,93.482,.506)
    m.box(p.a,x,5.694,-2.324,1.053,.051,87.433,.43)
    u.box(slate,x,7.132,1.1,3.214,3.081,8.696,.479,.216)
    for(const z of [-36,-26,-16,13,21]){
      m.box(steel,x,6.432,z,2.794,1.528,7.518,.157,.074)
      for(const a of sides)m.box(p.a,x,7.23,z+a*2.751,2.81,.128,.211)
      m.box(ochre,l*3.824,3.181,z,.163,.036,7.494)
    }
    lifeRing(m,l*8.538,4.457,6.273,.295)
    if(p.detail)rail(m,l*8.261,5.701,-40,29,.855)
    ports(m,p,l*8.482,4.739,-4.937,19,1.279)
    lifeboat(m,l*6.39,5.718,-43,l)
  }
  u.box(steel,0,8.826,0,15.304,1.357,6.907,.683,.209)
  bridge(u,p,0,10.4,0,13.865,6.202)
  commandMast(root,u,p,0,11.507,-.614,19.2)
  m.cyl(dark,5.7,5.882,31,1.376,.511,10)
  artillery(root,p,'landing')
  for(let j=0;j<35;j++)m.box(white,0,3.175,-49.75+j*2.91,.17,.022,1.289)
  // Three telescoping tread plates stow against the bow. Nested rails
  // clear the cargo lane while their slide shoes remain on the previous lip.
  for(const [i,name] of ['bowRamp','rampMid','rampTip'].entries()){
    const ramp=part(root,name,0,3.15,52.2)
    const w=7.56-i*.27
    ramp.box(i===1?0x556674:slate,0,1.55,0,w,3.1,.135,.055)
    for(const l of sides){
      ramp.box(black,l*(w/2-.13),1.55,-.089,.23,3.04,.13)
      ramp.box(ochre,l*(w/2-.13),1.55,-.161,.11,2.95,.026)
      ramp.box(steel,l*(w/2-.15),1.55,.083,.24,3.1,.109)
    }
    for(let j=0;j<11;j++){
      ramp.box(steel,0,.076+j*.269,-.092,w-.62,.079,.043)
      for(const a of sides)ramp.box(black,a*1.12,.077+j*.269,-.117,.71,.065,.018)
    }
    if(i===2){
      for(let j=-9;j<=9;j++)ramp.box(j%2?ochre:black,j*.36,2.961,-.099,.355,.262,.061)
      number(ramp,'07',0,1.579,.096,1.12)
    }
  }
  const halt=part(root,'redSignal'),go=part(root,'greenSignal')
  for(const a of sides){
    const x=a*3.96
    m.box(black,x,3.304,51.9,.358,.347,.553,.043)
    m.rod(steel,[x-.22,3.264,52.13],[x+.22,3.264,52.13],.227,10)
    m.cyl(slate,x,4.094,51.67,.075,1.81,8)
    m.box(dark,x,5.068,51.67,.314,.628,.261,.048)
    for(const k of [-1,1]){
      m.box(black,x,5.068+k*.134,51.519,.224,.208,.044)
      ;(k===1?halt:go).box(k===1?red:green,x,5.068+k*.134,51.481,.18,.167,.042,.02)
    }
    for(let j=0;j<18;j++){
      const z=49.38-j*2.4
      m.box(j%2?black:ochre,a*3.733,3.176,z,.21,.035,2.397)
      m.box(black,a*2.026,3.181,z,.075,.031,2.347)
      for(const k of sides)m.box(steel,a*3.44,3.185,z+k*.174,.111,.041,.114)
    }
    for(const z of [44.25,40.2,31.67,27.62]){
      m.rod(steel,[a*4.172,4.752,z],[a*3.88,4.752,z],.055)
      m.box(black,a*4.181,4.055,z,.206,1.32,.235)
      m.box(amber,a*4.018,4.874,z,.158,.135,.22,.041)
    }
    m.rod(ochre,[a*3.92,4.752,27.61],[a*3.92,4.752,44.25],.041,6)
    for(let j=0;j<5;j++){
      const z=45+j*1.42
      m.box(j%2?white:p.a,a*5.017,3.245,z,1.47,.162,1.312,.041)
    }
    rail(m,a*5.668,3.15,44.636,51.48,1.08)
  }
}

function submarine(root,p) {
  const m=part(root)
  const tube=(c,rows)=>m.at(0,-2.181,0,half,0,0,()=>m.lathe(c,0,0,rows,p.detail?28:16))
  tube(0x273849,[[-41.522,.818],[-35.731,2.891],[-26.114,4.346],[-15,4.4],[26.176,4.374],[37.386,3.863],[41.829,2.452],[44,.297]])
  tube(p.a,[[27.074,4.362],[28.184,4.316]])
  tube(steel,[[28.479,4.297],[28.769,4.288]])
  tube(p.b,[[-34.489,3.112],[-33.32,3.292]])
  m.shell(dark,0,1.83,[[1.457,4.963,64,1.151],[2.397,3.639,60,1.289]])
  m.shell(p.a,0,-.691,[[2.352,3.414,12.667,1.384],[6.313,2.926,10.629,1.361,0,.438]])
  m.box(steel,0,6.467,-.312,2.905,.398,10.532,1.361,.073)
  m.box(black,0,6.812,-.29,2.817,.489,10.281,1.309)
  m.box(p.lamp,0,6.743,4.866,1.432,.086,.113)
  m.cyl(dark,0,8.191,0,.181,2.635,10)
  m.cyl(steel,0,9.298,0,.225,.459,10)
  m.box(glass,0,9.331,.205,.395,.214,.116)
  m.cyl(red,0,9.55,0,.126,.1,8)
  mast(m,p,-.448,7.052,-2.576,2.285)
  for(const l of sides){
    number(m,'09',l*1.596,4.36,.3,1.548,0,l*half)
    for(let j=0;j<9;j++)m.cyl(steel,l*.862,2.414,7.164+2.31*j,.727,.14,10)
    m.box(slate,l*2.724,5.181,.816,3.339,.294,2.393,.436)
    m.at(0,-2.181,-36.519,0,0,l*.785,()=>{
      m.box(dark,0,0,0,.379,11.713,6.243,.083,.127)
      for(const s of sides)m.box(p.a,0,5.165*s,0,.418,.637,5.933,.056)
    })
    for(let j=0;j<3;j++)m.rod(black,[l*1.484,-2.891+.831*j,42.181],[l*1.484,-2.891+.831*j,43.269],.323,9)
    m.cyl(steel,0,2.426,-16.417+l*5.394,.767,.138,12)
  }
  propeller(root,0,-2.181,-42.926,4.439)
}

function carrier(root,p) {
  const m=part(root), u=part(root,'island'), lane=DECK_LANE
  const form=[[-126,12.9],[-112,16.89],[-73,17.88],[48,18.16],[71,16.72],[98,10.66],[129,.25]]
  displacement(m,p,form,10.21,9.697)
  const deckForm=[[-132,21.126],[-127,25.292],[-91,27.422],[-74,31.2],[49,31.2],[73,28.547],[104,23.718],[132,21.907]]
  hull(m,slate,deckForm,[[7.896,.617,.947],[12.812,.963,.993],[15.069,1,1]])
  hull(m,p.w,deckForm,[[14.939,1,1],[15.74,1,1]])
  hull(m,0x485961,deckForm,[[15.737,1,1],[16,.994,.999]])
  for(const l of sides) {
    propeller(root,l*8.48,-5.137,-120.868,5.481)
    number(m,'82',l*17.847,5.45,-25,3.678,0,l*half)
    for(const z of [-61,-39,-17,5,27,45]){
      m.box(steel,l*25.039,9.749,z,9.439,5.144,17.861,1.212,.625)
      m.box(black,l*29.745,10.214,z,.104,3.979,14.835,.047)
      m.box(p.a,l*30.082,13.922,z,.886,1.277,17.823,.208)
      m.box(alloy,l*29.573,8.188,z,2.796,.375,15.718,.342)
      ports(m,p,l*30.552,13.939,z,8,1.728)
      lifeboat(m,l*29.911,8.435,z-1.162,l)
      if(p.detail){
        lifeRing(m,l*30.99,9.116,z+3.651,.31)
        rail(m,l*30.831,8.394,z-7.52,z+7.52,.85)
        portal(m,l*29.885,8.458,z+5.498,l)
        for(let j=0;j<3;j++)m.box(steel,l*30.014,11.991,z-4.116+j*4.073,1.213,.199,.173)
      }
    }
    for(const z of [-102,92]){
      m.box(steel,l*22.172,11.343,z,6.331,3.177,9.326,.893,.609)
      m.box(p.a,l*24.902,12.162,z,1.109,.661,6.89,.2)
    }
  }
  m.box(black,0,10.906,-127.936,21.731,4.238,2.117,.471)
  m.box(amber,0,13.12,-129.102,17.229,.174,.286)
  // Landing lane, continuous guidance lights and recessed catapult.
  m.box(0x344451,lane,16.009,0,22.16,.018,254.464,.321)
  for(const l of sides){
    const x=lane+l*10.735
    m.box(white,x,16.027,0,.218,.015,252.481)
    m.box(ochre,x+.365*l,16.027,0,.12,.017,252.814)
    for(let j=0;j<31;j++){
      const z=-123.55+8.22*j
      m.box(alloy,x-.431*l,16.026,z,.144,.015,4.261)
      m.box(j<2?amber:p.lamp,x-.07*l,16.038,z,.276,.027,.754)
    }
    for(let j=0;j<7;j++)for(const s of sides)m.box(white,lane+l*(1.367+j*1.218),16.034,s*119.734,.571,.019,7.333)
    m.box(steel,lane+l*.268,16.032,-22.05,.163,.023,92.284)
    m.box(ochre,lane+l*.584,16.033,-22.05,.096,.027,92.218)
    for(let j=0;j<9;j++)m.at(lane+l*3.365,16.034,-63+j*10.025,0,l*.643,0,()=>{
      m.box(j===8?white:ochre,0,0,0,3.765,.023,.249)
    })
    for(let j=0;j<7;j++)m.box(white,lane+l*5.089,16.021,36+j*10.079,.214,.021,5.573)
  }
  m.box(black,lane,16.037,-22.05,.356,.019,92.197)
  for(let j=1;j<4;j++)m.box(black,lane,16.082,-109+4.9*j,22.861,.084,.087)
  for(const l of sides)part(root,l<0?'cableA':'cableB',lane+l*11.4,16.116,-109)
    .rod(black,[0,0,0],[-l*11.4,0,0],.054,7)
  const shoe=part(root,'shuttle',lane,16.104,-68.05)
  shoe.box(ochre,0,0,0,.59,.142,1.059,.065)
  shoe.box(dark,0,.097,0,.457,.091,.756,.08)
  const guard=part(root,'baffle',lane,16.072,-86.976)
  guard.box(steel,0,0,2.7,14.676,.104,5.4,.116)
  for(let i=-6;i<=6;i++){
    guard.box(deck,i*1.118,.082,2.71,1.067,.067,4.735)
    guard.box(i%2?black:ochre,i*1.118,.093,5.123,1.111,.073,.329)
  }
  number(m,'82',10.92,16.038,111.35,9.638,-half,Math.PI)
  number(m,'82',9.18,16.038,-118.36,7.645,-half)
  // Lift bays and flight-line equipment are kept away from all arresting wires.
  const reserve=part(root,'reserveJets')
  for(const z of [-96,-75,-54,-33,22,43,64]){
    const x=z<-88?13.551:17.789
    m.box(slate,x,16.011,z,13.019,.02,18.91,.347)
    for(const l of sides)m.box(ochre,x+l*6.113,16.028,z,.217,.016,18.166)
    if(p.detail||z===-75||z===22||z===64)foldedJet(reserve,p,x,16.036,z)
    if(p.detail)for(const l of sides)for(let i=-3;i<=3;i++)m.box(white,x+l*4.263,16.035,z+i*2.12,.15,.018,.33)
  }
  const crew=part(root,'handlers')
  for(const z of [-82,-67,31,69]){
    const x=5.827
    m.box(rubber,x,16.488,z,1.831,.747,3.194,.203)
    m.box(ochre,x,16.816,z,1.956,.522,3.41,.212,.103)
    m.box(glass,x,17.291,z-.609,1.492,.512,1.352,.149)
    m.box(amber,x-.531,17.642,z-.573,.156,.239,.175)
    for(const l of sides)for(const j of sides)m.rod(rubber,[x+l*.779,16.328,z+j*1.086],[x+l*1.063,16.328,z+j*1.086],.327,9)
    deckCrew(crew,x-1.808,z+.962,ochre,.237)
    deckCrew(crew,x+.113,z+2.569,green,.081)
  }
  hoist(m,p,23.94,16.03,12.196,-1)
  for(const z of [4.616,10.684])launcher(m,p,27.632,16.154,z,7)
  m.cyl(steel,22,16.654,90,1.808,1.337,14)
  artillery(root,p,'carrier')

  u.shell(slate,17.6,-9.14,[[15.912,15.497,27.227,1.448],[20.478,14.94,26.383,1.541],[29.337,12.76,21.511,1.218,0,-.889]])
  for(let i=0;i<5;i++){
    const y=17.59+2.498*i, x=17.6, z=-9.378-.214*i
    const w=15.83-.519*i,d=27.119-i*1.059
    u.box(i===1||i===4?p.a:p.w,x,y,z,w,.747,d,1.428,.076)
    for(const l of sides){
      ports(u,p,x+l*.502*w,y-.097,z,14,1.352)
      if(p.detail){
        rail(u,x+l*(.5*w+.106),y+.296,z-.409*d,z+.409*d,.912)
        portal(u,x+l*.481*w,y+.374,z+7.856,l)
      }
    }
  }
  u.box(p.w,17.6,30.563,-10.715,13.267,4.681,20.462,1.283,.479)
  u.box(glass,17.6,31.247,-10.721,13.57,1.163,20.731,1.173)
  for(const l of sides){
    number(u,'82',17.6+l*6.782,29.587,-13.28,1.991,0,l*half)
    for(let j=0;j<14;j++)u.box(steel,17.6+l*6.817,31.251,-19.216+1.318*j,.133,1.214,.139)
  }
  bridge(u,p,17.6,34.4,-11.2,16.786,18.576)
  commandMast(root,u,p,17.6,35.529,-13.114,49.6)
  for(const l of sides){
    u.cyl(steel,17.6+l*5.524,36.497,-6.223,1.676,2.237,14)
    u.cyl(p.a,17.6+l*5.524,37.53,-6.223,1.739,.626,14)
    u.lathe(white,17.6+l*5.524,-6.223,[[37.817,1.567],[38.96,1.526],[39.821,1.15],[40.141,.591],[40.24,.156]],14)
  }
}
