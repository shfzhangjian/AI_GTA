// Collision response in local coordinates. +X is the direction of a positive
// side impact; -Z is forward. The park controller owns translation and yaw.
// Each rider has a distinct catch, contact time, support hand and recovery.
const reactions=[
  // Side slip, low one-hand catch and quick spring up.
  {contact:.232,stand:.445,hip:.48,seat:.27,roll:1.16,pitch:.18,yaw:-.06,reach:.29,arm:.055,back:.09},
  // Drop onto the seat, free hand up and weight further back.
  {contact:.259,stand:.53,hip:.087,seat:.52,roll:.14,pitch:-.913,yaw:.118,reach:.221,arm:.325,back:-.1,backwards:true},
  // Forward stumble, long front brace and early knee drive.
  {contact:.21,stand:.493,hip:.51,seat:.168,roll:1.08,pitch:.672,yaw:.172,reach:.174,arm:-.078,back:.233},
  // Counter-rotation, wide reach and slower return to the feet.
  {contact:.306,stand:.586,hip:.437,seat:.356,roll:1.265,pitch:.042,yaw:-.234,reach:.35,arm:.202,back:.28}
]
const clamp=x=>Math.max(0,Math.min(1,x))
function ramp(t,start,end){
  const u=clamp((t-start)/(end-start))
  return u*u*(3-2*u)
}

export function impactPose(event,slot,skating){
  if(!event||!(event.duration>0)||!(event.age>=0)||event.age>=event.duration)return null
  const t=event.age/event.duration,side=event.side<0?-1:1
  const strength=.57+.43*clamp(event.strength??1)
  const r=reactions[slot],hard=event.fall
  const hit=r.contact,stand=r.stand
  const weight=ramp(t,0,hard?.116:.22)*(1-ramp(t,hard?.822:.63,1))
  // The chest reacts first. As grip breaks the feet run out, gravity drops
  // the pelvis. The hand catches the body, then the elbow compresses.
  const impulse=hard?t/hit:t*2.41
  const catchStep=Math.sin(Math.min(1,impulse)*Math.PI)*strength*(1-ramp(impulse,.645,1))
  const counter=hard?0:Math.sin(Math.PI*ramp(t,.35,.98))*strength
  const flail=catchStep*(event.kind==='player'?.84:1)
  const contact=hard?ramp(t,hit*.25,hit):0
  const bounce=hard?Math.sin(Math.PI*ramp(t,hit,hit+.105)):0
  const chestLift=ramp(t,stand-.07,stand+.213)
  const rise=ramp(t,stand+.063,.921)
  const down=contact*(1-rise)
  const roll=contact*(1-chestLift)
  const brace=hard?ramp(t,hit*.37,hit*.935)*(1-ramp(t,stand+.034,stand+.23)):0
  const drive=hard?chestLift*(1-rise):0
  const pitch=.39+r.back*.48
  const settle=hard?ramp(t,hit,stand):0
  const armLift=r.arm+.225*flail-.134*counter+.196*drive+.089*roll*(1-settle)
    +(slot===2?.139*down:slot===0?-.082*roll:0)
  const seatHeight=[.217,.157,.207,.222][slot]-(skating?.076:.096)
  return {
    r,side,weight,down,roll,brace,drive,flail,counter,armLift,
    x:side*(r.hip*down+.149*catchStep-.087*counter-(r.backwards?.034:.115)*drive),
    y:.716-(.716-seatHeight)*down-.106*catchStep*(1-down)-.061*counter+.039*bounce,
    z:.107+(r.seat-.107)*down+.075*catchStep-.048*drive,
    bank:side*((r.roll-.087*settle)*roll+.389*catchStep-.222*counter-.133*bounce+.121*drive),
    lean:pitch+(r.pitch-pitch+.139*settle)*roll+(r.backwards?-.296:.38)*drive-.14*catchStep+.137*counter,
    twist:side*((r.yaw-.082*settle)*roll-.207*drive+(.31-r.back)*catchStep-.129*counter),
    hipYaw:side*((r.backwards?.178:.827)*down-.097*catchStep),
    split:skating?(-.026-.078*down+.147*catchStep):0
  }
}

// Reach in shoulder space, then plant in ground space until the shoulder
// pushes back up. IK clamps the contact to the anatomical arm span.
export function catchArm(f,sign,shoulder,wrist,pole,skating){
  const {r,side,flail,brace,roll,drive,weight,counter}=f
  const support=sign===side
  let x,y,z
  if(r.backwards){
    x=.272+.112*flail-.064*brace+.152*drive
    y=-.18+.274*flail+(!support?.138:0)
    z=-.06+.357*flail
    y+=((skating?.039:.019)-shoulder.y-y)*brace
    z+=(.135+.025*sign*side-z)*brace
    pole.set(sign,0,.92)
  }else if(support){
    x=.223+.186*flail-.12*counter
    y=-.261+.274*flail-.095*counter
    z=-.24+.172*flail-.097*drive
    x+=(r.reach-x)*brace
    y+=((skating?.039:.019)-shoulder.y-y)*brace
    z+=(-.337+r.back*.31-z)*brace
    // Keep the supporting elbow out of the ribcage, above the surface.
    pole.set(sign*(1+.36*brace),-.23+.94*brace,.77-.42*brace)
  } else {
    x=.291+.13*flail+.026*roll+.063*counter+.137*drive
    y=-.176+.152*flail+f.armLift+.345*roll+.111*drive
    z=-.226+.113*flail+(.422+r.back)*roll+.375*drive
    pole.set(sign,-.32+.97*roll+1.22*drive,.671)
  }
  wrist.x+=(shoulder.x+sign*x-wrist.x)*weight
  wrist.y+=(shoulder.y+y-wrist.y)*weight
  wrist.z+=(shoulder.z+z-wrist.z)*weight
}
