import QRCode from 'qrcode'
import {WatchGuest,WatchHost} from './watch.js'
import {createMap} from './maps.js'
import {orders} from './ai-tactics.js'

const shortOrder=label=>label===orders.advance?'进攻总部':label||'待命'
const $=id=>document.getElementById(id)
export class Audience{
  constructor(game){
    this.a=game
    this.events=[]
    const bar=this.bar=document.createElement('div')
    bar.id='watch-bar';bar.className='panel';bar.hidden=true
    bar.innerHTML=`
      <button data-watch-team="0" title="查看蓝方基地"><span>蓝方 <small></small></span><b></b></button>
      <div><strong id="watch-count"></strong><small id="watch-time"></small></div>
      <button data-watch-team="1" title="查看红方基地"><span>红方 <small></small></span><b></b></button>
      <button id="watch-director" title="自动导播 · V" aria-pressed="true"><span>自动导播</span><b></b></button>
      <section id="replay-controls" hidden>
        <button id="replay-toggle">暂停</button><button id="replay-speed" title="切换回放速度">1×</button>
      </section>
      <button id="watch-exit">退出观战</button>`
    const popup=this.popup=document.createElement('dialog')
    popup.id='watch-popup'
    popup.setAttribute('aria-label','AI 对战观战')
    document.body.append(bar,popup)
    for(const btn of bar.querySelectorAll('[data-watch-team]'))btn.onclick=()=>this.focus(+btn.dataset.watchTeam)
    $('watch-exit').onclick=()=>this.exit()
    $('watch-director').onclick=()=>this.toggleDirector()
    $('replay-toggle').onclick=()=>{
      if(!game.replay)return
      if(game.state.winner!=null||game.replay.mismatch)game.startReplay()
      else game.replay.paused=!game.replay.paused
      this.tick(true)
    }
    $('replay-speed').onclick=()=>{
      if(!game.replay)return
      game.rate=game.rate===1?2:game.rate===2?4:1
      this.tick(true)
    }
  }
  manual(){
    if(!this.a.director.active)return
    this.a.director.stop()
    this.tick(true)
  }
  toggleDirector(){
    const a=this.a
    if(!a.observing)return
    a.stopInput()
    if(a.director.active)this.manual()
    else{a.director.start();this.tick(true)}
  }
  focus(team){
    const a=this.a
    this.manual()
    a.team=a.world.team=team
    a.hud.reset()
    a.ids=a.base?[a.base.id]:[]
    if(a.base)a.locate(a.base,.16)
    a.hud.sync();this.sync()
  }
  sync(){
    const a=this.a,active=a.observing
    document.body.classList.toggle('observing',active)
    this.bar.hidden=!active
    if(!active){
      a.director.stop()
      if(this.wasActive&&a.state){a.hud.reset();a.hud.mode()}
      this.wasActive=false
      return
    }
    if(!this.wasActive||this.map!==a.world.map){
      this.map=a.world.map
      a.director.start()
    }
    this.wasActive=true
    $('replay-controls').hidden=!a.replay
    $('mode').textContent=a.replay?'双 AI 回放':a.spectator?'观战 · AI 对战':'AI 对战'
    $('watch-exit').hidden=!a.spectator
    this.tick(true)
  }
  observe(state){
    // The simulation ticks twice as fast as the spectators' data channel.
    // Carry intervening launches, hits and deaths into the next broadcast.
    if(!this.host?.code||!state.events?.length)return
    this.events=this.events.concat(state.events).slice(-384)
  }
  tick(force=false){
    const a=this.a
    if(!a.observing||(!force&&performance.now()<this.next))return
    this.next=performance.now()+100
    const auto=a.director.active
    const control=$('watch-director')
    control.setAttribute('aria-pressed',String(auto))
    control.querySelector('b').textContent=auto?(a.director.label||'指挥视角'):'已关闭'
    $('battle').classList.toggle('red',a.team===1)
    if(a.replay){
      $('replay-toggle').textContent=a.state.winner!=null||a.replay.mismatch?'重播':a.replay.paused?'继续':'暂停'
      $('replay-speed').textContent=a.rate+'×'
    }
    const events=a.replay?a.replay.latest:a.spectator?this.latest:Object.fromEntries(['blue','red'].map((key,team)=>{
      const order=a.ai.entries.find(e=>e.team===team)
      return [key,orders[order?.action]||'待命']
    }))
    if(this.host?.code){
      if(this.previous!==a.state){
        this.previous=a.state
        this.broadcast={...a.state,events:this.events}
        this.events=[]
      }
      this.host.publish(a.current,this.broadcast,events)
    }
    for(const btn of this.bar.querySelectorAll('[data-watch-team]')){
      const team=+btn.dataset.watchTeam
      const base=a.state.entities.find(e=>e.kind==='hq'&&e.team===team)
      const hp=base?Math.ceil(100*base.hp/base.maxHp):0
      const order=team?events?.red:events?.blue
      btn.classList.toggle('follow',team===a.team)
      btn.querySelector('b').textContent=shortOrder(order)
      btn.querySelector('small').textContent=hp+'%'
      btn.title=(team?'红方':'蓝方')+'基地 '+hp+'% · '+(order||'待命')
      btn.style.setProperty('--integrity',hp+'%')
    }
    const win=a.state.winner
    $('watch-count').textContent=a.replay?.mismatch?'回放失步':win!=null?(win?'红方获胜':'蓝方获胜'):
      a.replay?'实战回放':a.spectator?'只读观战':a.ai.paused?'已暂停':this.host?'观众 '+this.host.count:'AI 对战'
    const t=Math.floor(a.state.time)
    $('watch-time').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
  }
  stopSharing(){
    this.host?.close();this.host=null;this.opening=null
    this.previous=this.broadcast=null;this.events=[]
    if(this.popup.open)this.popup.close()
  }
  async share(){
    const a=this.a
    if(!a.ai.duel||location.protocol!=='https:')return
    const popup=this.popup
    popup.innerHTML='<h2>邀请好友观战</h2><p id="watch-note">正在创建观战房间…</p><canvas id="watch-qr" hidden></canvas><input id="watch-link" aria-label="观战链接" readonly hidden><footer><button id="watch-stop">停止分享</button><button id="watch-copy" hidden>复制链接</button><button id="watch-close">返回对战</button></footer>'
    $('watch-close').onclick=()=>popup.close()
    $('watch-stop').onclick=()=>this.stopSharing()
    popup.showModal()
    const host=this.host??=new WatchHost()
    if(!host.code&&!this.opening)this.opening=host.open()
    try{
      const code=host.code||await this.opening
      if(this.host!==host)return
      this.opening=null
      this.tick(true)
      const url=location.origin+location.pathname+'#watch='+code
      const qr=$('watch-qr'),link=$('watch-link'),note=$('watch-note')
      link.value=url;link.hidden=false;qr.hidden=false
      $('watch-copy').hidden=false
      note.textContent='最多 6 人扫码观看。自动导播已开启，拖动可接管镜头。房主请保持页面在前台。'
      $('watch-copy').onclick=async()=>{
        try{await navigator.clipboard.writeText(url);note.textContent='观战链接已复制'}
        catch{link.select();note.textContent='请复制选中的链接'}
      }
      await QRCode.toCanvas(qr,url,{width:220,margin:3})
    }catch{
      if(this.host!==host)return
      this.opening=null;this.host=null;host.close()
      $('watch-note').textContent='创建观战连接失败，请检查网络后重试'
    }
  }
  join(code){
    if(this.a.spectator||this.guest||this.a.network||this.a.net?.token||this.a.ai.duel)return
    const a=this.a,modal=this.popup
    a.ai.disconnect()
    modal.innerHTML='<h2>AI 对战 · 观战</h2><p id="watch-note">连接房主中…</p><button id="watch-back">返回游戏</button>'
    $('watch-back').onclick=()=>this.exit()
    modal.oncancel=e=>{e.preventDefault();this.exit()}
    modal.showModal()
    const guest=this.guest=new WatchGuest(msg=>{
      if(guest!==this.guest)return
      if(msg.type==='end'){
        $('watch-note').textContent=msg.reason||'观战已结束'
        if(!modal.open)modal.showModal()
        return
      }
      this.latest=msg.orders
      if(msg.type==='start'){
        modal.close()
        const {mapId,seed,edits}=msg.config
        a.disconnect();a.spectator=true;a.live=true
        a.begin(createMap(mapId,seed,edits),0,msg.state)
        this.sync()
      }else if(msg.type==='tick'&&a.spectator)a.update(msg.state)
    })
    guest.connect(code)
  }
  exit(){
    this.popup.oncancel=null;this.popup.close()
    const guest=this.guest;this.guest=null
    guest?.close()
    if(location.hash.startsWith('#watch='))history.replaceState(null,'',location.pathname+location.search)
    if(this.a.spectator){
      if(this.a.replay){
        this.a.replay=null
        const url=new URL(location.href)
        url.searchParams.delete('mode')
        url.searchParams.delete('match')
        history.replaceState(null,'',url)
      }
      this.a.spectator=false;this.a.solo(this.a.dialog.config,false)
      this.sync()
    }
  }
}
