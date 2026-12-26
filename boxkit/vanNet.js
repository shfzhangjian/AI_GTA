import {blank,addSheet,M} from './craftdata.js'

const tau=Math.PI*2
const cocoa='#492634',caramel='#9c5133',honey='#eeae60',pink='#f77973',cream='#fff3ce'
const blue='#25495a',jade='#197769',mint='#55bfaf',scarlet='#ed533a',yellow='#ffbf32'
const point=(x,y)=>[+x.toFixed(4),+y.toFixed(4)]
const arc=(x,y,r,a=0,b=tau,n=12)=>Array.from({length:n+1},(_,i)=>{
  const t=a+(b-a)*i/n
  return [x+r*Math.cos(t),y+r*Math.sin(t)]
})

// All decorations are editable marks in sheet coordinates. These transforms
// put the artwork right-side up when each flap is viewed from outside.
function pens(p,map=point,face=1){
  const transform=pts=>pts.map(([x,y])=>map(x,y))
  function stroke(c,w,...pts){
    p.ink.push({face,c,w,pts:transform(pts)})
  }
  function fill(c,pts){
    const clip=transform(pts)
    const xs=clip.map(q=>q[0]),ys=clip.map(q=>q[1])
    const lo=Math.min(...ys),hi=Math.max(...ys),y=(lo+hi)*.5
    p.ink.push({face,c,w:+(hi-lo+.02).toFixed(4),clip,pts:[point(Math.min(...xs),y),point(Math.max(...xs),y)]})
  }
  function box(c,x,y,w,h,r=0){
    r=Math.min(r,w/2,h/2)
    const shape=[]
    for(let i=0;i<4;i++){
      const u=x+(i===0||i===3?1:-1)*(w/2-r),v=y+(i<2?1:-1)*(h/2-r)
      if(r)shape.push(...arc(u,v,r,i*tau/4,(i+1)*tau/4,3))
      else shape.push([u,v])
    }
    fill(c,shape)
  }
  function star(x,y,r,c=yellow){
    fill(c,Array.from({length:10},(_,i)=>{
      const d=i%2?r*.492:r,t=i*tau/10+.128
      return [x+d*Math.sin(t),y+d*Math.cos(t)]
    }))
  }
  function heart(x,y,r,c=scarlet){
    const verts=[[0,-.89],[-.86,.028],[-.9,.44],[-.67,.75],[-.29,.78],[0,.56],[.33,.78],[.65,.73],[.88,.4],[.84,.083]]
    fill(c,verts.map(([u,v])=>[x+u*r,y+v*r]))
  }
  function paw(x,y,r,c){
    stroke(c,.82*r,[x-.19*r,y-.27*r],[x+.19*r,y-.27*r])
    for(const s of [-1,1]){
      stroke(c,.45*r,[x+s*.706*r,y+.265*r])
      stroke(c,.456*r,[x+s*.26*r,y+.687*r])
    }
  }
  function mail(x,y,s){
    const pt=(u,v)=>[x+u*s,y+v*s]
    box(cream,x,y,s,s*.61,.037*s)
    stroke(honey,.038*s,pt(-.455,-.25),pt(.005,.08),pt(.459,-.25))
    stroke(caramel,.042*s,pt(-.471,.254),pt(.002,-.05),pt(.466,.254))
    heart(x,y-.028*s,.177*s)
  }
  return {stroke,fill,box,star,heart,paw,mail}
}

function side(p,s){
  const {stroke,box,star,mail,paw,heart}=pens(p,(x,y)=>point(x,s*y))
  // Reflectors, sill and drill marks are below the cargo panel. Reserve
  // the central bare kraft for the motor, battery, switch and wiring.
  box(blue,0,-.976,4.61,.159)
  box(cream,0,-.907,4.61,.035)
  for(const k of [-1,1]){
    const x=1.43*k
    stroke(cocoa,.028,[x-.08,-.76],[x+.08,-.76])
    stroke(cocoa,.028,[x,-.84],[x,-.68])
    box(scarlet,2.181*k,-.791,.245,.152,.036)
    stroke(cream,.041,[2.17*k,-.769],[2.234*k,-.769])
    stroke(yellow,.056,[2.204*k,-.978])
    stroke(cream,.033,[2.136*k,-.549],[2.136*k,-.314])
  }
  box(scarlet,-2.189,.036,.139,.43,.05)
  box(cream,-2.189,.105,.089,.092,.018)
  box(yellow,-2.189,-.065,.085,.081,.015)
  box(jade,-.848,.708,2.766,.592,.059)
  box(mint,-.844,.949,2.554,.033,.014)
  box(cream,-.84,.477,2.562,.022)
  mail(-.913,.699,.582)
  for(let i=0;i<3;i++)
    stroke(cream,.036,[-1.946+.13*i,.824-i*.103],[-1.326,.824-i*.103])
  star(-2.013,.624,.088)
  paw(.164,.696,.181,yellow)
  star(-.363,.711,.104,cream)
  for(let j=0;j<6;j++)box(yellow,-2.083+j*.467,.397,.213,.058,.017)
  // Cabin, courier cap and paws resting on the window rim.
  box(scarlet,1.426,.602,1.633,.868,.073)
  box(blue,1.431,.613,1.448,.682,.083)
  box(yellow,1.423,.994,1.536,.046,.019)
  stroke(mint,.072,[1.977,.867],[1.879,.674])
  stroke(cream,.034,[2.066,.799],[1.944,.552])
  stroke(cocoa,.063,[1.867,.264],[1.748,.48])
  stroke(cocoa,.062,[1.675,.505],[1.833,.441])
  stroke(jade,.307,[1.085,.324],[1.45,.324])
  for(const k of [-1,1]){
    stroke(caramel,.233,[1.285+.279*k,.756])
    stroke(pink,.134,[1.285+.279*k,.756])
  }
  stroke(honey,.552,[1.185,.588],[1.39,.588])
  stroke(jade,.126,[1.123,.881],[1.396,.881])
  stroke(mint,.067,[1.198,.826],[1.491,.826])
  star(1.235,.886,.059)
  for(const k of [-1,1]){
    const x=1.326+.159*k
    stroke(cocoa,.069,[x,.626],[x,.596])
    stroke(cream,.018,[x-.009,.628])
    stroke(pink,.055,[1.323+.246*k,.523],[1.323+.273*k,.519])
  }
  stroke(cream,.192,[1.275,.493],[1.372,.493])
  stroke(cocoa,.05,[1.312,.543],[1.35,.543])
  stroke(cocoa,.022,[1.331,.541],[1.331,.46])
  stroke(cocoa,.022,...arc(1.331,.513,.061,3.523,5.992,9))
  stroke(honey,.138,[1.626,.446],[1.689,.471])
  box(scarlet,1.445,.266,1.573,.073)
  box(cream,1.412,.168,1.63,.048)
  stroke(cream,.154,[1.008,.268],[1.073,.268])
  for(let i=0;i<3;i++)stroke(caramel,.014,[.994+i*.044,.238],[.994+i*.044,.28])
  box(caramel,2.146,.002,.214,.257,.069)
  box(yellow,2.167,.01,.134,.192,.044)
  stroke(cream,.041,[2.167,.024],[2.167,.061])
  for(let i=0;i<3;i++)stroke(caramel,.035,[1.255+i*.129,.039],[1.194+i*.129,-.056])
  if(s<0){
    // A gift with a tied ribbon on the cargo side opposite the motor.
    box(cream,-.18,-.344,1.134,.774,.079)
    box('#ff8a59',-.18,-.364,.806,.414,.023)
    box(scarlet,-.18,-.18,.897,.109,.018)
    box(yellow,-.18,-.35,.118,.438)
    for(const k of [-1,1]){
      stroke(yellow,.05,[-.18,-.148],[-.18+k*.11,-.039],[-.18+k*.193,-.059],[-.18+k*.179,-.121],[-.18,-.148])
      heart(-.18+k*.822,-.34,.143,k===1?scarlet:cream)
    }
  }
}

function roof(p){
  const {box,stroke,star,heart,fill}=pens(p)
  box(scarlet,0,0,4.494,1.32,.115)
  box(cream,0,0,4.267,1.079,.061)
  box(jade,0,0,4.192,1.006,.043)
  for(let j=0;j<2;j++)for(let k=0;k<12;k++){
    const x=-1.986+.358*k,y=j?.585:-.585
    stroke(yellow,.041,[x-.067,y],[x+.068,y])
  }
  // A dotted route, tiny hearts and a folded mail plane.
  for(let i=0;i<10;i++){
    const x=-1.797+.177*i,y=.195*Math.sin(i*.681)
    stroke(cream,.038,[x,y],[x+.072,y+.051*Math.cos(i*.681)])
  }
  heart(-1.87,.013,.137,pink)
  star(-.719,.248,.115)
  fill(cream,[[-.125,.072],[.94,.355],[.51,-.347],[.202,-.056]])
  fill('#f5bb78',[[.202,-.055],[.94,.355],[.299,-.12],[.156,-.294]])
  fill(honey,[[.156,-.294],[.299,-.12],[.408,-.2]])
  heart(1.516,-.015,.371)
  star(1.892,.231,.095)
  star(1.212,-.287,.074)
}

function endPanel(p,k){
  const {box,stroke,star,mail,paw}=pens(p,(u,v)=>point(-k*v,k*u))
  box(scarlet,0,.576,1.334,.924,.079)
  box(blue,0,.592,1.175,.717,.073)
  if(k>0){
    stroke(mint,.097,[-.397,.818],[-.492,.627])
    stroke(cream,.034,[-.27,.844],[-.408,.558])
    stroke(mint,.066,[.46,.837],[.346,.616])
    for(const s of [-1,1]){
      stroke(cocoa,.054,[s*.409,.305],[s*.178,.457])
      stroke(cocoa,.134,[s*.258,-.049],[s*.258,-.118])
      stroke(cream,.049,[s*.258-.017,-.042])
      stroke(pink,.071,[s*.371,-.227],[s*.436,-.227])
      stroke(caramel,.258,[s*.438,-.477])
      stroke(yellow,.202,[s*.438,-.477])
      stroke(cream,.077,[s*.417,-.451])
    }
    stroke(cocoa,.038,...arc(0,-.151,.121,3.442,5.973))
    box(blue,0,-.501,.458,.141,.04)
    for(let i=0;i<5;i++)box(mint,-.151+i*.073,-.503,.027,.094,.008)
    star(.012,.622,.139)
  }else{
    mail(0,.586,.798)
    for(const s of [-1,1]){
      box(scarlet,.504*s,-.39,.203,.482,.037)
      box(yellow,.504*s,-.287,.146,.116,.019)
      box(cream,.504*s,-.477,.146,.079,.014)
      box(caramel,.118*s,-.083,.119,.055,.018)
    }
    stroke(caramel,.02,[0,.086],[0,-.715])
    stroke(cream,.366,[0,-.456])
    paw(0,-.461,.153,jade)
  }
  box(cream,0,.143,1.25,.043)
  box(blue,0,-.866,1.362,.373)
  box(mint,0,-.705,1.309,.042)
  box(cream,0,-.866,.525,.207,.044)
  for(let i=0;i<3;i++)star((i-1)*.154,-.871,.067,i===1?scarlet:yellow)
  for(const s of [-1,1])box(scarlet,s*.503,-.866,.18,.102,.023)
}

export function vanNet(stock=0){
  const doc=blank()
  function panel(van,x,y,w,h){
    const p=addSheet(doc,stock,w,h)
    p.m=M().makeTranslation(x,y,0).toArray()
    p.van=van
    return p
  }
  const top=panel('roof',0,0,4.6,1.44)
  roof(top)
  function hinge(p,line){
    const localLine=line.map(([x,y])=>point(x-p.m[12],y-p.m[13]))
    const mid=([a,b])=>point((a[0]+b[0])/2,(a[1]+b[1])/2)
    doc.links.push({kind:'fold',a:top.id,b:p.id,ap:mid(line),bp:mid(localLine),
      line,localLine,angle:0,target:90,foldID:doc.next++})
  }
  // The four axes follow the roof perimeter counter-clockwise. A positive
  // quarter-turn puts every moving panel below it, with its print outside.
  for(const s of [1,-1]){
    const p=panel(s===1?'near':'far',0,-s*1.77,4.60,2.10)
    side(p,s)
    hinge(p,[[-s*2.3,-s*.72],[s*2.3,-s*.72]])
  }
  // At the corners, .045 of clearance accommodates the .031 half-thickness.
  for(const k of [1,-1]){
    const p=panel(k===1?'nose':'tail',k*3.35,0,2.10,1.35)
    endPanel(p,k)
    hinge(p,[[k*2.3,-k*.675],[k*2.3,k*.675]])
  }
  return doc
}

export function rimPrint(p){
  const xs=p.r[0].map(q=>q[0]),ys=p.r[0].map(q=>q[1])
  const cx=(Math.min(...xs)+Math.max(...xs))*.5,cy=(Math.min(...ys)+Math.max(...ys))*.5
  const at=(r,t)=>[r*Math.cos(t),r*Math.sin(t)]
  for(const face of [1,-1]){
    const {stroke,star}=pens(p,(x,y)=>point(cx+x,cy+y),face)
    stroke(cocoa,1.13,[0,0])
    stroke(cream,.923,[0,0])
    stroke(jade,.797,[0,0])
    for(let i=0;i<18;i++){
      const t=i*tau/18
      stroke('#765254',.03,at(.497,t),at(.546,t+.052))
    }
    for(let i=0;i<6;i++){
      const t=i*tau/6
      stroke(i===0?yellow:mint,.094,at(.173,t),at(.333,t+.169))
      stroke(cream,.042,at(.323,t+.161))
    }
    stroke(scarlet,.377,[0,0])
    stroke(cream,.294,[0,0])
    star(-.258,.101,.077)
  }
  return p
}
