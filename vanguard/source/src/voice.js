import {DEFS} from './sim.js'
import {sound} from './audio.js'

const commands=[
  ['定位船坞',/^(定位|前往)?船坞$/,'dock'],
  ['部署无人机',/^(部署|调动|派出)?(侦察)?无人机$/,'drone'],
  ['部署无人艇',/^(部署|调动|派出)?无人[艇船]$/,'usv'],
  ['驾驶航母',/^(驾驶|切换到?)?(航母|航空母舰)$/,'carrier'],
  ['驾驶驱逐舰',/^(驾驶|切换到?)?驱逐舰$/,'destroyer'],
  ['驾驶潜艇',/^(驾驶|切换到?)?潜艇$/,'submarine'],
  ['舰载机起飞',/^(舰载机|战斗机)?(起飞|弹射起飞)$/,'launchJet'],
  ['返航着舰',/^(返航|着舰|返航着舰)$/,'landJet'],
  ['发射鱼雷',/^(发射鱼雷|鱼雷发射)$/,'torpedo'],
  ['全军进攻',/^(全[军君部体]|所有部队)(进攻|攻击|出击)$/,'attack'],
  ['空军出击',/^(空军|空中支援|空中部队)(进攻|攻击|出击)?$/,'wings'],
  ['防守基地',/^(防守|保卫|撤回)基地$/,'defend'],
  ['呼叫救援',/^(呼叫|请求)?(救援|医疗兵|医疗支援|救护)$/,'aid'],
  ['抢修装备',/^(抢修|维修|修理)(装备|部队|建筑)?$/,'repair'],
  ['驾驶直升机',/^(驾驶|切换到?)?(武装)?直升机$/,'heli'],
  ['驾驶战斗机',/^(驾驶|切换到?)?战斗机$/,'fighter'],
  ['驾驶轰炸机',/^(驾驶|切换到?)?轰炸机$/,'bomber'],
  ['发射导弹',/^(发射(导弹|飞弹)?|导弹发射)$/,'launch'],
  ['释放干扰弹',/^(释放|发射)?(热焰弹|干扰弹)$/,'flare'],
  ['投弹',/^(开始)?投弹$/,'bomb'],
  ['返回指挥',/^返回指挥(视角)?$/,'return']
]
function execute(a,key){
  const w=a.world,v=w.view,unit=w.units.get(v.fps)?.e
  const say=s=>a.hud.flash(s,1700)
  if(a.dialog.page||a.lost||a.state.winner!=null)return
  if(key==='launchJet'||key==='landJet'){
    const fighter=key==='launchJet'?a.own.find(e=>e.deck==='parked'):a.own.find(e=>e.kind==='fighter'&&!e.deck&&e.carrier)
    if(!fighter)return say('没有符合条件的舰载机')
    return a.issue({type:'deck',id:fighter.id})
  }
  if(['dock','drone','usv'].includes(key)){
    if(v.fps)a.action('fps')
    return a.action(key)
  }
  if(key==='torpedo'&&DEFS[unit?.kind]?.torpedoRange)return a.action('torpedo')
  if(key==='torpedo')return say('请先驾驶驱逐舰或潜艇')
  if(key==='launch'&&unit?.naval)return a.action('launch')
  if(['carrier','submarine','destroyer','heli','fighter','bomber'].includes(key))return a.pilot(key)
  if(key==='return'){if(v.fps)a.action('fps');return say('指挥视角')}
  if(['launch','flare','bomb'].includes(key)){
    if(!unit?.air)return say('请先驾驶飞机')
    if(key!=='bomb')return a.action(key)
    if(unit.kind!=='bomber')return say('请先驾驶轰炸机')
    if(unit.cooldown>0)return say('航弹正在装填')
    return a.issue({type:'control',id:unit.id,dx:0,dz:0,yaw:v.yaw,pitch:v.up,fire:true})
  }
  const free=a.own.filter(u=>a.available(u.id)&&u.progress===1)
  if(key==='repair'){
    const hurt=free.filter(u=>!u.repairing&&u.hp<u.maxHp&&!['medic','infantry','engineer'].includes(u.kind))
    if(!hurt.length)return say('没有待修装备或建筑')
    if(a.issue({type:'repair',ids:hurt.map(u=>u.id)}))say('已安排抢修 · '+hurt.length+' 处')
    return
  }
  const group=free.filter(u=>!DEFS[u.kind].building&&u.id!==v.fps&&u.kind!=='hauler')
  if(key==='aid'){
    const hurt=a.own.find(u=>u.down&&!u.med&&!u.revive)
    if(!hurt)return say(a.own.some(u=>u.down)?'救援组正在执行任务':'没有等待救援的伤员')
    const dist=u=>Math.hypot(u.x-hurt.x,u.z-hurt.z)
    const crew=group.filter(u=>['medic','infantry','engineer'].includes(u.kind))
      .sort((a,b)=>(b.kind==='medic')-(a.kind==='medic')||dist(a)-dist(b)).slice(0,2)
    if(!crew.length)return say('没有空闲的救援人员')
    if(a.issue({type:'move',ids:crew.map(u=>u.id),x:hurt.x,z:hurt.z})){
      if(!v.fps)w.focus(hurt.x,hurt.z)
      say('救援组已出发')
    }
    return
  }
  const units=key==='wings'?group.filter(u=>u.air):group
  if(!units.length)return say('没有可调遣的部队')
  const defend=key==='defend'
  const dest=defend?a.base:a.state.entities.find(u=>u.team!==a.team&&u.kind==='hq')
  if(dest&&a.issue({type:defend?'move':'attackMove',ids:units.map(e=>e.id),x:dest.x,z:dest.z})){
    if(!v.fps){a.select(units.map(e=>e.id));a.hud.ping(dest,!defend)}
    say(commands.find(c=>c[2]===key)[0]+' · '+units.length+' 个单位')
  }
}
export function bindVoice(a){
  const menu=document.getElementById('voice-menu'),listen=document.getElementById('listen')
  const text=document.getElementById('voice-hint'),Speech=window.SpeechRecognition||window.webkitSpeechRecognition
  const hint=Speech&&isSecureContext?'仅识别一句普通话。浏览器可能将语音发送至其识别服务。':'语音识别需受支持的浏览器及安全连接，可直接点按口令。'
  let session=null
  listen.hidden=!Speech||!isSecureContext
  const stop=()=>{const s=session;session=null;s?.abort();listen.textContent='开始识别'}
  a.closeVoice=()=>{stop();menu.hidden=true}
  a.voice=()=>{
    if(!menu.hidden){a.closeVoice();return}
    if(document.pointerLockElement)document.exitPointerLock()
    a.stopInput();text.textContent=hint;menu.hidden=false
  }
  for(const [label,,key] of commands){
    const b=document.createElement('button');b.textContent=label
    b.onclick=()=>{a.closeVoice();execute(a,key)}
    menu.querySelector('div').append(b)
  }
  listen.onclick=()=>{
    if(session){stop();return}
    const s=session=new Speech()
    s.lang='zh-CN';s.continuous=false;s.interimResults=false;s.maxAlternatives=1
    listen.textContent='正在聆听 · 点按停止'
    s.onend=()=>{if(s===session){session=null;listen.textContent='开始识别'}}
    s.onerror=()=>{if(s===session)text.textContent='识别不可用，请检查麦克风权限和网络，或点按口令。'}
    s.onresult=e=>{
      if(session!==s)return
      const heard=e.results[0][0].transcript.replace(/[\s。！？，、,.!?]/g,'')
      const match=commands.find(([,re])=>re.test(heard))
      if(!match){text.textContent='未匹配「'+heard.slice(0,24)+'」，请再说一次。';return}
      a.closeVoice();sound('click',.75);execute(a,match[2])
    }
    try{s.start()}catch{stop();text.textContent='无法启动识别，请点按下令。'}
  }
  window.addEventListener('blur',a.closeVoice)
}
