// The wheel and shoe are each built once per livery. Both sides of the
// vehicle share their geometry but have independent instance transforms.
import {part,sides,TAU} from './model-forge.js'

const tread=0x222b33,rubber=0x1a2027,shadow=0x101923,iron=0x3a4651
const steel=0x718292,trim=0xb6bfc2,brass=0xe8a448

function wheel(m,p,g){
  // Local X points outwards on both sides. Axle and tire dimensions are set
  // after hull fitting so the wheel stays round at every rotation angle.
  const {radius:r,track:w,links}=g
  const detail=p.detail
  const ring=(color,inside,outside,radius,n=detail?24:12)=>
    m.rod(color,[w*inside,0,0],[w*outside,0,0],r*radius,n)
  ring(rubber,-.49,.49,links?1:.95)
  if(!detail){
    // At command distance each wheel covers only a few pixels. Preserve one
    // asymmetric fastener to make its angular motion visible when zooming in.
    ring(links?steel:p.w,.48,.562,.68,10)
    ring(links?p.a:iron,.56,.658,.31,8)
    m.box(brass,.57*w,.513*r,0,.043*w,.172*r,.102*r)
  }else{
    ring(iron,.48,.529,.827)
    ring(links?steel:p.w,.526,.563,.69)
    ring(links?iron:steel,.56,.60,.415)
    ring(shadow,.599,.63,.297)
    ring(links?p.a:iron,.629,.658,.22)
    for(let i=0;i<6;i++){
      const a=i*TAU/6,y=r*.535*Math.cos(a),z=r*.535*Math.sin(a)
      m.rod(i===0?brass:shadow,[.559*w,y,z],[.57*w,y,z],r*.092,6)
      m.rod(trim,[.57*w,y,z],[.615*w,y,z],r*.048,6)
      m.at(.544*w,0,0,a+.41,0,0,()=>m.box(iron,0,.6*r,0,.059*w,.31*r,.091*r))
    }
  }
  if(!links){
    // Scalloped blocks show tire speed even when the sidewalls are occluded.
    const n=detail?24:14
    for(let i=0;i<n;i++)m.at(0,0,0,i*TAU/n,0,0,()=>{
      if(detail)for(const s of sides){
        m.at(.213*s*w,.945*r,0,0,.17*s,0,()=>m.box(tread,0,0,0,.432*w,.11*r,.178*r,.019))
      }else m.box(tread,0,.935*r,0,.855*w,.13*r,.289*r)
    })
    m.box(trim,.496*w,r*.887,0,.018,.109*r,.107*r)
  }
}

function belt(root,p,g){
  const {span,axle,track:w,h}=g
  const m=part(root,'runningGear')
  for(const l of sides){
    const x=l*axle
    for(let j=-3;j<=3;j++){
      const z=j*span*.117
      m.box(j===-2?p.a:p.w,x+l*w*.507,h*.92,z,w*.189,h*.318,span*.109,p.detail?.026:0,p.detail?.012:0)
      if(p.detail)for(const k of sides){
        const station=z+k*span*.031
        m.rod(steel,[x+l*w*.601,h*.911,station],[x+l*w*.619,h*.911,station],.029,6)
      }
    }
    if(p.race===2&&!p.carrier)m.box(iron,x,.62,0,w*.93,.4,span*.81,.15)
  }
  const shoe=part(root,'shoes')
  const pitch=g.loop/g.links
  if(!p.detail)shoe.box(tread,0,-.003,0,w*1.08,.094,pitch*.939)
  else{
    shoe.box(iron,0,.017,0,w*1.08,.052,pitch*.97)
    shoe.box(rubber,0,-.025,0,w*.946,.05,pitch*.79)
    shoe.rod(steel,[-w*.565,.014,pitch*.39],[w*.565,.014,pitch*.39],.018,6)
    for(const s of sides){
      shoe.at(s*w*.231,-.046,0,0,s*.17,0,()=>shoe.box(tread,0,0,0,w*.445,.026,pitch*.24))
      shoe.box(shadow,s*w*.459,-.011,0,w*.055,.031,pitch*.72)
    }
  }
}

export function runningGear(root,p,kind){
  const g={links:0}
  if(kind==='scout'||kind==='hauler'){
    const truck=kind==='hauler'
    g.radius=truck?.653:.416
    g.track=truck?.508:.447
    g.axle=truck?1.178:.823
    g.stations=truck?[-2.797,-1.264,.267,2.513]:[-1.865,-.656,.656,1.865]
    g.h=g.radius*2
    const support=part(root,'runningGear')
    for(const z of g.stations){
      support.rod(iron,[-g.axle,g.radius,z],[g.axle,g.radius,z],g.radius*.26,8)
      support.box(shadow,0,g.radius*1.28,z,g.axle*1.32,g.radius*.65,g.radius*.48,.056)
    }
  }else{
    // The finned armor variants retain their silhouette over low-profile tracks.
    const profile=p.race===2&&!p.carrier?{axle:.965,span:4.86,track:.566,h:.68}:p.chassis
    const {axle,span,track,h}=profile
    const radius=h*.5-.094
    const run=span-h,loop=2*run+TAU*(h*.5-.05)
    const n=p.carrier?10:8
    Object.assign(g,{axle,span,track,h,radius,run,loop,links:Math.round(loop/.176)})
    g.stations=Array.from({length:n},(_,i)=>run*(i/(n-1)-.5))
    belt(root,p,g)
  }
  wheel(part(root,'wheels'),p,g)
  return g
}
