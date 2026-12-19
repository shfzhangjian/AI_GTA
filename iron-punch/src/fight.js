export class Fight {
  constructor(event){
    Object.assign(this,{event,time:60,player:100,enemy:150,score:0,combo:0,maxCombo:0,hits:0,
      blocks:0,block:false,arm:1,side:0,toStrike:3.6,warn:0,shake:0,stun:0,attack:0,
      punch:0,punchTime:0,endTime:0,ended:false,lastHit:65,counter:0,strikes:0})
  }
  jab(dir){
    if(this.ended||this.punchTime>.135||this.attack>.6)return
    const gap=this.lastHit-this.time
    const alternate=dir!==this.side&&gap<1.9
    if(gap>2.1)this.combo=0
    this.combo++
    this.maxCombo=Math.max(this.combo,this.maxCombo)
    const counter=this.counter>0
    this.counter=0
    const damage=counter?15:this.warn?3:alternate?8:5
    this.hits++
    this.lastHit=this.time
    this.side=dir
    this.punchTime=.32
    this.block=false
    this.stun=.19
    this.shake=.09
    this.enemy=Math.max(this.enemy-damage,0)
    const points=damage*10+10*Math.min(10,this.combo-1)
    this.score+=points
    this.event('hit',dir,counter?'反击！':alternate?'连击 +'+points:'+'+points)
    if(!this.enemy)this.finish()
  }
  finish(){
    this.ended=true
    const ratio=this.player*1.5-this.enemy
    this.result=ratio>0?'win':ratio===0?'draw':'loss'
    if(this.result==='win')this.score+=Math.ceil(this.time)*10+this.player*3
    this.event('end')
  }
  tick(dt,guard){
    if(this.ended){this.endTime+=dt;this.punch=Math.max(0,this.punch-3*dt);this.shake=0;return}
    this.time=Math.max(0,this.time-dt)
    for(const key of ['shake','stun','counter','punchTime'])this[key]=Math.max(0,this[key]-dt)
    this.punch=Math.min(1,(.32-this.punchTime)*10,this.punchTime*6.5)
    this.block=guard&&this.punchTime<.135
    if(this.lastHit-this.time>2.1)this.combo=0
    const lead=this.enemy<65?.76:1.03
    this.toStrike-=dt
    if(!this.warn&&this.toStrike<=lead&&this.toStrike>0)this.event('warn')
    this.warn=this.toStrike<=lead&&this.toStrike>0?1:0
    this.attack=Math.max(0,1-Math.abs(this.toStrike)/.19)
    if(this.toStrike<=0&&!this.struck){
      this.struck=true
      if(this.block){
        this.blocks++;this.score+=60;this.counter=1.15;this.event('block',this.arm,'格挡 +60')
      }else{
        this.combo=0;this.shake=.19;this.player=Math.max(0,this.player-14);this.event('hurt',this.arm,'−14')
      }
    }
    if(this.toStrike<-.24){
      this.struck=false;this.arm*=-1
      this.toStrike=(this.enemy<65?2.1:2.85)+[0,.45,-.2,.28][this.strikes++%4]
    }
    if(this.player===0||this.time<=0)this.finish()
  }
}
