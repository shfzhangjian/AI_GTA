import {icon} from './icons.js'
import {pages} from './network.js'

const defaults={openai:'http://127.0.0.1:8000/v1',ollama:'http://127.0.0.1:11434'}
const targets={auto:'我方自动执行',advice:'我方仅建议',opponent:'单机对手',duel:'双 AI 对战'}
const help={
  auto:'模型可直接调动我方部队并消耗资源。联机时也会影响队友。',
  advice:'每次先显示建议，由你决定是否执行。',
  opponent:'模型指挥敌军。仅限单人非守塔战斗。',
  duel:'接入双方后，在所选地图开始新的单机遭遇战。你可以观战，断开后恢复手动指挥。'
}
const el=id=>document.getElementById('ai-'+id)
function text(node,value){
  const string=String(value??'')
  if(node.textContent!==string)node.textContent=string
}
function endpointMarkup(prefix){
  return `<div class="ai-endpoint" id="ai-${prefix?'red':'blue'}">
    <b>${prefix?'红方模型':'蓝方模型'}</b>
    <label>接口协议
      <select id="ai-${prefix}provider"><option value="openai">OpenAI 兼容</option><option value="ollama">Ollama</option></select>
    </label>
    <label class="ai-address">服务地址
      <input id="ai-${prefix}url" type="url" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" required>
    </label>
    <label>模型名 <small>留空自动选择</small>
      <input id="ai-${prefix}model" type="text" autocomplete="off" autocapitalize="off" spellcheck="false">
    </label>
    <label>API 密钥 <small>可选</small>
      <input id="ai-${prefix}key" type="password" autocomplete="new-password" spellcheck="false" autocapitalize="off" placeholder="按服务要求填写">
    </label>
  </div>`
}
const settingsMarkup=`
  <form id="ai-form" autocomplete="off">
    <div class="ai-heading">
      ${icon('Cpu',24)}<h2 id="ai-heading">AI 指挥官</h2>
      <span id="ai-link"></span>
      <button type="button" id="ai-close" aria-label="关闭 AI 设置">${icon('X')}</button>
    </div>
    <p class="ai-intro">接入后，游戏会定期向你指定的模型服务发送战局摘要。仅连接可信的服务，密钥不会保存到本机。</p>
    <a id="ai-replay" href="?mode=replay" target="_blank" rel="noopener">观看 Qwen4 双 AI 实战回放 ↗ <small>无需接入模型</small></a>
    <fieldset id="ai-fields">
      <label>指挥对象
        <select id="ai-side">
          <option value="advice">我方仅建议</option><option value="auto">我方自动执行</option><option value="opponent">单机对手</option><option value="duel">双 AI 对战</option>
        </select>
      </label>
      <label>决策间隔 <small>5–60 秒</small>
        <input id="ai-interval" type="number" inputmode="numeric" min="5" max="60" step="1" required>
      </label>
      <p id="ai-hint"></p>
      <div class="ai-endpoints">${endpointMarkup('')}${endpointMarkup('red-')}</div>
    </fieldset>
    <div id="ai-message" role="status"></div>
    <div class="ai-actions">
      <button id="ai-disconnect" type="button">${icon('Unplug',16)}断开</button>
      <button type="button" id="ai-cancel">取消</button>
      <button type="submit" id="ai-connect">${icon('Radio',17)}<span>测试并接入</span></button>
    </div>
  </form>`
const panelMarkup=`
  <div class="ai-heading">
    <button id="ai-fold" aria-expanded="true" aria-controls="ai-details">
      ${icon('Cpu',18)}<b>AI 指挥</b><i></i><span id="ai-status"></span>${icon('ChevronDown',16)}
    </button>
    <button id="ai-config" title="配置 AI 指挥官" aria-label="配置 AI 指挥官">${icon('Settings',17)}</button>
  </div>
  <div id="ai-details">
    <div class="ai-context"><b id="ai-command"></b><span id="ai-name" dir="auto"></span></div>
    <div class="ai-context" id="ai-opponent"><b>红方模型</b><span id="ai-red-name" dir="auto"></span></div>
    <div class="ai-commands">
      <button id="ai-pause">${icon('Pause',14)}${icon('Play',14)}<span></span></button>
      <button id="ai-decide">${icon('Crosshair',15)}立即决策</button>
      <button id="ai-stop" title="断开模型" aria-label="断开模型">${icon('Unplug',16)}</button>
    </div>
    <button id="ai-share">${icon('Users',16)}邀请观战</button>
    <button id="ai-apply">${icon('Check',16)}执行建议</button>
    <div id="ai-history" tabindex="0" aria-label="最近决策"></div>
  </div>`

export class AiUI{
  constructor(game,controller){
    this.game=game
    this.controller=controller
    this.dialog=document.createElement('dialog')
    this.dialog.id='ai-settings'
    this.dialog.setAttribute('aria-labelledby','ai-heading')
    this.dialog.innerHTML=settingsMarkup
    this.panel=document.createElement('section')
    this.panel.id='ai-console'
    this.panel.setAttribute('aria-label','AI 指挥控制台')
    this.panel.className='panel'
    this.panel.hidden=true
    this.panel.innerHTML=panelMarkup
    document.body.append(this.dialog,this.panel)

    el('form').onsubmit=event=>{event.preventDefault();this.connect()}
    for(const prefix of ['','red-']){
      el(prefix+'provider').onchange=()=>{
        const provider=el(prefix+'provider').value
        const last=this.providers[prefix]
        this.endpoints[prefix+last]={url:el(prefix+'url').value,model:el(prefix+'model').value}
        this.endpoint(prefix,provider,this.endpoints[prefix+provider])
        el(prefix+'key').value=''
      }
    }
    el('side').onchange=()=>this.describe()
    el('cancel').onclick=el('close').onclick=()=>this.dismiss()
    this.dialog.oncancel=event=>{event.preventDefault();this.dismiss()}
    this.dialog.onclick=e=>{if(e.target===this.dialog)this.dismiss()}
    el('disconnect').onclick=()=>{controller.disconnect();this.dismiss()}
    el('config').onclick=()=>this.settings()
    el('fold').onclick=()=>this.fold(!el('details').hidden)
    el('pause').onclick=()=>this.run('toggle')
    el('decide').onclick=()=>this.run('decide')
    el('share').onclick=()=>game.shareWatch()
    el('apply').onclick=()=>this.run('apply')
    el('stop').onclick=()=>this.run('disconnect')
    this.render()
  }
  endpoint(prefix,provider,config){
    this.providers[prefix]=provider
    el(prefix+'provider').value=provider
    el(prefix+'url').value=config?.url||defaults[provider]
    el(prefix+'url').placeholder=defaults[provider]
    el(prefix+'model').value=config?.model||''
    el(prefix+'model').placeholder=provider==='ollama'?'例如 qwen3:8b':'例如 local-model'
  }
  describe(){
    const side=el('side')
    const restricted=this.game.network||this.game.state?.defense||
      (this.game.dialog?.page==='setup'&&this.game.dialog.config.defense)
    side.querySelector('[value=opponent]').disabled=!!restricted
    side.querySelector('[value=duel]').disabled=!!this.game.network
    if(side.selectedOptions[0]?.disabled)side.value='advice'
    const duel=side.value==='duel'
    if(duel&&el('red').hidden&&!this.redReady){
      this.endpoint('red-',el('provider').value,{url:el('url').value})
      this.redReady=true
    }
    this.dialog.classList.toggle('duel',duel)
    el('red').hidden=!duel
    for(const field of el('red').querySelectorAll('input,select'))field.disabled=!duel
    if(!duel)el('red-key').value=''
    text(el('hint'),help[side.value]+(this.game.network?' 联机时只能指挥我方。':''))
  }
  settings(){
    if(this.dialog.open)return
    this.game.stopInput()
    this.game.closeVoice()
    if(document.pointerLockElement)document.exitPointerLock()
    const cfg=this.controller.settings
    this.endpoints={}
    this.providers={}
    this.endpoint('',cfg.provider,cfg)
    this.redReady=!!cfg.red
    el('red').hidden=true
    if(cfg.red)this.endpoint('red-',cfg.red.provider,cfg.red)
    el('red-key').value=''
    el('side').value=cfg.side
    el('interval').value=cfg.interval
    el('key').value=''
    this.describe()
    text(el('message'),'')
    this.dialog.showModal()
    this.dialog.scrollTop=0
    this.render()
  }
  dismiss(){
    const pending=this.pending
    this.pending=null
    el('key').value=''
    el('red-key').value=''
    this.dialog.close()
    if(pending)this.controller.disconnect()
    this.render()
  }
  async connect(){
    if(this.pending||!this.dialog.open)return
    const request=this.pending={}
    const read=prefix=>({
      provider:el(prefix+'provider').value,url:el(prefix+'url').value.trim(),
      model:el(prefix+'model').value.trim(),key:el(prefix+'key').value.trim()
    })
    const config={...read(''),interval:Number(el('interval').value),side:el('side').value}
    if(config.side==='duel')config.red=read('red-')
    el('key').value=el('red-key').value=''
    text(el('message'),'正在测试模型连接…')
    this.render()
    try{
      await this.controller.connect(config)
    }catch(error){
      if(this.pending!==request)return
      this.pending=null
      let reason=String(error?.message||'无法接入，请检查服务地址和模型配置。')
      for(const secret of [config.key,config.red?.key])if(secret)reason=reason.replaceAll(secret,'••••')
      text(el('message'),reason)
      this.render()
      el('message').scrollIntoView({block:'nearest'})
      return
    }
    if(this.pending!==request)return
    this.pending=null
    this.fold(false)
    this.dismiss()
    const menu=this.game.dialog
    if(menu.page==='settings'||menu.page==='pause')menu.close()
    else if(menu.page==='setup'||menu.page==='earth')this.game.hud.flash('AI 已接入，进入战场后开始决策')
  }
  async run(action){
    try{await this.controller[action]()}
    catch{this.game.hud.flash('指令未完成，请检查 AI 连接')}
    this.render()
  }
  fold(closed){
    el('details').hidden=closed
    el('fold').setAttribute('aria-expanded',String(!closed))
    this.panel.classList.toggle('folded',closed)
  }
  history(entries){
    const list=el('history')
    const key=JSON.stringify(entries)
    if(this.historyKey===key)return
    this.historyKey=key
    list.replaceChildren()
    if(!entries.length)text(list,'暂无决策记录')
    for(const entry of entries){
      const row=document.createElement('article')
      if(entry.team===0||entry.team===1){
        const side=document.createElement('strong')
        side.className=entry.team?'red':'blue'
        text(side,entry.team?'红方':'蓝方')
        row.append(side)
      }
      for(const [kind,value] of [['time',entry.time],['b',entry.title],['p',entry.reason],['small',entry.result]]){
        if(!value)continue
        const part=document.createElement(kind)
        text(part,value)
        row.append(part)
      }
      list.append(row)
    }
    list.scrollTop=0
  }
  render(){
    const c=this.controller
    if(this.dialog.open){
      const pending=!!this.pending
      this.dialog.classList.toggle('connecting',pending)
      el('fields').disabled=el('connect').disabled=pending
      el('disconnect').hidden=!c.connected||pending
      text(el('link'),pending?'连接中':c.connected?'已接入':'未接入')
      text(el('connect').querySelector('span'),pending?'正在测试':'测试并接入')
      text(el('cancel'),pending?'取消连接':'取消')
    }
    this.panel.hidden=!c.connected
    if(!c.connected)return
    this.panel.classList.toggle('paused',!!c.paused)
    this.panel.classList.toggle('busy',!!c.busy)
    this.panel.classList.toggle('suggestion',!!c.canApply)
    const duel=c.settings.side==='duel'
    text(el('command'),duel?'蓝方模型':targets[c.settings.side])
    el('opponent').hidden=!duel
    el('share').hidden=!duel||!pages
    const red=c.settings.red?.model||''
    text(el('red-name'),red)
    el('red-name').title=red
    text(el('fold').querySelector('b'),duel?'AI 对战':'AI 指挥')
    text(el('name'),c.settings.model)
    el('name').title=c.settings.model
    text(el('status'),c.status)
    text(el('pause').querySelector('span'),c.paused?'恢复':'暂停')
    el('decide').disabled=!!(c.busy||c.paused)
    el('apply').hidden=!c.canApply
    el('apply').disabled=!!c.busy
    this.history(c.entries.slice(0,8))
  }
}
