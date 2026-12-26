import {stage,socialFrame,reactionRate,gestureEvent} from './celebration.js'
import {Match,playback,clamp,mix} from './match.js'
import {blocking,smooth} from './motions.js'
import {powered} from './teams.js'
import {heroes,cast,rescueMove} from './roster.js'
import {beats,matchup} from './pairs.js'

// Save the last skill even when the subsequent point extends beyond the ring buffer.
export function capture(match,theme,style,trial=false){
 const saved=match.peak&&match.peak.t===match.highlight?.e.t?match.peak:null
 const frames=saved?.frames??match.records
 const events=(saved?.events??match.events).filter(e=>e.t>=frames[0].t)
 const hits=events.filter(e=>e.kind==='hit')
 const hit=match.highlight?.e??hits.at(-1)
 if(!hit)return null
 const special=powered(hit.action)
 const before=(hit.duel?.move??hit.action)==='tandem'?(hit.duel?.type==='save'?2.73:2.17):hit.duel?1.55:trial?(rescueMove(hit.action)?.79:.94):blocking(hit.action)?1.68:special?1.37:1.22
 const after=trial?1.03:special?1.59:10
 return {frames,events,highlight:hit,hero:match.hero,theme,style,trial,ids:match.ids.slice(),wardrobe:match.wardrobe,
  start:Math.max(frames[0].t,hit.t-before),end:Math.min(frames.at(-1).t,hit.t+after)}
}

export function rollClip(clip){
 const reel={...clip,t:clip.start,frame:playback(clip.frames,clip.start),angle:0,paused:false}
 const h=clip.highlight,exitBall=playback(clip.frames,h.t+.22).ball
 reel.direction=exitBall.x>=h.at.x?1:-1
 return reel
}

export function reelRate(reel,bullet){
 const d=reel.t-reel.highlight.t
 if(!bullet)return 1
 if(reel.reaction)return reactionRate(reel.reaction,reel.t)
 if(!powered(reel.highlight.action))return mix(.26,.78,smooth(.18,.35,Math.abs(d)))
 const l=reel.frame.link,c=reel.frame.clash
 if(c&&Math.abs(c.at-reel.t)<.41)return mix(.142,.74,smooth(.04,.41,Math.abs(c.at-reel.t)))
 if(l&&Math.abs(l.start-reel.t)<.34)return mix(.34,.91,smooth(.04,.34,Math.abs(l.start-reel.t)))
 if(c&&reel.frame.cue&&Math.abs(reel.frame.cue.at-reel.t)<.22)return .3
 // Reach full extension in slow motion, then accelerate through the ball's flight.
 return mix(.185,.91,smooth(.038,d>0?.305:.43,Math.abs(d)))
}

// The showcase runs the real rally simulation, so trajectories, impact events and
// all four athletes match what happens in a game. It never touches the active match.
export function trySkill(hero,theme,style,mode='solo',mate,rivals,wardrobe){
 const combo=mode==='combo',versus=mode==='versus'
 const ids=cast(hero,mate,rivals)
 let target
 if(versus){
  const a=heroes[hero].skill
  const opponents=ids.slice(2)
  target=opponents.find(id=>beats(a).includes(heroes[id]))??opponents.find(id=>{
   const b=heroes[id].skill
   return matchup(a,b)||matchup(b,a)
  })
  if(target==null){
   target=heroes.findIndex((h,i)=>i!==ids[1]&&beats(a).includes(h))
   ids[2]=target
  }
 }
 for(let retry=0;retry<5;retry++){
  const m=new Match({hero,easy:true,assist:true,bullet:false,solo:!versus,mate:ids[1],rivals:ids.slice(2),wardrobe})
  if(combo){m.duo[0]=100;m.combine()}
  else{
   if(versus){
    m.charge=[0,-1000,-1000,-1000]
    m.charge[ids.indexOf(target)]=100
   }
   m.meter=100;m.power()
  }
  m.hit()
  const success=()=>combo?m.pairs[0]:versus?m.highlight?.e.duel:m.specials
  for(let i=0;i<2400&&!m.done;i++){
   if(m.focusWindow&&m.clash.at-m.t<=.096)m.focus()
   if(m.input&&m.input.quality==null&&m.left<=.119&&!powered(m.input.action))m.hit()
   m.tick(1/120)
   if(success()&&m.t-m.highlight.e.t>1.12)break
  }
  if(success())return capture(m,theme,style,true)
 }
 return null
}

// The partner viewer uses exactly the same poses and cuts as a scored point.
export function tryReaction(ids,theme,wardrobe,loss){
 const [hero,mate]=ids
 const scene=new Match({hero,mate,rivals:ids.slice(2),wardrobe})
 const h=stage([hero,mate],loss,ids.slice(0,2).map(i=>heroes[i].light))
 const frames=[]
 for(let i=0;i<=Math.ceil(h.end*90);i++){
  const t=Math.min(h.end,i/90),pair=socialFrame(h,t)
  const p=scene.p.map((a,k)=>({...a,time:t,...pair[k]}))
  frames.push({t,p,rot:0,ball:{x:0,y:.11,z:-2}})
 }
 return {frames,ids,hero,theme,style:wardrobe[hero],wardrobe,trial:true,reaction:h,
  highlight:{i:0,action:'five',t:h.at,at:{x:h.x,y:1.63,z:h.z}},start:0,end:h.end,events:h.steps.map(s=>gestureEvent(h,s))}
}
