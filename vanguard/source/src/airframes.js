// Aircraft are built from transverse stations. The same airfoils, intakes
// and ordnance are used in the tactical view and the close flight view.
import { part, lit, sides, TAU, componentFrame } from './model-forge.js'

const black=0x101722,dark=0x223044,steel=0x52657a,edge=0x8b9cae
const ivory=0xeef4fb,gold=0xffb943,orange=0xf28427,rubber=0x1b2029
const red=lit(0xff2916,2.9),green=lit(0x36ffac,2.1)
const half=Math.PI*.5

function panel(m,col,pts) {
  // Winding in the x,z plane for an upward facing paint mask.
  const sum=pts.reduce((n,[x,,z],i)=>{const next=pts[(i+1)%pts.length];return n+x*next[2]-z*next[0]},0)
  m.face(col,sum<0?pts:pts.reverse())
}
function stamp(m,x,y,z,size,race) {
  m.at(x,y,z,-half,0,0,()=>{
    const mask=pts=>m.decal(ivory,pts.map(([x,y])=>[x*size,y*size]))
    if(race===2) {
      mask([[0,.429],[-.104,.062],[0,-.287],[.104,.062]])
      for(const l of sides)mask([[.398*l,.249],[.149*l,.033],[.122*l,-.209]])
      return
    }
    if(race===1) {
      mask([[-.098,.324],[.098,.324],[.098,-.17],[0,-.27],[-.098,-.17]])
      for(const l of sides)mask([[.399*l,.234],[.173*l,.234],[.173*l,-.128],[.399*l,.021]])
      return
    }
    for (const s of sides) {
      mask([[.02*s,.138],[.48*s,.32],[.24*s,.018],[.052*s,-.077]])
      mask([[.197*s,-.094],[.069*s,-.277],[.049*s,-.16]])
    }
    mask([[0,-.33],[.074,-.13],[0,.22],[-.074,-.13]])
  })
}
function cylinder(m,c,x,y,z0,z1,r,r1=r,n=10) {
  m.rod(c,[x,y,z0],[x,y,z1],r,n,r1)
}
function stations(m,col,rings,segments=10) {
  m.loft(col,rings.map(([z,y,a,b,x=0])=>Array.from({length:segments},(_,i)=>{
    const u=(i+.5)*TAU/segments
    return [x+a*Math.cos(u),y-b*Math.sin(u),z]
  })))
}
// [span, height, leading edge, trailing edge, thickness]. A flat crown
// carries painted insignia with a narrow taper on the leading edge.
function foil(m,c,l,sections) {
  m.loft(c,sections.map(([x,y,f,b,t])=>{
    const ring=[[x*l,y-t*.55,f],[x*l,y,f-.08*(f-b)],[x*l,y,b+.075*(f-b)],[x*l,y-t*.48,b],[x*l,y-t,b+.083*(f-b)],[x*l,y-t,f-.136*(f-b)]]
    return l<0?ring.reverse():ring
  }))
}
function fin(m,p,l,x,y,z,s=1) {
  const sweep=p.race===2?.58:p.race===1?.23:.41
  m.at(x*l,y,z,0,0,-sweep*l,()=>{
    m.shell(steel,0,0,[[0,.177*s,1.16*s,.038],[.166*s,.155*s,1.054*s,.031,0,-.056*s]])
    m.shell(p.a,0,0,[[.147*s,.14*s,1.069*s,.031,0,-.051*s],[.736*s,.077*s,.487*s,.016,0,-.485*s]])
    m.shell(p.w,0,0,[[.638*s,.099*s,.58*s,.019,0,-.417*s],[.725*s,.086*s,.503*s,.014,0,-.477*s]])
    m.shell(p.b,0,0,[[.726*s,.086*s,.517*s,.012,0,-.478*s],[.79*s,.066*s,.454*s,.01,0,-.524*s]])
    m.box(l<0?green:red,0,.788*s,-.651*s,.074*s,.037*s,.117*s)
    if(p.detail){
      for(const j of sides)m.at(j*.067*s,.347*s,-.227*s,0,half*j,0,()=>{
        m.decal(ivory,[[-.099,.048],[-.043,.085],[.141,.036],[.067,-.078]].map(([a,b])=>[a*s,b*s]))
      })
    }
  })
}
function nozzle(m,p,x,y,z,r) {
  cylinder(m,steel,x,y,z+r*1.11,z+.17*r,r*1.16,r*1.084,12)
  cylinder(m,dark,x,y,z+.27*r,z-.392*r,r*1.111,r*.974,12)
  cylinder(m,black,x,y,z-.381*r,z-.407*r,r*.862,r*.862,12)
  cylinder(m,p.lamp,x,y,z-.407*r,z-.42*r,r*.677,r*.677,12)
  cylinder(m,p.race===1?lit(0xff6721,3.5):lit(0xc3f7ff,3.5),x,y,z-.42*r,z-.442*r,r*.385,r*.385,12)
  if(p.detail)for(let i=0;i<12;i++)m.at(x,y,z,0,0,(i+.5)*TAU/12,()=>{
    m.at(0,r*1.056,-.047*r,-.222,0,0,()=>m.box(i%2?edge:steel,0,0,0,r*.393,r*.084,r*.647))
  })
}
function engine(m,p,x,y,z,r,length) {
  const n=p.detail?14:8
  cylinder(m,dark,x,y,z,z+length,r*1.1,r*.94,n)
  cylinder(m,p.w,x,y,z+.64*r,z+length-.146,r*1.18,r*1.13,n)
  cylinder(m,p.a,x,y,z+length-.242,z+length-.046,r*1.149,r*1.061,n)
  cylinder(m,steel,x,y,z+length-.053,z+length+.014,r*1.054,r*1.051,n)
  cylinder(m,black,x,y,z+length+.013,z+length+.026,r*.873,r*.873,n)
  if(p.detail)for(let i=0;i<8;i++)m.at(x,y,z+length+.028,0,0,i*TAU/8,()=>{
    m.box(steel,0,r*.46,0,r*.069,r*.727,r*.041)
  })
  cylinder(m,edge,x,y,z+length+.021,z+length+.13,r*.314,r*.048,n)
  nozzle(m,p,x,y,z,r)
}
function canopy(m,p,x,z,y,w,h,d) {
  const rows=[[0,.073,.171,.136],[.186,.14,.483,.374],[.44,.261,.52,.284],[.84,.135,.375,.213],[1,.018,.171,.057]]
  const panes=rows.map(([offset,mid,r,top])=>[z+offset*d,y+mid*h,r*w,top*h,x])
  stations(m,p.race===2?0x354385:0x133a5c,panes,10)
  for(let i=1;i<panes.length;i++){
    const [z0,y0,a0,b0]=panes[i-1],[z1,y1,a1,b1]=panes[i]
    const line=(xRatio,yRatio,dy=0)=>[[x+xRatio*a0,y0+yRatio*b0+dy,z0],[x+xRatio*a1,y1+yRatio*b1+dy,z1]]
    for (const l of sides){
      m.rod(steel,...line(l*.95,.32),.023*w,5)
      m.rod(i===1?p.a:0x437698,...line(l*.59,.81,.003),.015*w,5)
    }
    if(p.detail||i===3)m.rod(0x85d0ed,...line(-.25,.937,.007),.011*w,5)
  }
  for(const i of [1,3]) {
    const [zz,yy,a,b]=panes[i]
    stations(m,steel,[[zz-.021,yy,a*1.048,b*1.061,x],[zz+.013,yy,a*1.052,b*1.071,x]],10)
  }
}
function store(m,p,x,y,z,s=1,bomb=false) {
  const r=(bomb?.149:.073)*s
  cylinder(m,bomb?dark:ivory,x,y,z-.462*s,z+.399*s,r,r,7)
  cylinder(m,p.a,x,y,z-.349*s,z-.237*s,r*1.052,r*1.052,7)
  cylinder(m,gold,x,y,z+.247*s,z+.309*s,r*1.077,r*1.077,7)
  cylinder(m,bomb?steel:dark,x,y,z+.398*s,z+.605*s,r,r*.115,7)
  if(p.detail||bomb) {
    for(let j=0;j<4;j++)m.at(x,y,z-.37*s,0,0,(j+.5)*half,()=>{
      m.shell(steel,0,0,[[r*.684,.019*s,.247*s],[r+.094*s,.013*s,.138*s,0,0,-.067*s]])
    })
    cylinder(m,black,x,y,z-.461*s,z-.484*s,r*.752,r*.758,7)
  }
}
function sweptWing(m,p,l,bomber) {
  const heavy=p.race===1,psi=p.race===2
  const t=bomber?.231:.132, h=bomber?.703:.568, span=bomber?3.5:2.5
  const tip=bomber?-1.458:-.59
  const root=bomber?2.385:1.536
  const trailing=bomber?-2.693:-1.513
  const section=(k)=>{
    const f=root+(tip-root)*k, b=trailing+((tip-(bomber?.827:.64))-trailing)*k
    return [k*span,h,f,b,t*(1.18-.71*k)]
  }
  foil(m,p.w,l,[section(.093),section(.74),section(1)])
  const stripe=(c,start,stop,from=0,to=1,dy=.008)=>{
    const pt=(k,v)=>{
      const [x,y,f,b]=section(k)
      return [l*x,y+dy,f+(b-f)*(.083+.833*v)]
    }
    panel(m,c,[pt(start,from),pt(start,to),pt(stop,to),pt(stop,from)])
  }
  stripe(p.a,.383,.988,0,.224)
  stripe(p.b,.322,.991,.827,.953)
  stripe(p.a,.508,.752,.15,.919,.012)
  stripe(p.h,.783,.826,.15,.881,.012)
  stripe(steel,.779,.984,.703,.749)
  const [x,,f,b]=section(.625)
  stamp(m,x*l,h+.018,(f+b)*.5,bomber?.651:.482,p.race)
  if(p.detail) {
    stripe(steel,.328,.967,.767,.772,.017)
    for(let j=0;j<8;j++)stripe(edge,.451+j*.064,.454+j*.064,.12,.14,.021)
    stripe(gold,.832,.961,.099,.142,.021)
  }
  const z=tip-(bomber?.412:.292)
  m.box(dark,l*(span-.052),h-.038,z,.108,.129,bomber?.819:.678,.023)
  m.box(l<0?green:red,l*span,h,z+.084,.048,.074,.213,.019)
  if(heavy) {
    const xx=l*(span-.306)
    engine(m,p,xx,h-.106,tip-.839,.145,1.253)
    m.box(p.b,xx,h+.057,z,.18,.041,.643,.027)
  } else if(psi) {
    const a=span-.346
    foil(m,p.b,l,[[a,h+.016,z+.023,z-.562,.114],[span+.131,h+.141,z+1.327,z+.979,.066],[span+.15,h+.176,z+1.5,z+1.471,.018]])
    m.rod(p.lamp,[a*l,h+.023,z-.169],[(span+.132)*l,h+.154,z+1.123],.023,5)
  }
}
function jet(root,p,bomber) {
  const m=part(root),s=bomber?1.26:1
  const n=p.detail?14:10
  const body=rows=>rows.map(([z,y,w,h])=>[z*s,y*s,w*s*(bomber?1.29:1),h*s])
  stations(m,p.w,body([[-2.47,.461,.518,.128],[-1.99,.435,.694,.28],[-.318,.461,.837,.307],[.638,.474,.651,.324],[1.439,.458,.386,.283],[2.349,.423,.248,.177],[2.683,.396,.139,.128]]),n)
  stations(m,p.a,body([[-2.42,.528,.277,.115],[-1.751,.619,.347,.162],[-.555,.647,.417,.213],[.585,.653,.319,.187],[1.213,.617,.239,.154]]),n)
  stations(m,dark,body([[2.629,.399,.151,.138],[2.929,.372,.034,.027]]),8)
  const cabinW=bomber?.698:.648
  canopy(m,p,0,.532*s,.616*s,cabinW,(bomber?.691:.882)*s,(bomber?1.152:1.59)*s)
  for(const l of sides){
    sweptWing(m,p,l,bomber)
    const x=bomber?.811:.54
    const y=bomber?.484:.408
    const z=bomber?-3.623:-2.824
    const r=bomber?.359:.257
    engine(m,p,x*l,y,z,r,bomber?4.715:3.773)
    m.box(p.a,x*l,y+r*1.063,z+1.55*s,r*1.02,r*.429,2.08*s,.094,.023)
    if(p.race===2)m.box(p.lamp,x*l,y+r*1.28,z+2.18*s,r*.2,.023,.713*s,.022)
    for(let j=0;j<4;j++)m.box(steel,x*l,y+r*1.275,z+(1.29+j*.126)*s,r*.83,.024,.069*s)
    if (bomber) {
      fin(m,p,l,1.34,.532,-2.163,1.213)
      foil(m,p.w,l,[[.48,.66,1.02,-3.021,.257],[1.614,.637,.312,-3.061,.156],[2.153,.641,-.559,-2.511,.114]])
      foil(m,p.a,l,[[1.34,.608,-2.339,-3.117,.114],[1.595,.602,-2.431,-3.113,.097],[2.194,.576,-2.268,-2.598,.065]])
      m.box(steel,l*1.628,.438,-.634,.39,.274,1.61,.105,.042)
      for(const j of sides)store(m,p,l*(1.634+.162*j),.234,-.452,1.381,true)
      store(m,p,l*2.437,.318,-1.247,1.14)
      m.box(steel,l*2.437,.48,-1.232,.092,.227,.656)
      m.box(dark,l*.713,.454,1.739,.19,.189,.91,.052)
      cylinder(m,steel,l*.732,.462,1.994,2.538,.078)
    } else {
      fin(m,p,l,.64,.553,-1.993,.978)
      foil(m,p.w,l,[[.418,.544,-1.42,-2.591,.129],[1.552,.535,-2.113,-2.698,.078],[1.698,.534,-2.257,-2.573,.063]])
      panel(m,p.a,[[l*.852,.55,-1.788],[l*1.509,.551,-2.177],[l*1.553,.551,-2.576],[l*1.209,.551,-2.578]])
      for(const x of [1.199,1.965]){
        const z=x>1.5?-.626:-.277
        m.box(steel,l*x,.368,z,.095,.236,.577,.021)
        store(m,p,l*x,.238,z,1.199)
      }
      m.box(steel,l*.516,.433,1.113,.214,.197,.819,.052)
      cylinder(m,dark,l*.546,.424,1.511,1.978,.067)
    }
    if(p.detail){
      m.box(steel,l*.235*s,.811*s,-.67*s,.102*s,.035,.615*s,.024)
      for(let j=0;j<6;j++)m.box(black,l*.235*s,.829*s,(-.915+j*.096)*s,.073*s,.014,.052*s)
      m.box(gold,l*.294*s,.723*s,1.168*s,.063,.045,.199)
    }
  }
  m.box(black,0,.86*s,-.513*s,.099,.041,.144,.022)
  part(root,'beacon',0,.888*s,-.513*s).box(red,0,0,0,.081,.041,.135,.024)
  m.shell(steel,0,-1.215*s,[[.711*s,.101,.498*s,.03],[.977*s,.044,.146,.013,0,-.133]])
  if(!bomber) {
    const gear=part(root,'gear')
    for(const l of [-1,0,1]) {
      const x=l*.872,z=l?-.641:1.608
      gear.rod(steel,[x,.157,z],[x*.653,.629,z-.109],.053,8)
      gear.rod(edge,[x,.157,z],[x*.5,.494,z+.319],.029,7)
      gear.rod(rubber,[x-.078,.146,z],[x+.078,.146,z],.143,10)
      gear.rod(steel,[x-.085,.146,z],[x+.085,.146,z],.073,8)
    }
    const hook=part(root,'tailhook',0,.204,-1.714)
    hook.rod(steel,[0,0,0],[0,0,-1.556],.043,7)
    hook.rod(black,[-.139,0,-1.526],[.139,0,-1.526],.053,8)
    for(const l of sides)hook.rod(gold,[l*.094,0,-1.527],[l*.094,-.031,-1.407],.046,6)
  }
}

function helicopter(root,p) {
  const m=part(root)
  const n=p.detail?14:8
  // Rising tail boom, stepped tandem canopy and stub wings.
  stations(m,p.w,[[-2.485,1.057,.077,.088],[-1.792,.938,.138,.146],[-.525,.795,.246,.232],[.04,.761,.524,.391],[.692,.794,.532,.486],[1.464,.732,.414,.382],[2.041,.73,.299,.233],[2.293,.698,.204,.168]],n)
  stations(m,p.a,[[-2.458,1.061,.081,.092],[-2.016,1,.137,.147],[-1.805,.941,.147,.152]],n)
  stations(m,dark,[[-.21,.516,.287,.17],[.719,.49,.476,.209],[1.717,.508,.307,.148],[2.065,.589,.201,.093]],n)
  stations(m,p.a,[[1.846,.692,.383,.196],[2.278,.688,.237,.193],[2.389,.686,.116,.127]],n)
  canopy(m,p,0,.663,.917,.912,.791,1.421)
  m.box(p.a,0,1.212,.404,.622,.216,.691,.111,.047)
  m.cyl(steel,0,1.327,.294,.31,.164,10)
  m.cyl(black,0,1.463,.294,.129,.22,8)
  m.cyl(edge,0,1.512,.294,.227,.091,10)
  for(const l of sides){
    engine(m,p,.344*l,1.006,-.538,.208,1.176)
    m.box(p.a,l*.349,1.204,-.011,.219,.112,.646,.046,.017)
    for(let j=-2;j<=2;j++) m.box(dark,l*.35,1.267,-.016+j*.101,.169,.051,.064)
    foil(m,p.a,l,[[.376,.786,.906,-.214,.166],[1.126,.698,.582,-.062,.119]])
    m.box(p.w,l*.966,.679,.237,.186,.144,.697,.033)
    m.box(l<0?green:red,l*1.134,.667,.266,.057,.076,.369,.015)
    cylinder(m,steel,l*.741,.466,-.123,.588,.176,.177,9)
    cylinder(m,p.w,l*.741,.466,-.076,.107,.184,.184,9)
    cylinder(m,dark,l*.741,.466,.586,.611,.161,.161,9)
    for(let j=0;j<6;j++){
      const a=j*TAU/6
      cylinder(m,black,l*.741+.097*Math.cos(a),.466+.097*Math.sin(a),.608,.621,.041,.041,6)
    }
    m.box(steel,l*1.016,.519,.292,.103,.239,.423)
    for(const dy of [.315,.479])store(m,p,1.016*l,dy,.498,.824)
    m.rod(dark,[.299*l,.57,.708],[.541*l,.12,.726],.047,7)
    m.rod(edge,[.416*l,.344,.717],[.508*l,.19,.726],.056,7)
    m.rod(rubber,[.484*l,.131,.721],[.609*l,.131,.721],.133,9)
    m.rod(steel,[.605*l,.131,.721],[.618*l,.131,.721],.066,9)
    foil(m,p.w,l,[[.068,1.049,-1.847,-2.314,.082],[.653,1.069,-2.127,-2.464,.047]])
    m.box(p.a,l*.603,1.067,-2.302,.094,.067,.311,.019)
    if(p.detail){
      m.rod(steel,[l*.313,.636,1.716],[l*.446,.72,1.165],.025)
      for(let j=0;j<4;j++)m.box(edge,l*.497,.852,.447+j*.093,.043,.069,.049)
    }
  }
  m.shell(p.a,0,-2.355,[[.831,.128,.38,.032],[1.204,.139,.44,.023],[1.678,.092,.227,.016,0,-.144]])
  part(root,'beacon',0,1.685,-2.527).box(red,0,0,0,.083,.048,.103)
  m.rod(steel,[0,.846,-1.653],[0,.152,-1.715],.046,7)
  m.rod(rubber,[-.061,.103,-1.714],[.061,.103,-1.714],.104,8)
  m.cyl(steel,0,.497,2.038,.162,.193,8)
  cylinder(m,black,0,.513,2.143,2.612,.059)
  cylinder(m,steel,0,.513,2.512,2.592,.084)
  cylinder(m,black,0,.68,2.325,2.42,.111)
  cylinder(m,p.lamp,0,.68,2.398,2.433,.066)
  const rotor=part(root,'rotor',0,1.567,.294)
  rotor.cyl(dark,0,.016,0,.207,.106,9)
  rotor.cyl(p.a,0,.078,0,.172,.086,10,.119)
  rotor.cyl(edge,0,.131,0,.072,.035,8)
  const count=p.race===1?6:4
  for(let j=0;j<count;j++)rotor.at(0,0,0,0,TAU*j/count,0,()=>{
    rotor.rod(steel,[.091,.004,0],[.484,.004,0],.043,7)
    foil(rotor,dark,1,[[.355,.015,.096,-.085,.043],[1.846,.039,.071,-.146,.027],[2.282,.048,-.017,-.202,.022]])
    rotor.box(p.w,.54,.023,0,.119,.042,.166)
    rotor.box(p.race===2?p.lamp:gold,2.119,.049,-.081,.092,.027,.159)
    if(p.detail){
      rotor.rod(edge,[.125,-.095,.071],[.373,.01,.062],.016,6)
      rotor.box(steel,.354,.023,-.022,.154,.034,.138)
    }
  })
  const tail=part(root,'tail',.113,1.166,-2.417)
  tail.rod(steel,[-.233,0,0],[.11,0,0],.059,8)
  for(let j=0;j<4;j++)tail.at(0,0,0,j*half,0,0,()=>{
    tail.box(dark,0,.201,0,.038,.388,.069)
    tail.box(gold,0,.372,0,.042,.049,.072)
  })
}
function radar(root,p,x,y,z,s) {
  const m=part(root,'dish',x,y,z)
  m.cyl(dark,0,0,0,.226*s,.188*s,10)
  m.cyl(steel,0,.19*s,0,.087*s,.349*s,9)
  m.at(0,.337*s,0,-.193,0,0,()=>{
    m.box(steel,0,0,0,1.223*s,.43*s,.207*s,.059*s,.044*s)
    m.box(black,0,0,.103*s,1.084*s,.319*s,.051*s,.019*s)
    for(let j=-3;j<=3;j++)m.box(j===1?p.lamp:p.h,j*.149*s,0,.134*s,.107*s,.221*s,.028*s)
    for(const l of sides)m.box(p.a,l*.543*s,0,-.022*s,.211*s,.446*s,.263*s,.048*s,.027*s)
    m.box(red,-.551*s,.247*s,-.036*s,.077*s,.079*s,.099*s)
  })
}
function sam(root,p) {
  const m=part(root),top=part(root,'aim')
  m.lathe(steel,0,0,[[.012,1.879],[.22,1.877],[.393,1.729]],10)
  m.cyl(dark,0,.458,0,1.616,.241,10,1.519)
  m.cyl(p.a,0,.631,0,1.328,.316,10,1.244)
  m.cyl(steel,0,.876,0,1.099,.271,10)
  for(let j=0;j<8;j++)m.at(0,0,0,0,j*TAU/8,0,()=>{
    m.shell(p.w,0,1.378,[[.173,.698,.841,.144],[.54,.683,.718,.151],[.728,.677,.444,.086,0,-.128]])
    m.box(p.a,0,.417,1.769,.498,.138,.09,.027)
    m.box(p.lamp,0,.424,1.818,.296,.05,.024)
    if(p.detail)for(const l of sides)m.cyl(steel,l*.223,.738,1.243,.041,.051,6)
  })
  top.box(dark,0,1.222,0,1.186,.583,1.446,.223,.082)
  top.shell(p.a,0,0,[[1.199,1.146,1.338,.121],[1.632,.773,1.114,.088],[2.321,.574,.676,.091,0,-.148]])
  top.box(p.w,0,2.354,-.16,.642,.169,.732,.14,.041)
  top.box(dark,0,1.461,.641,.741,.248,.193,.041)
  top.box(p.lamp,0,1.495,.739,.494,.071,.027)
  for(const l of sides){
    const xx=.888*l
    top.rod(steel,[l*.267,1.568,0],[l*1.163,1.568,0],.361,10)
    top.at(xx,1.641,0,-.469,0,0,()=>{
      top.box(dark,0,0,0,1.082,1.123,2.142,.141,.101)
      top.box(p.w,0,0,-.053,1.021,1.139,1.616,.118,.076)
      top.box(p.a,0,0,-.312,1.079,1.168,.571,.063,.047)
      top.box(steel,0,.597,.287,.679,.079,.587,.044)
      for(let j=-2;j<=2;j++)top.box(dark,.113*j,.639,.294,.079,.044,.414)
      top.box(p.a,l*.542,.019,.292,.097,.588,.647,.049,.042)
      top.box(p.lamp,l*.596,.027,.292,.038,.086,.507)
      for(const i of sides)for(const j of sides){
        const x=i*.248,y=j*.253
        cylinder(top,steel,x,y,.93,1.179,.246)
        cylinder(top,black,x,y,1.177,1.202,.209)
        cylinder(top,ivory,x,y,1.191,1.255,.158,.136)
        cylinder(top,gold,x,y,1.254,1.409,.135,.025)
        cylinder(top,edge,x,y,-1.066,-1.124,.214)
        cylinder(top,black,x,y,-1.12,-1.133,.148)
      }
      if(p.race===2)for(const j of sides)top.rod(p.lamp,[.462*j,.571,-.776],[.48*j,.688,.971],.035,6)
    })
    top.rod(steel,[l*1.389,1.641,0],[l*1.539,1.641,0],.341,9)
    top.rod(p.a,[l*1.527,1.641,0],[l*1.559,1.641,0],.241,9)
    if(p.race===1)top.rod(orange,[l*1.558,1.641,0],[l*1.583,1.641,0],.126,7)
  }
  radar(root,p,0,2.528,0,.947)
}
function hangar(root,p) {
  const m=part(root)
  m.box(dark,0,.116,0,8.976,.231,7.991,.442,.079)
  m.box(steel,0,.24,0,8.809,.081,7.812,.41,.023)
  // Centre the entire apron on the hangar. Keep its edges clear of
  // the longest wings, even with the psionic winglets fitted.
  m.box(0x39495a,0,.277,1.705,8.31,.052,4.077,.191,.018)
  m.cyl(0x485b70,0,.309,1.761,1.736,.013,32)
  m.lathe(ivory,0,1.761,[[.318,1.671],[.318,1.584]],32,false)
  m.lathe(gold,0,1.761,[[.317,1.445],[.317,1.398]],32,false)
  m.box(ivory,0,.322,1.761,1.391,.012,.226)
  for(const l of sides){
    m.box(ivory,.581*l,.322,1.761,.238,.016,1.843)
    m.box(gold,l*3.731,.314,1.597,.071,.017,3.523)
    m.box(ivory,l*2.451,.314,1.597,.053,.017,3.523)
    for(let j=0;j<6;j++){
      m.box(dark,l*3.965,.328,.084+j*.634,.129,.071,.223)
      m.box(j===5?green:p.lamp,l*3.965,.369,.084+j*.634,.098,.036,.177)
      m.box(edge,l*2.584,.312,.118+j*.641,.093,.016,.351)
    }
    for(let j=0;j<3;j++){
      m.box(steel,l*4.214,.436,.412+j*.881,.272,.294,.815,.066,.044)
      m.box(p.a,l*4.214,.583,.412+j*.881,.277,.071,.612,.024)
    }
  }
  m.box(steel,0,.307,3.616,7.416,.035,.201,.043)
  for(let j=-9;j<=9;j++)m.box(gold,j*.389,.335,3.616,.194,.023,.196)
  // Ribbed, blast-resistant roof and recessed hangar opening.
  m.at(0,.282,-2.091,0,0,0,()=>{
    const profile=(color,z,d,w,h)=>{
      m.shell(color,0,z,[[0,w,d,.067],[h*.711,w,d,.077],[h*.921,w-.569,d,.088],[h,w-.916,d,.083]])
    }
    profile(ironBlue,0,3.404,8.472,2.243)
    profile(p.w,-.127,3.023,8.526,2.329)
    for(const z of [-1.411,-.896,.657,1.361])profile(z<-.96||z>1?p.a:steel,z,.221,8.612,2.407)
    profile(p.a,1.601,.315,8.498,2.284)
    profile(dark,1.784,.137,8.196,2.207)
    profile(black,1.858,.069,8.046,2.104)
    for(let j=0;j<26;j++)m.box(0x26384b,0,.038+.076*j,1.897,7.592,.071,.036)
    for(const l of sides) {
      m.box(steel,l*3.914,.488,1.906,.209,.971,.181,.043)
      m.box(p.lamp,l*3.914,.533,2.002,.098,.558,.016)
      m.box(dark,l*4.076,.347,1.678,.359,.694,.419,.066)
      m.box(gold,l*4.076,.378,1.896,.239,.079,.039)
      m.box(steel,l*1.739,2.348,-.093,.511,.088,1.377,.063)
      for(let j=0;j<5;j++)m.box(dark,l*1.739,2.411,-.549+j*.227,.394,.081,.13)
      m.box(red,l*2.264,2.436,1.353,.138,.088,.136)
    }
    m.box(p.a,0,2.348,-.108,2.487,.079,1.419,.056)
    stamp(m,0,2.394,-.107,1.806,p.race)
    m.box(p.lamp,0,2.041,1.91,1.703,.084,.067)
  })
  // Raised control cabin and ventilation on the roof free the apron.
  m.at(3.115,2.212,-2.351,0,0,0,()=>{
    m.shell(p.a,0,0,[[0,1.612,2.051,.206],[.329,1.133,1.501,.188],[.463,1.753,1.866,.238]])
    m.shell(0x203e57,0,0,[[.453,1.694,1.869,.205],[.786,1.889,2.013,.206]])
    m.box(p.w,0,.846,0,1.952,.174,2.089,.254,.046)
    for(const l of sides)m.box(steel,l*.471,.606,.989,.067,.341,.081)
    m.box(p.lamp,0,.494,.969,.736,.062,.069)
    m.box(p.a,0,.957,0,1.374,.123,1.356,.118,.019)
  })
  radar(root,p,3.115,3.236,-2.351,.688)
  if(p.race===1)for(const l of sides){
    m.box(steel,3.115+l*.764,2.694,-2.411,.284,.523,.6,.044,.031)
    for(let j=0;j<3;j++)m.box(orange,3.115+l*.764,2.647+j*.119,-2.115,.289,.061,.052)
  }
  if(p.race===2)for(const l of sides){
    m.shell(p.w,3.115+l*.818,-2.351,[[2.512,.314,1.157,.138],[2.883,.196,.609,.078,0,-.248],[3.314,.091,.149,.032,0,-.527]])
    m.box(p.lamp,3.115+l*.949,2.796,-2.561,.042,.339,.227)
  }
  for(const l of sides){
    m.cyl(steel,-3.105,2.664,-2.16+l*.528,.474,.317,10)
    m.cyl(p.a,-3.105,2.765,-2.16+l*.528,.488,.092,10)
    m.cyl(dark,-3.105,2.833,-2.16+l*.528,.372,.071,10)
    for(let j=-2;j<=2;j++)m.box(edge,-3.105,2.872,-2.16+l*.528+j*.121,.666-Math.abs(j)*.077,.035,.052)
  }
}
const ironBlue=0x344960
function airfieldDetails(root,p){
  const m=part(root,'services')
  // Walking doors, catwalk and divided tower windows in world units.
  for(const l of sides){
    const x=l*22.336
    m.box(black,x,1.984,-.108,1.313,1.876,1.504,.054)
    m.box(steel,x,1.986,.666,1.075,1.707,.068)
    m.box(glassBlue,x,2.405,.712,.686,.356,.052)
    m.box(gold,x+.357,1.858,.773,.151,.054,.067)
    m.box(p.lamp,x,2.984,.567,1.085,.081,.214)
    m.box(steel,x,1.023,.921,2.091,.224,1.29)
    for(let i=0;i<4;i++)m.box(edge,x,.938-.218*i,1.648+i*.379,1.887,.199,.386)
    for(let i=-5;i<=5;i++)m.box(slateBlue,i*1.001+17.756,11.12,-12.697+l*5.39,.129,1.396,.239)
    for(let i=-4;i<=4;i++)m.box(slateBlue,17.766+l*5.319,11.12,-12.69+i*1.144,.34,1.396,.134)
    m.box(steel,17.74+l*5.539,10.345,-12.697,1.208,.195,11.091)
    if(!p.detail)continue
    for(let i=-4;i<=4;i++)m.box(edge,17.746+l*6.021,10.753,-12.691+i*1.327,.067,.827,.067)
    m.box(edge,17.746+l*6.021,11.154,-12.691,.064,.047,10.654)
    for(let j=0;j<27;j++){
      m.box(dark,23.99*l,1.577+j*.312,-.168,.741,.053,.068)
      m.box(steel,21.641*l,1.495+j*.271,-.886,.095,.122,.1)
    }
    for(const k of sides)m.box(steel,23.99*l+k*.357,5.59,-.159,.076,8.477,.087)
    for(let j=0;j<20;j++)m.box(j%2?gold:black,18.457*l,1.66,1.228+j*.829,.492,.029,.663)
  }
}
const glassBlue=0x16334c,slateBlue=0x647389
function aircraftDetails(root,p,kind){
  const m=root._parts.find(item=>item.name==='body').b
  const helicopter=kind==='heli',bomber=kind==='bomber'
  // Underside sensor fairings, pitot heads and nozzle petals are fitted
  // separately from the wing span. A pitot stays small even on the bomber.
  for(const l of sides) {
    if(helicopter) {
      m.rod(steel,[l*.394,1.426,5.54],[l*.548,1.537,6.081],.022,6)
      m.box(gold,l*.572,1.482,5.023,.093,.093,.202)
      m.rod(edge,[l*1.048,.81,.472],[l*1.302,.66,.462],.038,6)
      m.rod(steel,[l*1.302,.66,.462],[l*1.302,.66,1.72],.027,6)
      continue
    }
    const x=l*(bomber?.594:.301),z=bomber?11.951:6.473
    m.rod(steel,[x,bomber?2.256:1.032,z-.511],[x,bomber?2.256:1.032,z+.421],.023)
    const sx=l*(bomber?3.128:1.096),sy=bomber?2.101:.979
    const sz=bomber?-13.098:-6.975,r=bomber?1.316:.509
    for(let j=0;j<14;j++){
      const a=j*TAU/14
      m.at(sx+Math.sin(a)*r,sy+Math.cos(a)*r,sz,0,0,-a,()=>{
        m.box(j%2?steel:edge,0,0,0,r*.363,.046,r*.889,.014)
      })
    }
  }
}
export function buildAirUnit(root,p,kind) {
  if(kind==='airfield'){
    hangar(root,p)
    componentFrame(root,name=>name==='dish'?[3.42,3.42,3.42,7.111,1.682,-4.654]:[5.704,3.936,5.406])
    airfieldDetails(root,p)
  } else if(kind==='sam'){
    sam(root,p)
    componentFrame(root,name=>name==='body'?[2.98,1.534,2.625]:name==='dish'?[2.223,1.532,2.223]:[2.179,1.532,2.266])
  } else if(kind==='heli'){
    helicopter(root,p)
    componentFrame(root,name=>name==='rotor'?[2.62,2.1,2.62]:name==='tail'?[2.1,2.1,2.1,0,0,-.949]:[2.058,2.1,2.505])
    if(p.detail)aircraftDetails(root,p,kind)
  } else {
    const bomber=kind==='bomber'
    jet(root,p,bomber)
    const spanScale=bomber?(p.race===2?4.38:4.54):(p.race===2?1.961:2.06)
    const heightScale=(bomber?[4.423,4.281,4.63]:[2.42,2.35,2.532])[p.race]
    componentFrame(root,name=>{
      if(name==='gear'||name==='tailhook')return [2.403,2.403,2.454]
      return [spanScale,heightScale,bomber?3.64:2.454]
    })
    if(p.detail)aircraftDetails(root,p,kind)
  }
}
