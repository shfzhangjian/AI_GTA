import {Vector3} from 'three'
import {createMotifs} from './motifs.js'
import {heroes} from './roster.js'

const V=()=>new Vector3()
const {sin,cos,PI}=Math,TAU=2*PI
const sat=x=>Math.max(0,Math.min(1,x))
const pulse=x=>Math.max(0,sin(PI*x))

// Small motifs identify each partner and each side of a clash. Their colour
// comes from the actual athletes, even when the pair changes who is setting.
export function createDuetArt(brush,{right,up,gold}){
 const {prism,star,petal,lightning}=createMotifs(brush)
 const {stroke,drop,glow}=brush
 const axis=V(),edge=V(),tip=V(),p=V(),q=V(),root=V(),a=V(),b=V()
 function axes(th){
  axis.copy(right).multiplyScalar(cos(th)).addScaledVector(up,sin(th))
  edge.copy(up).multiplyScalar(cos(th)).addScaledVector(right,-sin(th))
 }
 function curl(center,turn,sweep,radius,dr,width,ink,alpha,count=18){
  for(let i=0;i<=count;i++){
   const u=i/count
   axes(turn+sweep*u)
   p.copy(center).addScaledVector(axis,radius+dr*u)
   stroke(!i,p,axis,width*pulse(u)**.82,ink,alpha)
  }
 }
 function symbol(type,center,size,angle,ink,alpha){
  if(alpha<.015)return
  glow(center,right,up,size*1.22,ink[3],alpha*.41)
  if(type==='volt'){
   axes(angle-1.2)
   root.copy(center).addScaledVector(axis,-size)
   lightning(root,axis,edge,size*2,size*.41,size*.263,ink,alpha,angle)
  }else if(type==='frost'){
   for(let i=0;i<6;i++){
    axes(angle+i*PI/3)
    prism(center,axis,edge,size,size*.21,ink,alpha)
   }
  }else if(type==='bloom'){
   for(let i=0;i<5;i++){
    axes(angle+i*TAU/5)
    petal(center,axis,edge,size,size*.32,ink,alpha)
   }
  }else if(type==='zephyr'){
   for(let i=0;i<3;i++){
    axes(angle+.4+i*.53)
    root.copy(center).addScaledVector(axis,-.58*size)
    prism(root,axis,edge,size*(1.34+.24*i),size*.204,ink,alpha)
   }
  }else if(type==='aegis'){
   for(let i=0;i<6;i++){
    axes(angle+i*PI/3)
    tip.copy(center).addScaledVector(axis,size*.65)
    drop(tip,axis,edge,size*.9,size*.265,ink,alpha)
   }
   curl(center,angle,TAU,size*.62,0,size*.14,ink,alpha)
  }else if(type==='eclipse'){
   curl(center,angle+.9,4.18,size*.94,0,size*.34,ink,alpha)
  }else if(type==='surge'){
   curl(center,angle,4.36,size,.76*-size,size*.195,ink,alpha)
   curl(center,angle+PI,4.36,size,.76*-size,size*.195,ink,alpha)
  }else star(center,right,up,size,ink,alpha,angle)
 }
 function partner(combo,colors,slot){
  const pair=combo?.pair
  if(!pair)return null
  const first=heroes[Number(pair[0])]
  const swap=first&&colors?.[1]===first.color
  return heroes[Number(pair[swap?1-slot:slot])]?.skill
 }
 function strike(combo,center,time,colors,strength){
  const {style,school,id}=combo
  const f=1-(1-sat(time/.26))**3,alpha=strength*(1-sat((time-.125)/.34)**2)
  const g=.51+.67*f,phase=.07*sin(id*2.39)+f*.085
  if(style===0){
   // High set: an ascending crown opens symmetrically.
   for(let i=0;i<7;i++){
    axes(PI/2+(i-3)*.368)
    root.copy(center).addScaledVector(axis,.39*g)
    prism(root,axis,edge,g*(i===3?1.23:i%2?.78:1),g*.118,colors[i%2],alpha)
   }
   curl(center,3.03,3.37,g*.97,0,.071*g,colors[1],alpha)
  }else if(style===1||style===2){
   // The cuts arc in opposite directions. The right hook folds back
   // towards the strike point while the left cut keeps travelling out.
   const sign=style===1?1:-1
   for(let i=0;i<3;i++){
    q.copy(center).addScaledVector(right,-sign*(i-1)*.184*g)
    const th=PI/2+sign*(.21+f*.62)+i*.13
    curl(q,th,sign*(style===1?2.6:3.75),g*1.16,g*(style===1?.24:-.54),g*(i===1?.126:.046),colors[i%2],alpha,27)
   }
   axes(sign>0?-.54:PI+.54)
   root.copy(center).addScaledVector(axis,.24)
   prism(root,axis,edge,g*1.44,g*.079,colors[0],alpha)
  }else if(style===3){
   axes(.21+phase)
   a.copy(axis);b.copy(edge)
   for(let i=0;i<2;i++){
    const sign=i?1:-1
    for(let j=0;j<=22;j++){
     const u=j/22
     p.copy(center).addScaledVector(a,g*(.63-.84*u*u+.076*sin(8*u)))
      .addScaledVector(b,sign*u*g*1.07)
     stroke(!j,p,a,g*(.033+.072*pulse(u)),colors[i],alpha)
    }
    q.copy(center).addScaledVector(a,-g*(1.07-.76*f))
    stroke(true,q,a,.018,gold,alpha)
    stroke(false,p,a,.019,gold,alpha)
   }
   prism(center,a,b,g*1.67,.084,gold,alpha)
   tip.copy(center).addScaledVector(a,g*1.29)
   prism(tip,a,b,g*.42,g*.157,colors[1],alpha)
  }else if(style===4){
   for(let i=0;i<5;i++){
    axes(-PI/2+(i-2)*.198)
    root.copy(center).addScaledVector(right,(i-2)*.274*g)
    root.y+=g*(.79-.78*f)
    prism(root,axis,edge,g*(i===2?1.67:i%2?1.23:.97),g*.119,colors[i%2],alpha)
    root.y-=g*.14
    drop(root,axis,edge,g*.83,g*.046,gold,alpha)
   }
  }else if(style===5){
   for(let sign=-1;sign<=1;sign+=2){
    for(let i=0;i<7;i++){
     const u=i/6
     axes((sign>0?0:PI)+sign*(-.53+.15*f+.98*u))
     root.copy(center).addScaledVector(right,g*sign*(.21+.26*u))
     root.y-=.24*g*(1-u)
     prism(root,axis,edge,g*(.68+u*.86),g*(.096+.038*u),colors[(i+(sign>0?0:1))%2],alpha)
    }
   }
  }else{
   for(let i=0;i<4;i++){
    const th=phase+i*PI/2+2.05*f
    curl(center,th,2.36,g*.26,g*1.04,g*.14,colors[i%2],alpha)
    curl(center,th+.24,2.12,g*.49,g*.96,g*.024,gold,alpha)
   }
  }
  // The finishing school's emblem is independent of the pair's motion.
  axes(phase+.71*id+f*.6)
  q.copy(center).addScaledVector(axis,1.17*g)
  symbol(school,q,.257*g,phase,colors[1],alpha)
 }
 return {symbol,partner,strike}
}
