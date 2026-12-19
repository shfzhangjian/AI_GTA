// Camera coordinates are unmirrored. A player's left arm is on the right.
// Normalize X and Y to the same scale (smoothed shoulder widths).
const visible=(p,limit=.36)=>p&&(p.visibility??1)>limit&&p.x>-.07&&p.x<1.07&&p.y>-.07&&p.y<1.07
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const lift=(a,b)=>a?.elbow!=null&&b?.elbow!=null?b.elbow-a.elbow:0

// Resolve a single outward stroke. A foreshortened arm often loses depth
// in the pose estimate as the wrist crosses the face.
function stroke(i,arms,base,flow,age,light,rest){
  const a=arms[i],b=base[i],other=arms[1-i],old=base[1-i]
  if(!b||age<42||a.y< -1.08||a.y>.45||b.y< -1.03||b.y>1.4)return 0
  if(flow&&flow[i]<.4)return 0
  const up=lift(a,b),forward=a.depth-b.depth
  const travel=dist(a,b),wrist=Math.hypot(a.u-b.u,a.v-b.v)
  const dx=Math.abs(a.x-b.x),dy=a.y-b.y
  const opposite=other&&old?dist(other,old):0
  const returning=flow&&flow.away[i]<flow[i]*.55
  const scale=clamp(age/250,1,1.45)*(light ? .76 : 1)
  const together=other&&old&&opposite>.14&&
    (Math.abs(a.u)<Math.abs(b.u)&&Math.abs(other.u)<Math.abs(old.u)||
     dy<-.1&&other.y-old.y<-.1)
  const bothLift=together&&lift(other,old)>up*.56
  // A real straight or hook brings one elbow up towards shoulder height.
  // The fist can start below the chin, and Z need not increase.
  const wide=wrist>.60
  const bentAcross=a.elbow!=null&&a.elbow<.3&&Math.abs(a.x-a.elbowX)>.66&&
    Math.abs(a.u)<.36&&b.raised&&forward<.10&&!wide
  const dropping=dy>0&&a.y>.20&&forward<-.22
  const liftingBoth=b.y>.45&&old?.y>.45&&other&&old.y-other.y>.2
  if(bentAcross||dropping||liftingBoth||a.y<-.5&&forward<-.2)return 0
  const opened=a.elbow-a.y<.46||dx>.48||up>.55&&forward>-.2
  const extension=!returning&&!bothLift&&opened&&
    a.elbow!=null&&b.elbow>.38&&a.elbow<.54&&up>.235*scale&&
    (wide||travel>opposite*.76||opposite<.23)&&
    (wrist>.14||up>.32||forward>.20)&&
    (up>.32||a.elbow<.4||a.y<.25)&&
    (wide||Math.abs(a.u)<.87||a.elbow<.30)&&
    (forward>-.4||dx>.43)
  // With a nearly stationary wrist, use a depth change relative to the
  // other arm. Do not let a simultaneous switch to high guard score.
  const drive=!returning&&(!flow||flow[i]>2.5||up>.18)&&
    forward>.26*scale&&a.depth>.68&&a.y>-.49&&opposite<.24&&(old||up>.18)&&
    (up>.075||forward>.39)&&up>-.06&&b.raised&&!together&&
    (!other||!old||forward>other.depth-old.depth+.12)
  // When the elbow is obscured, follow the actual wrist. Require motion
  // relative to BOTH the same shoulder and the body, excluding a torso turn.
  const single=!returning&&dx>.245*scale&&wrist>.165*scale&&travel>opposite*1.5&&
    (!flow||flow[i]>(light ? .65 : 1)&&flow[i]>flow[1-i]*1.14&&flow.rise[i]>(light ? 1 : 1.3))&&
    (!other||other.raised)&&b.raised&&a.y>-.46&&a.y<.28&&dy>-.20&&dy<.28&&
    up>-.07&&Math.abs(b.u)<.68&&opposite<.14&&!together&&
    (b.elbow==null||b.elbow>.36)&&Math.abs(a.u)<Math.abs(b.u)-.12&&
    (a.elbow==null||a.elbow<.85)&&Math.abs(a.u)<.35
  // For shorter straight punches, compare against this user's settled
  // guard. Two cues must agree, even if the video contrast is weak.
  let short=false
  if(rest&&b.raised&&a.raised&&other&&old&&!together&&opposite<.13&&
     !returning&&a.y<.3&&up>-.04&&dist(b,rest[i])<.12&&dist(other,rest[1-i])<.17){
    const from=rest[i]
    const inward=(i===0?1:-1)*(from.u-a.u)
    const raised=lift(a,from)
    const reach=a.depth-from.depth
    const range=light ? .75 : 1
    const cues=Number(inward>.14*range)+Number(raised>.145*range)+Number(reach>.19*range)
    short=cues>=2&&(dx>.09||up>.12||forward>.18)||
      inward>.22*range&&wrist>.17*range&&dx>.16*range&&Math.abs(dy)<.20
  }
  if(extension||drive||single||short){
    const score=Math.min(up,.7)*1.7+Math.min(.5,Math.max(0,forward))+
      Math.min(.65,travel)+Math.min(.45,wrist)
    return score+(extension ? .45 : 0)
  }
  return 0
}

// An occluded glove sometimes causes both shoulders to flip for one frame.
// Only use the image as fallback with a clear one-sided departure from rest.
function burst(flow,i){
  return flow&&flow[i]>10&&flow.rise[i]>Math.max(7,flow[i]*.35)&&
    flow.rise[i]>flow.rise[1-i]+3.5&&flow.away[i]>flow[i]*.7&&(flow[i]>flow[1-i]||flow.rise[i]>flow[i]*.5)
}

export class Motion {
  constructor(){this.reset();this.light=false}
  reset(){
    this.rest=null
    this.center=null
    this.width=0
    this.previous=-Infinity
    this.clearMoves()
  }
  clearMoves(){
    this.lock=[null,null]
    this.frames=[]
    this.lastPunch=-Infinity
    this.lastArm=[-Infinity,-Infinity]
    this.stillAt=null
    this.hold=null
  }
  calibrate(arms,ready,now,flow){
    if(!ready||now-this.lastPunch<400||this.lock.some(Boolean)){
      this.hold=null
      return
    }
    // Compare to the start of the hold to distinguish a slow arm sweep
    // from a natural resting position. Keep only two local arm records.
    const quiet=flow&&Math.max(...flow)<1.5
    const moved=this.hold&&arms.some((a,i)=>dist(a,this.hold.arms[i])>.13||
      Math.abs(lift(a,this.hold.arms[i]))>.16)
    if(!this.hold||moved&&!quiet){
      this.hold={t:now,arms}
    }else if(now-this.hold.t>=350){
      // The pose model can jitter even on a still camera frame. Use the
      // median position of each landmark instead of the last estimate.
      const recent=this.frames.filter(f=>f.t>=this.hold.t).map(f=>f.arms)
      this.rest=arms.map((a,i)=>{
        const ref={...a}
        for(const key of ['x','y','u','v','depth','elbow']){
          const values=[a[key],...recent.map(pair=>pair[i]?.[key])].filter(Number.isFinite)
          if(values.length)ref[key]=values.sort((x,y)=>x-y)[Math.floor(values.length/2)]
        }
        return ref
      })
      this.hold=null
    }
  }
  strike(i,now,a,base){
    this.lastPunch=this.lastArm[i]=now
    this.lock[i]={t:now,base,maxMove:dist(a,base),top:a.elbow,maxDepth:a.depth}
    this.frames=[]
    this.stillAt=null
    return i===0?-1:1
  }
  recovering(i,a,now){
    const lock=this.lock[i]
    if(!lock)return false
    const {base}=lock
    const moved=dist(a,base)
    lock.maxMove=Math.max(lock.maxMove,moved)
    lock.maxDepth=Math.max(lock.maxDepth,a.depth)
    if(a.elbow!=null)lock.top=Math.min(lock.top??Infinity,a.elbow)
    const returned=moved<Math.max(.12,lock.maxMove*.46)&&lift(a,base)<.16&&a.depth<base.depth+.19
    const folded=a.elbow!=null&&lock.top!=null&&a.elbow-lock.top>.24&&a.elbow>.36
    const pulled=lock.maxDepth-a.depth>.28&&a.depth<base.depth+.16&&
      (a.elbow==null||a.elbow>.34)
    // Never keep a hand disabled because its depth estimate drifted on return.
    const settled=now-lock.t>550&&a.raised&&a.elbow!=null&&a.elbow-a.y>.5&&a.elbow>.36
    if(now-lock.t>=130&&(returned||folded||pulled||settled||a.y>.65)){
      this.lock[i]=null
      for(const f of this.frames)f.arms[i]=null
    }
    return true
  }
  sample(p,ratio,now,world,pixels){
    if(now-this.previous>520)this.reset()
    if(!p||![0,11,12].every(i=>visible(p[i])))return {seen:false,reason:'让头和双肩进入画面'}
    const span=(p[11].x-p[12].x)*ratio
    if(span<=0||span<this.width*.50){
      const flow=this.center&&now-this.previous<300&&pixels?.(...this.center,now)
      const prev=this.frames.at(-1)
      if(flow&&prev&&now-this.lastPunch>210){
        const i=flow.rise[0]>flow.rise[1]?0:1
        const base=prev.arms[i]
        if(base?.raised&&!this.lock[i]&&now-this.lastArm[i]>340&&
            burst(flow,i)&&flow.away[i]>1.4*flow.away[1-i]){
          return {seen:true,punch:this.strike(i,now,base,base),guard:false,ready:false}
        }
      }
      return {seen:false,reason:'请正对镜头'}
    }
    if(span<.095&&!this.width)return {seen:false,reason:'向镜头靠近一点'}
    if(span/ratio>.78)return {seen:false,reason:'往后退一点'}
    this.previous=now
    this.width=this.width?this.width*.90+.10*span:span
    const width=this.width
    const cx=(p[11].x+p[12].x)/2,cy=(p[11].y+p[12].y)/2
    this.center=[cx,cy,width]
    const flow=pixels?.(...this.center,now)
    const arms=[0,1].map(i=>{
      const s=p[11+i],e=p[13+i],w=p[15+i]
      if(!visible(w,.25))return null
      const x=(w.x-s.x)*ratio/width,y=(w.y-s.y)/width
      const elbow=visible(e,.28)?(e.y-s.y)/width:null
      const depth=world?.[11+i]&&world?.[15+i]?(world[11+i].z-world[15+i].z)/.40:((s.z??0)-(w.z??0))*ratio/width
      const u=(w.x-cx)*ratio/width,v=(w.y-cy)/width
      const elbowX=elbow==null?null:(e.x-s.x)*ratio/width
      return {x,y,u,v,depth,elbow,elbowX,raised:y<.38&&y>-.99&&Math.abs(u)<.85}
    })
    const ready=arms.every(a=>a?.raised)
    const close=ready&&arms.every(a=>a.y<.15)&&Math.abs(arms[0].u-arms[1].u)<.86
    this.frames=this.frames.filter(f=>now-f.t<=360)
    let best=0,hand,base
    for(let i=0;i<2;i++){
      const a=arms[i]
      if(!a||this.recovering(i,a,now)||now-this.lastPunch<205||now-this.lastArm[i]<340)continue
      for(const f of this.frames){
        const b=f.arms[i]
        let score=stroke(i,arms,f.arms,flow,now-f.t,this.light,this.rest)
        if(!score&&b?.raised&&a.raised&&close&&burst(flow,i)&&b.elbow<.38&&
           (dist(a,b)>.09||lift(a,b)>.08||a.depth-b.depth>.10))score=.5
        if(now-this.lastPunch<440&&this.lock[1-i]&&b&&
           (a.elbow>.33||lift(a,b)<.36)&&!burst(flow,i))continue
        if(score>best){best=score;hand=i;base=b}
      }
    }
    const punch=best?this.strike(hand,now,arms[hand],base):0
    this.calibrate(arms,ready,now,flow)
    this.frames.push({arms,t:now})
    if(!close||now-this.lastPunch<210)this.stillAt=null
    else if(this.stillAt==null)this.stillAt=now
    const guard=this.stillAt!=null&&now-this.stillAt>=95&&!this.lock.some(Boolean)
    return {seen:true,ready,guard,punch,calibrated:!!this.rest,
      reason:arms.includes(null)?'让两只手腕都进入画面':'双拳举到脸旁，准备开战'}
  }
}
