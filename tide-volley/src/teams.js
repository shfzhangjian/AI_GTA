import {pairing,matchup} from './pairs.js'
import {heroes,cast,isSpecial,rescueMove} from './roster.js'
import {moves,attacking} from './motions.js'

export const linked=a=>a==='relay'||a==='tandem'
export const powered=a=>linked(a)||isSpecial(a)
export const finishShot=a=>attacking(a)&&powered(a)
export const outcomeNames={break:'破拦直下',counter:'迎面反压',save:'绝境救起'}
const cap=n=>Math.min(100,n)

export class TeamPlay{
 initTeams(){
  this.ids=cast(this.hero,this.opts.mate,this.opts.rivals)
  this.lineup=this.ids.map(id=>heroes[id])
  this.combos=[pairing(...this.ids),pairing(...this.ids.slice(2))]
  this.wardrobe=this.opts.wardrobe?.slice()
  this.charge=[0,21,18,18]
  this.duo=[28,0];this.paired=false
  this.casts=[0,0,0,0];this.pairs=[0,0];this.duels=[0,0]
 }
 resetTeams(){
  this.lastSkill=null;this._link=null;this._clash=null
  this.spent=new Set();this.hotAt=-100
  this.highlight=null
 }
 // Cast slot order always follows the active home model and team jerseys.
 ready(i,skill){
  if(!this.lineup[i]||this.lineup[i].skill!==skill)return false
  if(i===0)return this.armed&&this.meter>=100
  return !this.opts.solo&&this.charge[i]>=100&&!this.spent.has(i)
 }
 readyHitter(i){
  return attacking(this.lineup[i].skill)&&this.ready(i,this.lineup[i].skill)
 }
 school(i,move){
  return move==='tandem'?this.combos[i>>1].school:move
 }
 get link(){
  const l=this._link
  return l&&this.t>l.start-.59&&this.t<l.at+1.22?l:null
 }
 get clash(){
  const c=this._clash
  return c&&this.t>c.at-.76&&this.t<c.at+.92?c:null
 }
 get focusWindow(){
  const c=this.clash
  return !!(c&&!c.resolved&&c.boost==null&&this.t>=c.at-.33&&this.t<c.at)
 }
 focus(){
  if(!this.focusWindow)return false
  const c=this.clash
  c.boost=Math.max(.24,1-Math.abs(c.at-this.t-.081)/.335)
  return true
 }
 get specialCue(){
  let nearest
  for(let i=0;i<4;i++){
   const q=this.p[i].plan
   if(!q||!powered(q.action)||q.at<this.t||q.at-this.t>.9||nearest&&nearest.at<=q.at)continue
   nearest={i,action:q.action,at:q.at,anchor:q.anchor}
  }
  const recent=this.lastSkill
  if(recent&&this.t-recent.at<.155)return recent
  if(nearest)return nearest
  if(recent&&this.t-recent.at<(rescueMove(recent.action)?1.17:.93))return recent
  return null
 }
 combine(){
  if(this.duo[0]<100||this.done||this.state==='point')return false
  if(this.paired)return true
  if(this.p[0].plan&&isSpecial(this.p[0].plan.action)&&this.p[0].plan.at>this.t)return false
  this.paired=true;this.armed=false
  const f=this.flight
  if(f&&f.i<2&&moves[f.action].group===3&&this.left>.58&&f.attacker!=null&&this.state==='flight'){
   const at=this.t+this.left
   const end={...f.end,y:moves.relay.height+moves.relay.offset[1]}
   const setter=f.i,attacker=f.attacker
   const pass=this.fly(setter,'relay',end,this.left,Math.PI+Math.sign(end.x)*.65)
   pass.attacker=attacker
   this.openLink(setter,attacker,at,end)
  }
  return true
 }
 wantsLink(team){
  if(!team)return this.paired
  return !this.opts.solo&&this.duo[team]>=100&&!this.spent.has('enemyLink')
 }
 openLink(setter,attacker,start,from){
  const team=attacker>>1,side=team?-1:1
  const combo=this.combos[team]
  const x=(attacker%2?1:-1)*combo.wing
  const to={x,y:moves.tandem.height+moves.tandem.offset[1],z:side*[.86,.83,.91,1.05,.76,.96,.89][combo.style]}
  this._link={combo,start,at:start+combo.period,from:{...from},to,attacker,setter,
   colors:[this.lineup[setter].light,this.lineup[attacker].color]}
 }
 planDuel(attack,defense,type,at,point,move){
  if(!finishShot(move))return
  const previous=this._clash
  const guard=this.lineup[defense].skill,school=this.school(attack,move)
  const edge=matchup(school,guard)
  this._clash={attack,defense,type,edge,school,guard,at,point:{...point},move,outcome:type==='save'?'save':'counter',
   boost:previous&&!previous.resolved&&previous.attack===attack&&previous.defense===defense?previous.boost:null,
   colors:[this.lineup[attack].color,this.lineup[defense].color]}
 }
 settleDuel(point){
  const c=this._clash
  if(!c||c.resolved)return null
  // Apply the timing bonus to the human team, on attack or defense.
  // Difficulty changes the opposing team's assist, not the impact position.
  const playerAttacks=c.attack<2
  const strength=c.move==='tandem'?1.16:1.075
  const defense=c.type==='save'?1.105:1.115
  const timing=(c.boost||0)*.465
  const advantage=strength-defense+.125*c.edge+(playerAttacks?1:-1)*(timing-(this.opts.easy?.158:.213))
  c.outcome=advantage>0?'break':c.type==='block'?'counter':'save'
  c.point={...point};c.at=this.t;c.resolved=true
  this.duels[(advantage>0?c.attack:c.defense)>>1]++
  return c.outcome
 }
 reward(i,action,perfect){
  const team=i>>1,special=isSpecial(action)
  const pair=action==='tandem'
  if(!this.opts.solo){
   for(let j=1;j<4;j++){
    if(j===i&&special)continue
    this.charge[j]=cap(this.charge[j]+(i===j?24:6))
   }
   if(!linked(action))this.duo[team]=cap(this.duo[team]+(perfect?34:servingPoints(action)))
  }
  if(special){
   if(i){this.charge[i]=0;this.spent.add(i)}
   this.casts[i]++
  }
  if(pair){
   this.duo[team]=0;this.pairs[team]++
   if(team)this.spent.add('enemyLink')
   else this.paired=false
  }
  if(powered(action)){
   this.hotAt=this.t
   this.lastSkill={i,action,at:this.t,anchor:{...this.ball}}
  }
 }
 rememberHighlight(e){
  if(linked(e.action))e.combo=this.combos[e.i>>1]
  const clash=this._clash
  const duel=clash?.resolved&&Math.abs(clash.at-e.t)<.006?clash:null
  if(duel)e.duel={...duel}
  const rank=duel?5:e.action==='tandem'?4:isSpecial(e.action)?(e.i===0?3:2):0
  if(rank&&(this.highlight?.rank??0)<=rank){
   this.highlight={e,rank}
   this.peak=null
  }
 }
}
function servingPoints(action){
 return [12,16,27,24,22,29][moves[action].group]??15
}
