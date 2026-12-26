import {setupDrill} from './interior-drill.js'
import {fieldOrder} from './field-ui.js'
import {useShelter} from './urban-ui.js'
import {trackQuartet} from './quartet-ui.js'
import {takeSeat,rideUpdate,landingTeam} from './boarding.js'
import {AiUI} from './ai-ui.js'
import {Commander} from './ai-control.js'
import {Director} from './director.js'
import {Replay} from './replay.js'
import {Audience} from './audience.js'
import {supply,captureRegion} from './campaign.js'
import {createGame,snapshot,command,step,DEFS,TECH,buildError} from './sim.js'
import {firstUnit} from './scenarios.js'
import {shorePoint} from './islands.js'
import {createMap,coastZ,MAX_MAP} from './maps.js'
import {openingView,homeView,toggleView,frameGroup,battleView} from './command-view.js'
import {World} from './world.js'
import {Hud,$} from './hud.js'
import {Dialog} from './dialog.js'
import {Session,hosted,pages} from './network.js'
import {scanInvitation,invitation} from './scan.js'
import {bridge} from './bridge.js'
import {major,oceanMap} from './scale.js'
import {bindVoice} from './voice.js'
import {bind} from './input.js'
import {audible,setSound,sound,ambience} from './audio.js'

class Game{
  constructor(){
    this.world=new World($('game'))
    this.hud=new Hud(this)
    this.dialog=new Dialog(this)
    this.bridge=bridge(this)
    bind(this)
    bindVoice(this)
    const startMap=new URLSearchParams(location.search).get('map')
    if(/^\d{1,2}$/.test(startMap)&&+startMap<=MAX_MAP)this.dialog.config.mapId=Number(startMap)
    if(new URLSearchParams(location.search).get('side')==='red')this.dialog.config.playerTeam=1
    const mode=new URLSearchParams(location.search).get('mode')
    if(mode==='breach'&&!location.hash){this.dialog.config.mapId=9;this.dialog.config.drill=true}
    if(mode==='defense'||this.dialog.config.mapId===22)this.dialog.config.defense=true
    this.solo(this.dialog.config,mode==='defense'||this.dialog.config.mapId===22)
    delete this.dialog.config.drill
    this.director=new Director(this)
    this.audience=new Audience(this)
    this.ai=new Commander(this)
    this.aiUI=new AiUI(this,this.ai)
    if(mode==='replay'&&!location.hash)this.startReplay(new URLSearchParams(location.search).get('match'))
    if(mode==='ai'||mode==='duel'){
      if(mode==='duel')this.ai.settings.side='duel'
      this.dialog.setup(false)
      this.aiUI.settings()
    }
    if(mode==='earth')this.dialog.earth(startMap==null?7:Number(startMap))
    if(mode==='city'&&this.state.quartet&&!location.hash)this.action('tour')
    this.lastTime=performance.now()
    $('loading').hidden=true;$('hud').hidden=false
    const invite=()=>{
      const watch=invitation(location.href,'watch')
      if(watch&&pages)return this.audience.join(watch)
      const room=invitation(location.href)
      if(room&&(pages||hosted)&&!this.network&&!this.net?.token){
        this.dialog.setup(true,room)
        this.dialog.joinCode=room
      }else if(pages&&!this.network&&mode==='online')this.dialog.setup(true)
    }
    invite()
    window.addEventListener('hashchange',invite)
    requestAnimationFrame(t=>this.frame(t))
  }
  startReplay(match=this.replay?.match){
    this.ai.disconnect()
    this.disconnect()
    this.spectator=true
    this.replay=new Replay(match)
    this.local=this.replay.game
    this.live=true
    this.begin(this.local.map,0,snapshot(this.local))
    this.audience.sync()
  }
  shareWatch(){this.audience.share()}
  get observing(){return !!(this.spectator||this.ai?.duel)}
  get player(){return this.state.players[this.team]}
  get own(){return this.state.entities.filter(e=>e.team===this.team)}
  get chosen(){return this.ids.map(id=>this.world.units.get(id)?.e).filter(Boolean)}
  get mobileArmy(){return this.chosen.filter(e=>!DEFS[e.kind].building)}
  get base(){return this.own.find(e=>e.kind==='hq')}
  solo(config,live=true){
    this.disconnect()
    this.current={...config,edits:config.edits.slice()}
    const playerTeam=config.mapId>=9&&!config.defense&&!config.campaign&&config.playerTeam===1?1:0
    const races=[config.race,config.computer]
    this.local=createGame({...config,ai:true,playerTeam,races:playerTeam?races.reverse():races})
    if(config.campaign)this.local.players[0].credits+=supply(config.mapId)
    this.territory=null
    this.live=live
    const lead=config.drill&&setupDrill(this.local,playerTeam)
    this.begin(this.local.map,playerTeam,snapshot(this.local))
    if(lead){
      this.select([lead])
      this.locate(this.chosen[0],.68)
      this.world.enter(this.chosen[0])
      this.hud.sync();this.hud.mode()
      $('drill-start').hidden=false
      this.live=false
    }
  }
  begin(map,team,state){
    this.director?.stop()
    this.closeVoice()
    this.dialog.close()
    this.stopInput()
    this.cinema=false;document.body.classList.remove('cinema','city-tour')
    this.endAt=0;this.groups={};this.state=state;this.team=team
    $('drill-start').hidden=$('field-panel').hidden=true
    this.attack=false;this.bombard=false;this.build=null;this.place=null;this.lost=false
    this.hover=null;this.alertAt=-20;this.medAt=-18
    this.accumulator=0;this.lastTime=0;this.syncAt=0
    this.beachViewUntil=0
    this.world.reset(map,team,state)
    this.bridge.reset()
    this.ids=this.base?[this.base.id]:[]
    if(!state.defense&&map.scenario){
      const first=firstUnit(map.scenario,this.own,team)
      if(first)this.ids=[first.id]
    }else if(!state.defense&&map.id>=7){
      const ship=this.own.find(u=>u.kind==='carrier')
      if(ship)this.ids=[ship.id]
    }
    openingView(this.world,this.network)
    this.world.opening={...this.world.view}
    this.viewTools()
    this.rate=1
    this.followFront=!!state.quartet&&!this.network&&!this.observing
    this.frontShot=null
    $('ledger').hidden=true
    this.hud.reset();this.hud.mode()
    this.ai?.newMatch()
  }
  disconnect(){
    this.net?.close();this.net=null;this.network=false;this.lost=false
  }
  scan(){
    scanInvitation((code,watch)=>{
      if(watch)return this.audience.join(code)
      this.dialog.joinCode=code
      this.dialog.setup(true,code)
    })
  }
  connect(msg){
    this.disconnect()
    const session=this.net=new Session(m=>{
      if(session!==this.net)return
      const net=this.net
      if(m.type==='seat'&&!this.network&&net.id===0&&!msg.mode)this.dialog.lobby()
      if(m.type==='lobby'&&!this.network){
        this.lost=false
        this.dialog.lobby(m)
      }
      if(m.type==='error'||m.type==='notice'){
        if(m.type==='error')this.dialog.pending(false)
        if($('status'))$('status').textContent=m.reason
        else this.hud.flash(m.reason)
      }
      if(m.type==='start'){
        if(!this.network){
          this.network=true;this.live=true
          const {mapId,seed,edits}=m.config
          this.begin(createMap(mapId,seed,edits),net.team,m.state)
          this.hud.flash(m.state.quartet?(net.team?'列岛守备军 · 坚守 24 分钟或摧毁敌方指挥中心':'联合舰队 · 夺取四处滩头，再派步兵攻占指挥中心'):net.mode==='coop'?'合作守塔 · 和队友守住六波攻势':(this.team?'红方':'蓝方')+'已就位，摧毁敌方指挥中心')
        }else{
          this.lost=false;this.closeVoice()
          this.dialog.close();this.update(m.state)
        }
      }
      if(m.type==='tick')this.update(m.state)
      if(m.type==='roster')this.hud.flash('有玩家退出 · 剩余 '+m.players.length+' 人')
      if(m.type==='disconnected'||m.type==='retry'){
        this.lost=true
        this.dialog.interrupted((m.type==='retry'?'正在尝试重新连接房主':'有玩家掉线，战斗暂停')+'，最多等待 45 秒。')
      }
      if(m.type==='end'&&(!this.network||this.state.winner==null)){this.lost=true;this.dialog.interrupted(m.reason,true)}
    })
    session.connect(msg)
  }
  issue(cmd){
    if(this.observing||this.lost||this.state.winner!=null)return false
    this.live=true
    if(this.network)this.net.send(cmd)
    else{
      const err=command(this.local,this.team,cmd)
      if(err){this.hud.flash(err);return false}
      if(cmd.type!=='control')this.update(snapshot(this.local))
    }
    this.syncAt=0
    return true
  }
  update(s){
    const w=this.world,old=this.state;this.state=s
    w.accept(s);this.bridge.events(s)
    this.director?.observe(s)
    this.audience?.observe(s)
    rideUpdate(this)
    if(s.quartet)trackQuartet(this)
    this.ids=this.ids.filter(id=>this.available(id))
    if(w.view.fps&&!this.director.active&&!this.available(w.view.fps)&&!(w.passenger&&w.units.has(w.view.fps))){
      const injured=w.units.has(w.view.fps),occupied=w.units.get(w.view.fps)?.e.pilot!=null
      this.stopInput();w.leave();this.hud.mode()
      if(document.pointerLockElement)document.exitPointerLock()
      this.hud.flash(occupied?'队友已接管此单位':injured?'受伤或参与救援，已交还控制权':'所控单位已阵亡，已返回指挥视角')
    }
    if(!this.observing)for(const e of s.events){
      if(e.type==='deckDisabled')this.hud.flash(e.team===this.team?'航母甲板受损 · 暂停起降，立即维修':'敌航母甲板受损 · 已暂停起降',3400)
      if(e.type==='deckReady'&&e.team===this.team)this.hud.flash('甲板已修复 · 恢复起降')
      if(e.type==='reinforce'&&e.team===this.team){
        this.hud.flash('第 '+e.wave+' 批增援已到达 · '+e.count+' 个单位',3200)
        this.bridge.call('Ready',2)
      }
      if(e.type==='wave')this.hud.flash('第 '+e.wave+' 波来袭'+(e.boss?' · 重装首领出现':''),1700)
      if(e.type==='waveClear')this.hud.flash('第 '+e.wave+' 波已清除 · 守军获得 '+e.reward+' 晶矿')
      if(e.team===this.team){
        if(e.type==='downed'&&!w.view.fps&&s.time-this.medAt>22){
          this.medAt=s.time
          this.hud.flash('有伤员 · 就近救治中',1500)
        }
        if(e.type==='researched')this.hud.flash(TECH[e.key].name+' 已升至 '+this.player.tech[e.key]+' 级')
        if(e.type==='spawn'||e.type==='built')this.hud.flash(DEFS[e.kind].name+' 已就绪',1600)
      }else if(e.type==='shot'&&s.time-this.alertAt>12&&DEFS[w.units.get(e.target)?.e.kind]?.building){
        this.alertAt=s.time;this.hud.flash(w.view.fps?'基地遭到攻击，按 F 返回指挥':'基地遭到攻击，按空格返回')
      }
    }
    if(w.closeup){
      if(w.closeup.city||w.units.has(w.closeup.id))w.closeup.lostAt=null
      else if(DEFS[w.closeup.kind].air)this.action('cinema')
      else w.closeup.lostAt??=s.time
      if(w.closeup&&(s.winner!=null||w.closeup.lostAt!=null&&s.time-w.closeup.lostAt>14.5))this.action('cinema')
    }
    if(s.winner!=null&&old.winner==null){
      if(!this.observing&&!this.network&&this.current.campaign&&s.winner===this.team)this.territory=captureRegion(w.map.id)
      if(document.pointerLockElement)document.exitPointerLock()
      if(w.view.fps&&!this.director.active)w.leave()
      this.hud.mode();if(!this.observing)this.endAt=performance.now()+1450
    }
  }
  available(id){
    const u=this.world.units.get(id)?.e
    return u?.team===this.team&&!u.wave&&!u.airbridge&&!u.operator&&!u.down&&!u.evac&&(!this.network||u.pilot==null||u.pilot===this.net.id)
  }
  pilot(kind){
    const w=this.world,wasPiloting=w.view.fps
    if(DEFS[kind].naval&&!oceanMap(w.map.id))return this.hud.flash('请切换到深蓝海峡或海岸战场')
    const list=this.own.filter(u=>u.kind===kind&&this.available(u.id))
    if(!list.length&&this.own.some(u=>u.kind===kind&&u.pilot!=null))return this.hud.flash('队友正在驾驶'+DEFS[kind].name)
    if(!list.length){this.hud.tab(DEFS[kind].naval?'fleet':'air');return this.hud.flash('请先生产'+DEFS[kind].name)}
    if(w.view.fps)this.action('fps')
    if(kind==='landing'&&list.length>1){
      const index=list.findIndex(e=>e.id===wasPiloting)
      const next=list[(index+1)%list.length]
      this.select([next.id]);this.action('fps')
      return
    }
    const u=list.find(e=>e.deck==='parked')||list.sort((a,b)=>Math.hypot(a.x-w.view.x,a.z-w.view.z)-Math.hypot(b.x-w.view.x,b.z-w.view.z))[0]
    this.select([u.id]);this.action('fps')
  }
  select(ids,add=false){
    if(this.observing)return
    ids=ids.filter(id=>this.available(id))
    this.cancel()
    if(add){
      for(const id of ids){
        const idx=this.ids.indexOf(id)
        if(idx!==-1)this.ids.splice(idx,1)
        else this.ids.push(id)
      }
    }else this.ids=ids
    this.hover=null
    this.live=true
    const u=this.chosen[0]
    if(u&&ids.length===1){
      if(u.naval||u.kind==='dock')this.hud.tab('fleet')
      else if(u.kind==='airfield'||u.air)this.hud.tab('air')
      else if(u.kind==='lab')this.hud.tab('research')
      else if(u.kind==='factory'||u.kind==='hq')this.hud.tab('train')
    }
    this.hud.sync()
    sound('click',.42)
  }
  cancel(){
    this.attack=false;this.bombard=false;this.build=null;this.place=null;this.world.ghost()
    this.hud.mode()
  }
  viewTools(){
    const b=$('command-view')
    b.setAttribute('aria-pressed',String(this.world.classic))
    b.querySelector('span').textContent=this.world.classic?'经典比例':'原比例'
  }
  locate(u,zoom){
    const w=this.world
    w.view.zoom=zoom??Math.min(1.6,Math.max(.06,23/Math.max(16,DEFS[u.kind].length||12)))
    w.focus(u.x,u.z-(u.y||0)*1.19)
    w.lens()
  }
  coast(p){
    if(this.build==='dock'){
      if(this.world.map.geo)return shorePoint(this.world.map,p)
      const z=coastZ(this.world.map,p.x)
      if(Number.isFinite(z))p.z=z+10
    }
    return p
  }
  action(id,wave){
    if(this.observing&&!['in','out','base','sound','view','battle'].includes(id))return
    if(this.observing&&id!=='sound')this.audience.manual()
    const w=this.world,c=this.chosen
    if((w.passenger||w.onRamp)&&['special','launch','torpedo','chase','deck'].includes(id))return
    if(id==='begin-drill'){
      $('drill-start').hidden=true
      if(matchMedia('(pointer:fine)').matches){
        try{w.canvas.requestPointerLock?.()?.catch(()=>{})}catch{}
      }
      this.live=true
      return
    }
    if(fieldOrder(this,id))return
    switch(id){
      case 'garrison':useShelter(this);break
      case 'view':
        if(!w.view.fps){toggleView(w,this.network);this.viewTools()}
        break
      case 'battle':
        if(!w.view.fps)battleView(w,this.observing?[]:c)
        break
      case 'wave':if(this.issue({type:'nextWave'}))this.action('front');break
      case 'front':{
        const d=this.state.defense
        const h=this.state.entities.find(u=>u.team===0&&u.kind==='hq')
        if(!d||!h)break
        const attackers=this.state.entities.filter(u=>u.wave&&!u.down)
        const p=attackers.find(e=>e.boss)||attackers[0]||d
        const scale=Math.min(.056,w.width*w.view.zoom/(Math.abs(h.x-p.x)+205),w.depth*w.view.zoom/(Math.abs(h.z-p.z)+250))
        this.locate({x:(p.x+h.x)/2,z:(p.z+h.z)/2},scale)
        break
      }
      case 'rate':
        if(!this.network&&!w.view.fps){this.rate=({1:3,3:10,10:30})[this.rate]||1;this.live=true;this.hud.sync()}
        break
      case 'economy':$('ledger').hidden=!$('ledger').hidden;this.hud.sync();break
      case 'dock':case 'mine':case 'hauler':case 'drone':case 'usv':case 'jammer':{
        const list=this.own.filter(e=>e.kind===id&&this.available(e.id))
        const u=list[(list.findIndex(e=>e.id===c[0]?.id)+1)%list.length]
        if(!u){this.produce(id);break}
        this.select([u.id]);this.locate(u,({mine:.47,hauler:.86,dock:.123,usv:.33,drone:1,jammer:.29})[id])
        break
      }
      case 'voice':this.voice();break
      case 'carrier':case 'destroyer':case 'submarine':case 'landing':case 'fighter':case 'heli':case 'bomber':this.pilot(id);break
      case 'launch':case 'torpedo':{
        const u=w.units.get(w.view.fps)?.e
        if(u&&(u.air||major(u)))this.issue({type:id,id:u.id,yaw:w.view.yaw,pitch:w.view.up})
        break
      }
      case 'beach':{
        const beach=w.map.scenario?.beaches?.[1-landingTeam(this)]
        if(this.live&&beach){
          this.locate(beach,.21)
          this.beachViewUntil=this.state.time+5
        }
        this.live=true;this.hud.sync()
        break
      }
      case 'flotilla':{
        const ship=this.state.entities.find(e=>e.assault===wave&&e.team===landingTeam(this))
        if(!ship)break
        this.live=true
        if(ship.team===this.team)this.select([ship.id])
        frameGroup(w,[ship])
        // Show the entire steel ramp and enough ground for the first troops.
        w.focus(ship.x*.62+ship.shoreX*.38,ship.z*.62+ship.shoreZ*.38)
        break
      }
      case 'marine':
        if(!w.view.fps)takeSeat(this,c[0])
        break
      case 'special':case 'deck':{
        const unit=w.units.get(w.view.fps)?.e||c[0]
        if(!unit)return
        if(this.issue({type:id,id:unit.id})){this.hud.sync();this.hud.mode()}
        break
      }
      case 'embark':{
        const jet=this.own.find(e=>e.carrier===c[0]?.id&&e.deck==='parked')
        if(jet){this.select([jet.id]);this.action('fps')}
        else this.produce('fighter')
        break
      }
      case 'flare':if(w.units.get(w.view.fps)?.e.air)this.issue({type:'flare',id:w.view.fps});break
      case 'theater':if(w.map.scenario&&!w.view.fps)this.dialog.theater();break
      case 'setup':case 'lan':this.dialog.setup(id==='lan');break
      case 'pause':if(!this.network)this.dialog.settings(true);break
      case 'settings':this.dialog.settings();break
      case 'tour':
        if(!this.cinema&&this.state.quartet&&!w.view.fps){
          this.stopInput();this.cancel()
          w.tour()
          document.body.classList.add('city-tour')
          this.action('cinema')
        }
        break
      case 'next-place':
        if(w.closeup?.city){
          w.closeup.index+=1+Math.floor((w.clock-w.closeup.time)/8)
          w.closeup.time=w.clock
        }
        break
      case 'closeup':
        if(!w.view.fps&&!this.cinema&&c.length===1&&(c[0].naval||c[0].air||c[0].kind==='missile')){
          this.stopInput();this.cancel();this.live=true
          w.followUnit(c[0])
          this.action('cinema')
        }
        break
      case 'cinema':
        this.cinema=!this.cinema
        if(!this.cinema){
          document.body.classList.remove('city-tour')
          w.endCloseup()
        }
        document.body.classList.toggle('cinema',this.cinema)
        break
      case 'sound':setSound(!audible());this.hud.sound();break
      case 'in':case 'out':w.zoom(id==='in'?1.6:1/1.6);break
      case 'all':this.select(this.own.filter(e=>!DEFS[e.kind].building&&e.kind!=='hauler').map(e=>e.id));break
      case 'base':
        if(this.base){homeView(w,this.base);this.select([this.base.id])}
        break
      case 'focus':{
        const u=c[0]||this.base
        if(u){
          if(c.length>1||w.classic)frameGroup(w,c.length?c:[u])
          else this.locate(u)
          if(!c.length)this.select([u.id])
        }
        break
      }
      case 'bombard':
        if(this.bombard){this.cancel();break}
        if(!this.mobileArmy.some(e=>e.kind==='missile')){
          const trucks=this.own.filter(e=>e.kind==='missile')
          if(!trucks.length)return this.hud.flash('请先生产巡航导弹车')
          this.select(trucks.map(e=>e.id))
          this.action('focus')
        }
        this.cancel();this.bombard=true;this.hud.mode();break
      case 'attack':
        if(this.attack){this.cancel();return}
        if(!this.mobileArmy.length)this.action('all')
        if(!this.mobileArmy.length)return this.hud.flash('请先生产部队')
        this.cancel();this.attack=true;this.hud.mode();break
      case 'cancel':this.cancel();break
      case 'stop':this.cancel();if(this.issue({type:'stop',ids:this.ids}))this.hud.flash('已下达驻守指令',1200);break
      case 'repair':{
        const hurt=c.filter(u=>u.hp<u.maxHp)
        if(this.issue({type:'repair',ids:c.length?this.ids:[this.base?.id]}))this.hud.flash(hurt.some(u=>!u.repairing)?'开始维修':'已停止维修')
        break
      }
      case 'chase':
        if(w.units.get(w.view.fps)?.e.kind==='missile'||w.units.get(w.view.fps)?.e.air||major(w.units.get(w.view.fps)?.e)){
          w.track=!w.track
          $('chase').classList.toggle('active',w.track)
        }
        break
      case 'fps':
        this.stopInput();this.cancel()
        if(w.view.fps){
          const uid=w.view.fps,unit=w.units.get(uid)?.e,passive=w.passenger||w.onRamp
          if(document.pointerLockElement)document.exitPointerLock()
          w.leave()
          if(unit&&!w.classic)this.locate(unit)
          if(!passive)this.issue({type:'release',id:uid})
          this.select([uid])
        }else{
          const army=this.mobileArmy.length?this.mobileArmy:this.own.filter(e=>!DEFS[e.kind].building&&this.available(e.id))
          if(army.length&&army.every(u=>!DEFS[u.kind].damage||['usv','drone'].includes(u.kind)))return this.hud.flash('无人装备与运输车仅支持指挥视角')
          this.rate=1
          const score=e=>Math.hypot(e.x-w.view.x,e.z-w.view.z)+(e.kind==='tank'?0:e.kind==='boat'&&w.view.z>26?-11:6)
          const u=army.filter(u=>DEFS[u.kind].damage&&u.kind!=="usv").sort((a,b)=>score(a)-score(b))[0]
          if(!u){this.hud.flash('请先生产作战单位');return}
          if(u.loadingUntil>this.state.time)return this.hud.flash('正在登船，请等待跳板收起')
          this.select([u.id]);w.enter(u);this.lastControl=0;this.hud.sync()
          if(this.network&&!w.onRamp)this.issue({type:'control',id:u.id,dx:0,dz:0,yaw:w.view.yaw,pitch:w.view.up})
          if(matchMedia('(pointer:fine)').matches&&w.canvas.requestPointerLock){
            try{w.canvas.requestPointerLock()?.catch(()=>{})}catch{}
          }
        }
        this.hud.mode()
        break
    }
  }
  order(pos,target){
    if(this.observing)return
    const ids=this.ids,u=this.chosen[0]
    if(this.bombard){
      if(this.issue({type:'bombard',ids,x:pos.x,z:pos.z})){
        this.hud.ping(pos,true);this.cancel()
      }
      return
    }
    if(!this.attack&&!target&&['hq','factory','airfield','dock'].includes(u?.kind)&&!this.mobileArmy.length){
      if(this.issue({type:'rally',id:u.id,...pos})){this.hud.ping(pos);this.hud.flash('已设置集结点',1300)}
      return
    }
    if(!this.mobileArmy.length&&!(['turret','sam','jammer'].includes(u?.kind)&&target)){this.hud.flash('先选择部队，或按 Q 全选');return}
    const cmd=target?{type:'attack',ids,target:target.id}:{type:this.attack?'attackMove':'move',ids,...pos}
    if(this.issue(cmd)){
      this.hud.ping(target||pos,this.attack||target)
      this.cancel()
      sound('click',.54)
    }
  }
  produce(key){
    if(this.observing)return
    if(this.build===key){this.cancel();return}
    this.cancel()
    const d=DEFS[key]||TECH[key]
    if(this.player.credits<d.cost)return this.hud.flash('晶矿不足')
    if(d.building){
      const base=this.base
      if(!base)return
      this.build=key
      const map=this.world.map
      if(key==='dock'){
        if(!oceanMap(map.id)){this.cancel();this.hud.flash('当前地图没有海岸线');return}
        const anchor=this.own.find(u=>u.kind==='dock')||base
        let site
        const count=map.geo?16:2
        for(let offset=0;offset<1740&&!site;offset+=20)for(let ray=0;ray<count;ray++){
          const t=Math.PI*2*ray/count
          const p=this.coast({x:anchor.x+offset*Math.cos(t),z:anchor.z+(map.geo?offset*Math.sin(t):0)})
          if(!buildError(this.state,map,this.team,key,p.x,p.z)){site=p;break}
        }
        if(!site){this.cancel();this.hud.flash('暂无可用岸线或已达建筑上限');return}
        this.locate(site,Math.min(.103,this.world.width*this.world.view.zoom/266))
      }else if(!this.own.some(e=>DEFS[e.kind].building&&Math.hypot(e.x-this.world.view.x,e.z-this.world.view.z)<180)){
        this.locate(base,.15)
      }
      $('ledger').hidden=true
      this.preview({x:innerWidth/2,y:innerHeight/2})
      this.hud.mode()
      return
    }
    const producer=TECH[key]?'lab':key==='fighter'&&this.chosen[0]?.kind==='carrier'?'carrier':d.producer
    const list=this.own.filter(u=>u.kind===producer&&u.progress===1)
    const u=list.find(b=>this.ids.includes(b.id)&&b.queue.length<6)||list.sort((a,b)=>a.queue.length-b.queue.length)[0]
    if(!u){this.hud.flash('请先建造'+DEFS[producer].name);return}
    if(this.issue(TECH[key]?{type:'research',id:u.id,key}:{type:'train',id:u.id,kind:key})){
      this.hud.flash(d.name+' 已加入队列 · '+d.time+' 秒',1500)
    }
  }
  preview(pointer){
    if(!this.build)return
    const p=this.coast(this.world.ground(pointer.x,pointer.y))
    p.error=buildError(this.state,this.world.map,this.team,this.build,p.x,p.z)
    this.place=p
    this.world.ghost(this.build,p.x,p.z,!p.error)
  }
  placeAt(pos){
    if(this.observing)return
    pos=this.coast({...pos})
    const error=buildError(this.state,this.world.map,this.team,this.build,pos.x,pos.z)
    if(error){this.hud.flash(error);return}
    if(this.issue({type:'build',kind:this.build,...pos})){
      this.hud.ping(pos)
      this.bridge.call('Build',3)
      this.hud.flash('正在建造'+DEFS[this.build].name)
      this.cancel()
    }
  }
  frame(t){
    const dt=this.lastTime?Math.max(0,Math.min(.18,(t-this.lastTime)/1000)):.016
    this.lastTime=t
    if(this.endAt&&t>this.endAt){this.endAt=0;this.dialog.result()}
    this.ai.tick()
    const paused=this.lost||this.replay?.paused||(!this.network&&(!!this.dialog.page||this.aiUI.dialog.open||this.ai.duel&&this.ai.paused))
    this.poll(dt,t)
    if(!paused&&(!this.spectator||this.replay)&&!this.network&&this.live&&this.state.winner==null){
      this.local.modelOpponent=!!this.replay||this.ai.redBotReplaced
      this.accumulator+=dt*this.rate
      if(this.accumulator>=.05){
        while(this.accumulator>=.05&&this.local.winner==null&&!this.replay?.paused){
          if(this.replay)this.replay.step()
          else step(this.local,.05)
          this.accumulator-=.05
        }
        this.update(snapshot(this.local))
      }
    }
    const interval=this.network ? .05 : this.spectator&&!this.replay ? .1 : 0
    this.world.sampleFlights(paused?0:dt,this.accumulator,interval)
    if(this.director.active)this.director.update(this.state,paused?0:dt)
    this.audience.tick()
    if(t>=this.syncAt){
      this.hud.sync();this.bridge.update()
      ambience(this.state.entities,this.world.view,paused||this.state.winner!=null)
      this.syncAt=t+100
    }
    if(!paused||this.observing||!this.frozen||this.world.w!==this.prevWidth||this.world.h!==this.prevHeight){
      this.world.rings(this.world,this.ids,this.hover,this.live,this.cinema)
      this.world.render(paused?0:Math.min(dt,.08))
      this.hud.draw()
      this.prevWidth=this.world.w;this.prevHeight=this.world.h
    }
    this.frozen=paused
    requestAnimationFrame(time=>this.frame(time))
  }
}
try{new Game()}catch(err){
  // The films remain accessible even on a device without WebGL 2.
  const links=document.querySelector('.film-links')
  $('loading').textContent='战场加载失败，请使用支持 WebGL 2 的新版浏览器。'+err.message
  links.hidden=false
  $('loading').append(links)
  console.error(err)
}
