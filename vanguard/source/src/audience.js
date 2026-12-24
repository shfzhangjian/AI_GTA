import QRCode from 'qrcode'
import {WatchGuest,WatchHost} from './watch.js'
import {createMap} from './maps.js'
import {orders} from './ai-tactics.js'

const $=id=>document.getElementById(id)
export class Audience{
  constructor(game){
    this.a=game
    const bar=this.bar=document.createElement('div')
    bar.id='watch-bar';bar.className='panel';bar.hidden=true
    bar.innerHTML='<button data-watch-team="0">蓝方 <b></b></button><div><strong id="watch-count"></strong><small id="watch-time"></small></div><button data-watch-team="1">红方 <b></b></button><button id="watch-exit">退出观战</button>'
    const popup=this.popup=document.createElement('dialog')
    popup.id='watch-popup'
    popup.setAttribute('aria-label','AI 对战观战')
    document.body.append(bar,popup)
    for(const btn of bar.querySelectorAll('[data-watch-team]'))btn.onclick=()=>this.focus(+btn.dataset.watchTeam)
    $('watch-exit').onclick=()=>this.exit()
  }
  focus(team){
    const a=this.a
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
      if(this.wasActive&&a.state){a.hud.reset();a.hud.mode()}
      this.wasActive=false
      return
    }
    this.wasActive=true
    $('mode').textContent=a.spectator?'观战 · AI 对战':'AI 对战'
    $('watch-exit').hidden=!a.spectator
    for(const b of this.bar.querySelectorAll('[data-watch-team]'))b.classList.toggle('follow',+b.dataset.watchTeam===a.team)
    this.tick(true)
  }
  tick(force=false){
    const a=this.a
    if(!a.observing||(!force&&performance.now()<this.next))return
    this.next=performance.now()+100
    const events=a.spectator?this.latest:Object.fromEntries(['blue','red'].map((key,team)=>{
      const order=a.ai.entries.find(e=>e.team===team)
      return [key,orders[order?.action]||'待命']
    }))
    if(this.host&&this.host.code)this.host.publish(a.current,a.state,events)
    this.bar.querySelector('[data-watch-team="0"] b').textContent=events?.blue||'待命'
    this.bar.querySelector('[data-watch-team="1"] b').textContent=events?.red||'待命'
    const win=a.state.winner
    $('watch-count').textContent=win!=null?(win?'红方获胜':'蓝方获胜'):
      a.spectator?'只读观战':a.ai.paused?'已暂停':this.host?'观众 '+this.host.count:'AI 对战'
    const t=Math.floor(a.state.time)
    $('watch-time').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
  }
  stopSharing(){
    this.host?.close();this.host=null;this.opening=null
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
      note.textContent='最多 6 人扫码观看，可自由移动镜头。房主请保持页面在前台。'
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
    if(this.guest||this.a.network||this.a.net?.token||this.a.ai.duel)return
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
        a.disconnect();a.spectator=true;a.live=false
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
      this.a.spectator=false;this.a.solo(this.a.dialog.config,false)
      this.sync()
    }
  }
}
