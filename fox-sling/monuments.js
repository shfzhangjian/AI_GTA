import * as T from 'three'
import {V,ball,box,pole,bake,mesh} from './island.js'
import {centers} from './physics.js'

// Build each architectural section once, with the pivot on its rigid body.
const library=new Map()
export function monument(level,x,y,w,h){
 const id=[level,x,y,w,h].join('/')
 if(library.has(id))return library.get(id).clone()
 const root=new T.Group(),dir=Math.sign(x-centers[level]),beam=w>h
 const B=(c,a,b,z,l,t,d,r=.012)=>box(root,c,a,b,z,l,t,d,r)
 const line=(c,x1,y1,x2,y2,z,r=.04)=>pole(root,c,V(x1,y1,z),V(x2,y2,z),r,r,7)
 const dot=(c,x,y,z,r)=>ball(root,c,x,y,z,r,r,r,1)
 const gold='#ffba34',cream='#fff5cc',iron='#523242',bronze='#b55929',light='#fc9950'
 const sides=[-1,1]
 function arch(a,b,r,hh,c,z,thick,count=11){
  for(let i=0;i<count;i++){
   const t=i*Math.PI/count,u=t+Math.PI/count
   let x1=a+r*Math.cos(t),x2=a+r*Math.cos(u),y1=b+hh*Math.sin(t),y2=b+hh*Math.sin(u)
   B(c,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1)+.015,thick,.21).rotation.z=Math.atan2(y2-y1,x2-x1)
  }
 }
 function truss(z,l,b,u,t,wl,wu,n){
  for(let s of sides)line(bronze,l+s*wl,b,u+s*wu,t,z,.078)
  const pt=(i,s)=>[l+(u-l)*i/n+s*(wl+(wu-wl)*i/n),b+(t-b)*i/n]
  for(let i=0;i<n;i++){
   for(let s of sides)line(iron,...pt(i,s),...pt(i+1,-s),z,.039)
   line(light,...pt(i,-1),...pt(i,1),z+.01,.036)
   for(const s of sides)dot(gold,...pt(i,s),z+.064,.052)
  }
 }
 function deck(c,d){
  B(c,0,0,0,w,h*.85,d)
  for(let s of sides)B(iron,0,h*.42*s,0,w+.04,.065,d+.05)
  for(let i=-w/2+.11;i<w/2;i+=.21)B(gold,i,0,d/2+.01,.1,.115,.04)
 }
 function paris(){
  if(beam){
   const top=y>3,span=top?2.47:4.12
   deck(bronze,top?1.28:1.96)
   root.children.forEach(o=>{o.position.x*=span/w;o.scale.x*=span/w})
   if(!top){
    arch(0,-1.79,2.05,1.52,bronze,.78,.16,21)
    arch(0,-1.79,1.97,1.36,iron,.77,.065,21)
    for(let i=-7;i<=7;i++){
     const a=i*.228
     line(iron,a,-.19,a,-1.79+1.49*Math.sqrt(1-(a/2.05)**2),.77,.035)
    }
   }else{
    for(const z of [-.28,.18]){
     truss(z,0,.19,0,1.42,.71,.36,4)
     truss(z,0,1.42,0,2.5,.36,.19,4)
    }
    B(iron,0,2.56,0,.78,.14,.78);B(gold,0,2.72,0,.5,.19,.52)
    B(bronze,0,2.86,0,.64,.12,.64)
    pole(root,iron,V(0,2.88,0),V(0,3.55,0),.104,.023)
    dot('#ff4732',0,3.56,0,.076)
    for(let i=0;i<3;i++)
     B(['#264ba4','#fffeee','#ed3a32'][i],.124+i*.235,3.336-.025*i,.003,.238,.358,.04).rotation.z=-.105
   }
  }else if(dir===0){
   truss(-.26,0,-h/2,0,h/2,.172,.109,5)
   for(let s of sides)line(gold,0,.05,.57*s,h/2,-.28,.044)
  }else{
   const low=y<2,base=low?2.34:1.61,top=low?1.66:.85
   const a=(base-Math.abs(x-centers[0]))*dir,b=(top-Math.abs(x-centers[0]))*dir
   for(let z of (low?[-.72,.72]:[-.48,.48]))truss(z,a,-h/2,b,h/2,low?.391:.272,low?.28:.168,4)
   if(low){
    B('#643949',a,-h/2+.125,0,1.07,.25,1.86)
    B('#ed8a44',a,-h/2+.29,0,.96,.1,1.73)
   }
   for(let s of sides)pole(root,bronze,V(a,-h/2,s*.64),V(b,h/2,-s*.48),.059)
  }
 }
 function bridge(){
  const red='#eb3821',shade='#9d2926',hi='#ff7040',cable='#7c2424'
  if(beam&&y<3){
   if(dir!==0){
    B('#485268',dir*1.52,0,0,.65,.33,1.67)
    B(red,dir*1.52,-.12,.83,.66,.18,.09)
    B(hi,dir*1.52,.21,.84,.65,.052,.06)
   }
   B('#485268',0,0,0,w,.34,1.67)
   for(let s of sides){
    B(red,0,-.12,.83*s,w,.18,.09)
    B(hi,0,.21,.84*s,w,.052,.06)
    for(let i=-w/2+.07;i<w/2;i+=.21)B(red,i,.075,.835*s,.038,.3,.048)
   }
   for(let i=-w/2+.12;i<w/2;i+=.4)B(cream,i,.175,0,.2,.02,.095)
  }else if(beam){
   B(red,0,0,0,1.99,.38,.82)
   for(const s of sides){
    B(hi,.79*s,.185,0,.47,.18,.96)
    dot('#fffbb1',s*.79,.328,0,.083)
    B(shade,0,-.83,0,1.42,.24,.45)
    B(hi,0,-.74,.24,1.38,.045,.08)
   }
   for(let s of sides){
    const length=s===dir?1.96:2.3
    const curve=t=>s===dir?-2.78*t:-2.33*(2*t-t*t)
    for(let i=0;i<10;i++){
     let t=i/10,u=(i+1)/10
     line(red,s*t*length,curve(t),s*u*length,curve(u),-.47,.064)
     line(cable,s*u*length,curve(u),s*u*length,-2.94,-.47,.022)
    }
   }
  }else if(w<.4){
   B(shade,0,0,0,.24,h,.62)
   for(let s of sides)line(red,-.56*s,-.72,.56*s,.72,-.58,.058)
  }else{
   B(shade,0,0,0,.44,h,.78)
   B(red,0,0,.37,.33,h,.12)
   for(let s of sides)B(hi,s*.199,0,.43,.058,h,.11)
   if(y<1)B('#827976',0,-h/2+.151,0,.61,.31,1)
  }
 }
 function rome(){
  const c='#ffc37c',dark='#ba663f',edge='#ffefb7',deep='#7b3c32'
  function arcade(a,b,z,width,height){
   const p=width/2
   B(deep,a,b+height/2,z-.266,width,height,.12)
   for(const sign of sides){
    const x=a+sign*(p-.062)
    B(c,x,b+height*.38,z,.135,height*.76,.31)
    B(edge,x,b+height*.6,z,.184,.09,.36)
   }
   arch(a,b+height*.56,p-.052,height*.38,c,z,.148,9)
   B(edge,a,b+height,z,width+.025,.115,.33)
  }
  if(beam){
   B(dark,0,0,0,w,h,1.32)
   for(let s of sides)B(edge,0,s*h*.386,0,w+.11,.115,1.58)
   for(let j=-w/2+.13;j<w/2;j+=.24)B(c,j,0,.7,.137,.107,.115)
   if(y>4){
    for(let i=-2;i<=2;i++)arcade(i*.733,.19,-.61,.73,.97)
   }
   if(y>2.4&&y<3){
    for(let i=-4;i<=4;i++){
     let z=-.96+.023*i*i
     arcade(i*.77,.19,z,.77,1.31)
    }
   }
  }else{
   B(dark,0,0,0,.43,h,1.3)
   B(c,0,0,.623,.405,h,.182)
   pole(root,edge,V(0,-h/2,.711),V(0,h/2,.711),.115)
   for(let s of sides)B(c,0,s*(h/2-.121),.7,.5,.242,.318)
   if(y<2){
    for(let i=0;i<3;i++)arcade((i-1)*.781,-h/2,-.87,.78,h)
    for(let s of sides)arch(.478*s,.206,.477,.612,c,.706,.165)
   }
  }
 }
 function giza(){
  const stone=['#febc5d','#ffdc8f','#f89b48','#ffce75','#f8ac56']
  function row(a,b,z,width,depth,height,j){
   const n=Math.ceil(width/.68)
   for(let i=0;i<n;i++){
    B(stone[(i*3+j*7)%5],a+((i+.5)/n-.5)*width,b,z,width/n-.012,height-.009,depth,.023)
   }
  }
  if(beam){
   for(let i=0;i<2;i++)row(0,(i-.5)*.23,0,w-.24*i,1.87,.23,i)
   if(y>2){
    for(let i=0;i<8;i++)row(0,.34+i*.219,-.28,3.98-.48*i,Math.min(1.23,4-i*.48),.221,i)
    pole(root,gold,V(0,1.86,-.28),V(0,2.29,-.28),.494,0,4).rotation.y=Math.PI/4
   }
  }else{
   for(let i=0;i<6;i++){
    let reach=(y<2?4.26:2.79)-i*.246
    let dx=Math.abs(x-centers[3]),width=Math.max(.43,reach-dx+.32)
    if(dir===0)width=.65
    row(dir*(width/2-.32),-h/2+(i+.5)*h/6,0,width,1.76,h/6,i)
    const back=dir===0?3.42:y<2?2.74:1.63
    row(dir*(width/2-.32)-dir*back*.43,-h/2+(i+.5)*h/6,-.98,back,.21,h/6,i+1)
   }
   for(let s of sides)B('#934628',s*.156,0,.885,.065,h*.86,.06)
   B('#00a6a5',0,0,.908,.18,h*.71,.055)
   B(gold,0,0,.982,.22,.22,.065).rotation.z=.785
  }
 }
 function kyoto(){
  const red='#e5371d',beamColor='#862027',tile='#193754',trim='#41c7bc'
  if(beam){
   const roof=(b,width,z)=>{
    B(beamColor,0,b,0,width-.52,.26,z)
    for(let s of sides){
     for(let j=0;j<6;j++){
      const a=j/6,u=(j+1)/6
      const point=t=>b+.18-.31*t+.4*t**5
      let px=width*(u+a)*.25*s,py=(point(u)+point(a))*.5
      let angle=Math.atan((point(u)-point(a))*12/width)*s
      B(tile,px,py,0,width/12+.069,.213,z+.36).rotation.z=angle
      B(trim,px,py+.072,z/2+.198,width/12+.075,.055,.05).rotation.z=angle
      B(gold,px,py-.129,z/2+.20,width/12+.075,.045,.043).rotation.z=angle
     }
     dot(gold,s*(width/2+.02),b+.28,z/2+.18,.081)
    }
    for(let j=-width*.38;j<width*.4;j+=.34)B(red,j,b-.14,z/2,.116,.165,.28)
   }
   roof(0,w+.48,1.52)
   if(y>4.6){
    B(red,0,.676,-.41,1.52,.88,.86)
    for(let s of sides)B(cream,s*.41,.71,.034,.42,.56,.065)
    roof(1.041,2.4,1.16)
    B(beamColor,0,1.485,0,1.2,.73,.84)
    for(let s of sides)B(cream,s*.272,1.51,.425,.32,.38,.055)
    roof(1.791,1.98,.93)
    pole(root,gold,V(0,1.95,0),V(0,2.88,0),.081,.023)
    for(let j=0;j<6;j++)pole(root,gold,V(0,2.07+j*.109,0),V(0,2.13+j*.109,0),.205-j*.022)
   }
  }else{
   B(red,0,0,0,.37,h,1.15)
   B(beamColor,0,0,.551,.19,h,.115)
   for(let s of sides){
    B(gold,0,s*(h/2-.133),0,.47,.069,1.28)
    B(red,0,h/2-.195,.59,.813,.13,.194)
    ball(root,'#ff5231',s*.397,h/2-.39,.59,.115,.168,.116,2)
    dot(gold,s*.397,h/2-.556,.59,.052)
   }
  }
 }
 ;[paris,bridge,rome,giza,kyoto][level]()
 bake(root)
 library.set(id,root)
 return root.clone()
}
