// Replay only bundled orders, never model output received from a URL. Both
// sides go through the same command validator and 20 Hz clock as a live duel.
import {createGame,command,step} from './sim.js'
import {orders} from './ai-tactics.js'
import classic from './match.json'
import cinema from './match-cinema.json'

export class Replay {
  #record
  constructor(match){
    this.match=match==='cinema'?'cinema':'classic'
    const record=this.#record=this.match==='cinema'?cinema:classic
    this.game=createGame(record.cfg)
    // Only the original duel predates squad spacing and suppression.
    if(record===classic)this.game.legacyDuel=true
    this.game.modelOpponent=true
    this.index=0
    this.paused=false
    this.latest={}
  }
  step(){
    const g=this.game,record=this.#record,turn=record.turns[this.index]
    if(turn&&turn.tick===g.tick){
      for(const [team,order] of turn.orders.entries()){
        const err=order.cmd&&command(g,team,order.cmd)
        this.latest[team?'red':'blue']=orders[order.action]
        if((err||'')!==(order.error||''))this.mismatch=true
      }
      this.index++
    }
    step(g,.05)
    if(g.winner!=null||g.tick>=record.result.tick){
      if(g.winner!==record.result.winner||g.tick!==record.result.tick||
        this.index!==record.turns.length||g.players.some((p,i)=>p.kills!==record.result.kills[i]))this.mismatch=true
      if(this.mismatch)this.paused=true
    }
  }
}
