import {clamp} from './shared.js'

// The physical event starts the recovery clock. Never restart a fall while
// sliding, or while the player still has a hand on the snow.
export const sources=['player','rail','post']
const durations=[2.34,2.63,2.18,2.83]
export function prepareImpact(p){
  p.reaction=null;p.safety=0
  p.impact=hit=>{
    if(!hit||p.done||p.safety>0||!p.run||p.run.wait>0||![2,3].includes(p.run.g.id))return false
    const strength=clamp(hit.strength)
    if(!(strength>=.105))return false
    const fall=strength>.47
    if(p.reaction&&(p.reaction.fall||!fall))return false
    const duration=fall?durations[p.i]+(strength-.47)*.54+(p.run.g.id===2?.21:0):.64+.33*strength+p.i*.048
    p.reaction={age:0,duration,other:Number.isInteger(hit.other)?hit.other:-1,side:hit.side<0?-1:1,strength,kind:sources.includes(hit.kind)?hit.kind:'player',fall}
    return true
  }
}
export function recover(p,dt){
  if(p.safety>0)p.safety-=dt
  const r=p.reaction
  if(!r)return
  r.age+=dt
  if(r.age>=r.duration){
    p.safety=r.fall?.59:.19
    p.reaction=null
  }
}
export function reportImpact(r){
  if(!r)return ''
  const progress=r.age/r.duration
  const reason=r.kind==='rail'?'碰到护栏':r.kind==='post'?'触碰旗杆':'选手相撞'
  const stage=!r.fall?(progress<.52?'失去平衡':'稳住重心'):progress<.14?'失去平衡':progress<.54?'倒地滑行':progress<.87?'撑地起身':'重新站稳'
  return reason+'  ·  '+stage
}
export function packImpact(p,a){
  const r=p.reaction
  a.push(p.person.root.rotation.z)
  if(r)a.push(r.age,r.duration,r.side,r.strength,sources.indexOf(r.kind),+r.fall,r.other??-1)
}
export function readImpact(b,lag){
  if(b.length!==22)return null
  return {age:Math.min(b[16],b[15]+Math.min(.085,lag)),duration:b[16],side:b[17],strength:b[18],kind:sources[b[19]],fall:b[20]===1,other:b[21]}
}
export function validImpact(a){
  if((a[7]!==2&&a[7]!==3)||Math.abs(a[14])>1.3)return false
  return a.length===15||a.length===22&&Number.isInteger(a[21])&&a[21]>=-1&&a[21]<=3&&a[16]>.2&&a[16]<4&&a[15]>=0&&a[15]<=a[16]+.002&&
    Math.abs(a[17])===1&&a[18]>=0&&a[18]<=1&&Number.isInteger(a[19])&&sources[a[19]]!==undefined&&(a[20]===0||a[20]===1)
}
