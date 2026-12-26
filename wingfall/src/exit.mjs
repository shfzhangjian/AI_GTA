// Aircraft coordinates. The rear lip is z=0 and the cabin is +z.
// Times are relative to final toe release. Units are seconds and metres.
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
const mix=(a,b,t)=>a+(b-a)*t
const {sin,cos,PI}=Math
const deck=z=>Math.min(.204,.08*z)
// Touch, position of the ankle, release. Strides shorten in time as
// the athlete gains momentum. Contacts stay inside the leg wing's span.
const left=[[-3,4.10,-1.432],[-1.10,3.21,-.901],[-.607,1.84,-.448],[-.184,.38,0]]
const right=[[-3,4.48,-1.718],[-1.396,3.85,-1.15],[-.847,2.53,-.671],[-.388,1.11,-.236]]
const path=[
  [-1.90,4.30,0],[-1.69,4.267,-.42],[-1.396,4.056,-1.23],[-1.10,3.45,-2.39],
  [-.847,2.786,-2.75],[-.607,2.093,-3.07],[-.388,1.375,-3.46],[-.184,.649,-3.56],[0,0,-3.52]
]
export function exitMotion(time){
  if(time<=-1.90)return {plank:4.3,rise:.204,sway:0,swing:0,beat:0,run:0}
  if(time>=0)return {plank:0,rise:0,sway:0,swing:0,beat:0,run:0}
  let j=1
  while(path[j][0]<time)j++
  const [a,x,v]=path[j-1],[b,y,w]=path[j],dt=b-a,t=(time-a)/dt
  const plank=mix(x,y,smooth(t))+dt*t*(1-t)*(v*(1-t)-w*t)
  const phase=PI*(j-3+t)
  const run=smooth((time+1.878)/.50)*(1-smooth((time+.198)/.198))
  const swing=run*cos(phase+.24)
  const beat=run*cos(2*phase+1.12)
  const sway=.043*run*cos(phase+2.18)
  const rise=deck(plank)+beat*.042-.028*smooth((time+1.89)/.18)*(1-smooth((time+1.69)/.29))
  return {plank,rise,sway,swing,beat,run}
}

// The trailing foot rises underneath the glutes before the leg reaches
// forward. A toe pivot maintains traction when the heel starts lifting.
export function footMotion(side,time){
  const steps=side===1?right:left
  let i=0
  while(i<steps.length-1&&steps[i+1][0]<=time)i++
  const [touch,z,off]=steps[i],next=steps[i+1]
  const duration=Math.min(.32,off-touch)
  const push=smooth((time-off+duration*.58)/(duration*.58))
  let target=z,lift=0,curl=push
  if(time>off&&next){
    const u=clamp((time-off)/(next[0]-off))
    const stride=.52+.48*smooth((time+1.7)/.49)
    const arc=sin(u*PI)
    target=mix(z,next[1],smooth(u))
    lift=(.183+.076*cos(u*PI))*arc*arc*stride
    curl=1-smooth((u-.22)/.69)+.255*arc
  }
  if(!next&&time>off){
    // Keep the foot ascending at release while the FK pose takes over.
    lift=Math.min(.32,(time-off)*.92)
    target-=Math.min(.35,(time-off)*1.83)
  }
  const pitch=-.07983*smooth((2.72-target)/.25)-.907*curl
  const toeZ=target-.203
  const height=deck(toeZ)-1.02+.002-.008*curl+lift
  return {pitch,z:toeZ+.177*sin(pitch)+.217*cos(pitch),y:height+.177*cos(pitch)-.217*sin(pitch)}
}
