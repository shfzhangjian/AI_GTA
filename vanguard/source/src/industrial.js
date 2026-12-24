// Port and mineral logistics. All dimensions below use 1.25 m world units.
import {lit,part,sides,TAU} from './model-forge.js'

const slate=0x435769,steel=0x8797a7,black=0x142130,night=0x22364a,glass=0x193855
const white=0xeeefff,ochre=0xfcb139,red=0xb34231,amber=lit(0xff8d1c),blue=lit(0x73efff,1.6)

function ore(m,x,y,z,s,j) {
  m.at(x,y,z,.19*Math.sin(j),j*2.59,.43*Math.cos(j),()=>{
    m.lathe(j%3?0x28bcda:0x49dff8,0,0,[[0,.17*s],[.32*s,.361*s],[1.08*s,.288*s],[1.531*s,.021*s]],5)
    m.rod(blue,[0,.247*s,.301*s],[0,1.021*s,.252*s],.039*s,5)
  })
}
function cargo(m,x,y,z,s,detail) {
  for(let j=0;j<(detail?22:11);j++) {
    const a=j*2.411,r=.79*Math.sqrt(j/(detail?22:11))
    ore(m,x+Math.cos(a)*r*s,y,z+Math.sin(a)*r*s*1.914,(.583+.174*Math.sin(7*j))*s,j)
  }
}
function tire(m,l,x,y,z,r) {
  const band=(c,d,w,h)=>m.rod(c,[l*(x+d),y,z],[l*(x+d+w),y,z],h,14)
  band(black,-.387,.499,r)
  band(slate,.084,.064,r*.712)
  band(steel,.119,.077,r*.472)
  band(night,.164,.065,r*.228)
}
function hauler(root,p) {
  const m=part(root),bed=part(root,'tipper',0,1.163,-3.497)
  const load=part(root,'load',0,1.163,-3.497)
  m.box(night,0,.917,0,2.131,.712,7.192,.246,.103)
  m.shell(p.w,0,2.318,[[1.044,2.904,2.354,.191],[1.973,2.729,2.176,.226],[2.217,2.416,1.811,.174,0,-.101]])
  m.box(p.a,0,1.589,2.299,2.941,.332,2.372,.247)
  m.shell(glass,0,2.439,[[2.051,2.371,1.962,.249],[2.908,2.046,1.759,.22,0,-.126]])
  m.box(p.w,0,2.952,2.362,2.339,.171,1.956,.182,.052)
  m.box(steel,0,2.451,3.326,.107,.913,.209,.053)
  m.box(night,0,1.393,3.477,1.563,.644,.082)
  for(let j=0;j<5;j++)m.box(slate,0,1.169+j*.107,3.531,1.459,.049,.083)
  for(const l of sides){
    m.box(amber,l*.778,3.096,2.831,.267,.207,.186,.082)
    m.box(blue,l*1.081,1.377,3.503,.37,.194,.092)
    m.box(red,l*.91,.912,-3.589,.238,.152,.022)
    for(const z of [-2.797,-1.264,.267,2.513])tire(m,l,1.283,.668,z,.659)
    m.box(steel,l*1.229,1.169,.957,.431,.097,.887)
    m.box(slate,l*1.333,2.385,2.401,.21,.287,.896,.043)
    m.rod(steel,[l*.794,1.057,-.471],[l*.794,1.943,.861],.108,8)
  }
  bed.box(slate,0,.2,2.311,2.942,.381,4.734,.149,.102)
  for(const l of sides){
    bed.shell(p.a,1.385*l,2.324,[[.249,.155,4.662,.069],[1.417,.21,4.913,.081,0,.118]])
    bed.box(ochre,1.397*l,1.462,2.345,.194,.128,4.848,.037)
    for(let i=0;i<6;i++)bed.box(p.w,l*1.463,.841,.217+i*.834,.112,1.244,.095)
  }
  bed.box(p.w,0,.792,.042,2.746,1.226,.15)
  bed.box(slate,0,.991,4.694,2.781,1.482,.151)
  cargo(load,0,.364,2.34,1.367,p.detail)
}
function mine(root,p) {
  const m=part(root),head=part(root,'drill',-2.833,1.662,-.207)
  m.box(night,0,.261,0,14.4,.522,14.4,1.081,.166)
  m.box(steel,0,.589,0,13.942,.174,13.915,.991)
  m.cyl(black,-2.833,.756,-.207,3.422,.291,14)
  m.lathe(ochre,-2.833,-.207,[[.918,3.026],[.918,2.757]],14,false)
  m.cyl(slate,3.672,3.092,-2.954,2.528,4.995,14)
  for(const y of [1.223,4.793])m.cyl(p.a,3.672,y,-2.954,2.576,.397,14)
  m.cyl(p.w,3.672,5.77,-2.954,2.517,.506,14,1.785)
  m.cyl(night,3.672,6.114,-2.954,1.482,.223,14)
  m.box(black,3.611,1.749,2.914,4.886,2.144,5.937,.262,.151)
  m.box(p.a,3.611,2.82,2.914,5.072,.452,6.067,.227)
  const storage=part(root,'stock',3.613,3.048,2.933)
  cargo(storage,0,0,0,1.866,p.detail)
  for(const l of sides){
    for(const s of sides){
      const base=[-2.833+l*2.774,.668,-.207+s*2.551]
      m.rod(p.w,base,[-2.833+l*.87,9.633,-.207+s*.86],.241,8)
      m.box(ochre,...base,.927,.691,.916,.122)
    }
    for(let j=0;j<5;j++){
      const y=1.548+j*1.537,q=1-j*.117
      m.rod(p.a,[-2.833-2.579*q,y,-.207+l*2.411*q],[-2.833+2.579*q,y,-.207+l*2.411*q],.124,7)
      m.rod(steel,[-2.833-2.579*q,y,-.207+l*2.411*q],[-2.833+2.579*(q-.117),y+1.537,-.207+l*2.411*(q-.117)],.08,6)
    }
  }
  m.box(steel,-2.833,9.343,-.207,2.962,.672,2.871,.223)
  m.box(p.a,-2.833,9.857,-.207,2.364,.489,2.294,.167)
  m.cyl(amber,-2.833,10.26,-.207,.211,.28,9)
  head.cyl(steel,0,3.463,0,.421,7.971,10)
  head.cyl(p.a,0,2.359,0,.924,1.897,9)
  for(let j=0;j<4;j++)head.at(0,.228,0,0,j*Math.PI/2,0,()=>{
    head.rod(ochre,[0,1.702,.721],[1.348,-.479,.943],.28,7)
    head.cyl(blue,.957,.068,.875,.317,.576,6,.122)
  })
  for(let i=0;i<13;i++)ore(m,-3.06+Math.sin(i*2.491)*2.474,.704,4.778+Math.cos(i*2.491),.9+.531*Math.sin(i),i)
}
function container(m,x,y,z,color,detail) {
  m.box(color,x,y+.987,z,4.878,1.974,1.952,.106,.039)
  for(const l of sides) {
    m.box(slate,x,y+.957,z+.979*l,4.792,.113,.066)
    if(detail)for(let i=-6;i<=6;i++)m.box(color,x+i*.356,y+.986,z+l*.99,.076,1.826,.061)
  }
  m.box(steel,x+1.537,y+1.477,z+.997,.872,.413,.047)
}
function dock(root,p) {
  const m=part(root),detailed=p.detail
  m.box(steel,0,1.234,0,152,2.468,44.8,.982,.221)
  m.box(slate,0,2.508,0,151.458,.19,44.133,.596)
  for(let j=-14;j<=14;j++){
    const x=5.169*j
    m.cyl(night,x,-.994,21.483,.882,5.744,9)
    m.box(ochre,x,2.623,21.524,2.136,.056,.496)
    m.cyl(black,x,2.847,20.468,.324,.581,8)
    if(detailed)m.cyl(steel,x,3.134,20.468,.402,.103,8)
  }
  for(const l of sides){
    m.box(white,l*49,2.639,4.687,49.12,.048,.185)
    const x=47.806*l
    m.box(night,x,6.246,-11.936,41.883,7.371,17.946,.534,.292)
    m.shell(p.w,x,-11.936,[[8.591,42.516,18.358,.393],[10.393,41.872,16.527,.488],[12.117,41.661,5.349,.612]])
    for(let j=-3;j<=3;j++){
      const xx=x+j*5.831
      m.box(p.a,xx,5.673,-2.718,5.352,6.179,.991,.247)
      m.box(black,xx,5.234,-2.141,4.58,5.268,.235)
      for(let k=0;k<11;k++)m.box(steel,xx,2.851+.442*k,-1.971,4.33,.413,.119)
      m.box(p.lamp,xx,8.236,-2.209,2.328,.132,.134)
      m.box(p.a,xx,12.122,-11.936,4.272,.107,4.957)
      if(detailed)for(let k=-2;k<=2;k++)m.box(glass,xx+k*.816,6.316,-1.891,.661,.488,.089)
    }
    for(let j=-3;j<=3;j++)for(let k=0;k<(j%3?2:3);k++)
      container(m,x+j*5.34,2.603+k*1.994,11.479,[p.a,red,ochre,steel][(j+k+4)%4],detailed&&k===0)
    for(let j=0;j<5;j++)container(m,l*19.67,2.603,-18.61+j*2.199,ochre,detailed)
    for(const z of [-13.124,11.616]){
      m.rod(p.a,[l*10.756,2.612,z],[l*5.686,22.671,z],.762,8)
      m.rod(steel,[l*5.686,22.671,z],[l*10.756,2.612,-z*.871],.443,8)
      m.box(night,l*10.756,3.534,z,3.414,1.889,5.203,.252)
      m.box(ochre,l*10.756,4.496,z,2.921,.296,4.774)
    }
    m.box(p.a,l*4.351,22.61,-.473,1.437,1.748,42.638,.287)
    m.rod(slate,[l*4.427,22.681,-.614],[l*4.427,29.891,-7.892],.412,8)
    m.cyl(amber,l*4.427,30.115,-7.892,.286,.571,9)
    for(const z of [-21.462,20.682])m.rod(steel,[l*4.42,29.861,-7.891],[l*4.399,22.681,z],.112)
    if(detailed)for(let j=0;j<21;j++)m.box(ochre,l*4.151,23.521,-20.14+j*1.965,1.415,.11,.597)
    for(let j=0;j<5;j++){
      const x=l*(9.814+j*2.073),z=16.162+j%2
      m.box(ochre,x,3.453,z,.469,.473,.273,.096)
      m.cyl(steel,x,3.804,z,.147,.297,8)
      m.cyl(ochre,x,3.974,z,.181,.139,8)
      for(const k of sides) {
        m.rod(black,[x+k*.132,3.241,z],[x+k*.15,2.682,z],.089)
        m.rod(steel,[x+k*.174,3.574,z],[x+k*.291,3.226,z+.273],.076)
        m.box(black,x+k*.149,2.687,z+.032,.147,.147,.253)
      }
    }
  }
  m.box(steel,0,21.498,-7.791,13.286,2.061,8.472,.497)
  m.box(glass,0,20.419,-5.578,5.617,1.186,4.971,.427)
  const cart=part(root,'trolley')
  cart.box(ochre,0,21.729,0,9.988,.789,3.107,.281)
  const cables=part(root,'cables',0,21.43,0)
  for(const l of sides)for(const k of sides)cables.cyl(night,l*1.973,-.5,k*.779,.049,1,5)
  const hook=part(root,'container')
  hook.box(ochre,0,.169,0,4.79,.322,2.131,.089)
  container(hook,0,-1.971,0,red,detailed)
}
function drone(root,p) {
  const m=part(root)
  m.box(p.w,0,.283,0,.396,.19,.467,.086,.037)
  m.box(p.a,0,.384,0,.233,.074,.393,.058)
  m.box(black,0,.153,.144,.138,.148,.151,.026)
  m.rod(blue,[0,.145,.218],[0,.145,.237],.054,8)
  for(const l of sides){
    m.rod(black,[l*.111,.217,.041],[l*.217,.024,.054],.024)
    m.rod(slate,[l*.217,.023,.162],[l*.217,.023,-.148],.022)
    for(const k of sides) {
      const x=l*.381,z=k*.381
      m.rod(slate,[0,.272,0],[x,.32,z],.031)
      m.cyl(p.a,x,.358,z,.062,.157,9)
      m.cyl(k>0?blue:amber,x,.286,z,.046,.044,8)
      const blade=part(root,'fan'+l+':'+k,x,.451,z)
      blade.box(black,0,0,0,.517,.021,.055,.017)
      blade.box(steel,0,0,0,.055,.019,.517,.017)
      blade.cyl(p.w,0,.012,0,.041,.034,8)
    }
  }
}
function usv(root,p) {
  const m=part(root)
  for(const l of sides) {
    m.shell(slate,l*.947,-.312,[[-.574,.374,8.397,.162],[.294,.91,8.976,.346],[.729,.797,8.846,.327]])
    m.box(p.a,l*.946,.727,0,.821,.172,8.216,.292)
    m.box(blue,l*.949,.49,-4.793,.514,.102,.054)
  }
  m.shell(p.w,0,.53,[[.464,1.916,8.511,.618],[1.063,1.698,6.784,.533,0,-.792]])
  m.box(p.a,0,1.387,-1.63,1.377,.937,2.49,.201,.085)
  m.box(black,0,1.754,-1.522,1.422,.271,2.217,.241)
  m.cyl(slate,0,2.504,-1.824,.139,1.324,9)
  m.box(amber,0,3.118,-1.824,.606,.168,.149)
  const aim=part(root,'aim',0,1.116,1.463)
  aim.cyl(night,0,.113,0,.552,.271,9)
  aim.box(steel,0,.444,0,.807,.433,.822,.174)
  aim.rod(black,[0,.484,.289],[0,.484,1.686],.098,9,.061)
}
function jammer(root,p) {
  const m=part(root)
  m.cyl(slate,0,.223,0,3.38,.446,12)
  m.cyl(p.w,0,.911,0,2.77,1.242,12,2.12)
  m.cyl(p.a,0,1.693,0,1.967,.421,12)
  m.cyl(steel,0,2.812,0,.381,1.873,10)
  const antenna=part(root,'scanner',0,3.391,0)
  for(const l of sides) {
    antenna.box(p.a,0,.219,l*.407,4.486,2.172,.593,.163,.126)
    antenna.box(night,0,.227,l*.731,4.161,1.979,.097)
    for(let j=-6;j<=6;j++)antenna.box(j===0?blue:steel,j*.304,.242,l*.821,.204,1.827,.106)
  }
  antenna.cyl(amber,0,1.582,0,.157,.448,8)
}
const factories={drone,usv,jammer,dock,mine,hauler}
export function industrial(root,kind,p) { factories[kind](root,p) }

export function animateIndustry(root,t,e,state) {
  const u=e?.transfer||0
  const tipping=e?.status==='卸货'?Math.sin(u*Math.PI):0
  const lift=3.767+9.64*Math.abs(Math.sin(.423*t))
  const travel=14.519*Math.cos(.423*t)
  for(const n of root.children){
    switch(n.name) {
      case 'trolley':n.position.z=travel;break
      case 'cables':n.position.z=travel;n.scale.y=lift;break
      case 'container':n.position.set(0,21.43-lift,travel);break
      case 'stock':
        n.scale.y=Math.max(.001,(e?.stock??800)/840)
        n.visible=n.scale.y>.004
        break
      case 'drill':
        if(e?.reserve===0||e?.stock>=840)break
        n.rotation.y=t*3.647;n.position.y=1.66+.313*Math.sin(4.983*t);break
      case 'tipper':case 'load':
        n.rotation.x=-tipping*.717
        if(n.name==='load'){
          n.scale.y=Math.max(.001,e?.status==='装矿'?u:(e?.load??210)/210*(1-u))
          n.visible=n.scale.y>.003
        }
        break
      case 'scanner':n.rotation.y=1.655*t;break
      case 'aim':n.rotation.y=(e?.aim||0)-(e?.yaw||0);break
      default:if(n.name.startsWith('fan'))n.rotation.y=t*51*Number(n.name.slice(3).split(':')[0])
    }
  }
}
