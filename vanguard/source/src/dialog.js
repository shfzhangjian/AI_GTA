import {chapters,scenes,sides} from './scenarios.js'
import {openChart} from './theater.js'
import {globeMenu} from './campaign.js'
import QRCode from 'qrcode'
import {icon} from './icons.js'
import {$,races,names,fmt} from './hud.js'
import {hosted,pages,validCode} from './network.js'
import {createMap,canPaint,HALF_W,HALF_H} from './maps.js'
import {paintMap} from './minimap.js'
import {audible,musicEnabled,toggleMusic} from './audio.js'

const covers=MAP_COVERS
const btn=(id,label,ic='',style='')=>'<button class="'+style+'" data-menu="'+id+'">'+(ic?icon(ic,17):'')+label+'</button>'
const active=b=>b?'active':''
const groupMode=mode=>mode==='versus'||mode==='coop'
const roomTitles={duel:'双人对战',defense:'守塔攻防',versus:'组队对抗',coop:'合作守塔'}
const roomRules={
  duel:'1 对 1，第二位指挥官加入后自动开战。',
  defense:'房主守塔，加入者进攻。两人到齐后自动开战。',
  versus:'每队最多 2 人。进房后可选蓝方或红方，由房主开战。',
  coop:'2–4 人同守蓝方基地，迎击六波进攻。由房主开战。'
}
const sharedRule='同队共享基地、部队和资源，队内首位指挥官决定种族。'
function readCode(value){
  const text=value.trim()
  const match=text.match(/[?#&]room=([^&#\s]*)/i)
  return (match?match[1]:text).replace(/[\s-]/g,'').toUpperCase()
}
const info=['山谷和松林环绕两座基地。沿道路推进，摧毁敌方指挥中心。','海陆空交战。按 J 驾驶战斗机，锁定后按 E 发射飞弹。','岩柱和狭窄山道将部队分开。适合埋伏和远程火力支援。','单人战中，受损基地正遭突袭，按 R 维修。联机时双方在山口交锋。','两岸可造巡逻艇。控制海峡，从近岸炮击敌方基地。','用种子生成地形，或在地图编辑器里放置树林与岩壁。','装甲纵队正沿海岸公路向东推进。接管先头部队或调派舰艇掩护。','双方舰队已接敌。J 驾驶舰载机，L 起降。K 航母、Y 驱逐舰、I 潜艇、N 登陆舰。','航母编队在远海展开。先练习起降，再分派护航、反潜与登陆任务。']
export class Dialog{
  constructor(a){
    this.a=a
    this.config={mapId:0,seed:42,edits:[],race:0,computer:1,difficulty:1}
    try{
      const saved=JSON.parse(localStorage.getItem('vanguard-map'))
      if(saved&&Number.isInteger(saved.seed)&&Array.isArray(saved.edits))Object.assign(this.config,{seed:saved.seed,edits:saved.edits})
    }catch{}
    this.roomMode=pages?'versus':'duel'
    this.addresses=[]
    if(hosted)fetch('/api/lan').then(r=>r.json()).then(x=>{
      this.addresses=x.addresses
      if(this.page==='lobby')this.invite()
    }).catch(()=>{})
    $('sheet').addEventListener('click',e=>{
      const b=e.target.closest('button')
      if(!b)return
      const d=b.dataset
      if(d.team!==undefined)this.a.net?.action({type:'switch',team:+d.team})
      if(d.swap!==undefined)this.a.net?.action({type:'swap',id:+d.swap})
      if(d.chapter!==undefined){
        this.config.mapId=chapters[+d.chapter][1][0]
        this.setup(this.lan)
      }
      if(d.map!==undefined){
        this.config.mapId=+d.map
        if(+d.map===22){this.config.defense=true;this.roomMode='coop'}
        this.setup(this.lan)
      }
      if(d.force!==undefined){
        this.config.playerTeam=+d.force
        for(const el of $('sheet').querySelectorAll('[data-force]')){
          el.classList.toggle('active',el===b)
          el.setAttribute('aria-pressed',el===b)
        }
      }
      if(d.race!==undefined){
        this.config.race=+d.race
        for(const el of $('sheet').querySelectorAll('[data-race]'))el.classList.toggle('active',el===b)
      }
      if(d.brush){
        this.brush=d.brush
        for(const el of $('sheet').querySelectorAll('[data-brush]'))el.classList.toggle('active',el===b)
      }
      if(d.menu)this.action(d.menu)
    })
    $('modal').addEventListener('click',e=>{if(e.target===$('modal'))this.escape()})
  }
  earth(initial=this.config.mapId){
    this.lan=false
    globeMenu(this,initial)
    $('sheet').querySelector('header .close').insertAdjacentHTML('beforebegin',btn('ai','AI 指挥','Cpu','atlas-ai')+btn('lan','多人联机','Users','atlas-link'))
  }
  theater(){openChart(this)}
  disposeGlobe(){
    clearInterval(this.chartTimer)
    this.globe?.dispose()
    this.globe=null
  }
  open(id,title,ic,content,wide=false,closable=true){
    this.disposeGlobe()
    this.a.stopInput()
    if(document.pointerLockElement)document.exitPointerLock()
    this.page=id;this.closable=closable
    this.a.closeVoice()
    $('tooltip').hidden=true
    $('sheet').className='panel'+(wide?' wide':'')
    $('sheet').innerHTML='<header><h2>'+icon(ic,24)+title+'</h2>'+(closable?'<button class="close" aria-label="关闭" data-menu="close">'+icon('X',22)+'</button>':'')+'</header>'+content
    if(!this.a.live&&!this.a.network&&(id==='earth'||id==='setup'&&!this.lan)){
      const links=this.a.hud.filmLinks.cloneNode(true)
      links.hidden=false
      $('sheet').querySelector('h2').after(links)
    }
    $('modal').hidden=false;$('modal').scrollTop=0
  }
  close(){
    this.disposeGlobe()
    this.page=null;$('modal').hidden=true;$('sheet').innerHTML=''
  }
  escape(){
    if(!this.closable)return
    if(this.page==='setup'&&!this.a.network){
      this.a.disconnect()
      if(this.a.state?.winner!=null)return this.result()
    }
    if(this.page==='earth')this.setup(false)
    else if(this.page==='editor')this.setup(this.lan)
    else if(this.page==='leave')this.settings()
    else this.close()
  }
  setup(lan=false,code=''){
    const a=this.a
    if(a.network)return this.session()
    this.lan=lan
    const cfg=this.config
    if(cfg.mapId===22){cfg.defense=true;if(!['coop','defense'].includes(this.roomMode))this.roomMode='coop'}
    const group=chapters.findIndex(([,ids])=>ids.includes(cfg.mapId))
    const category='<div class="chapters" aria-label="战场分类">'+chapters.map(([name,ids],i)=>
      '<button class="'+active(group===i)+'" data-chapter="'+i+'" aria-pressed="'+(group===i)+'">'+name+'<small>'+ids.length+'</small></button>').join('')+'</div>'
    const scene=scenes[cfg.mapId]
    const grid=chapters[group][1].map(i=>'<button data-map="'+i+'" class="'+active(i===cfg.mapId)+'">'+(covers[i]?'<img alt="" src="'+covers[i]+'">':'<canvas width="288" height="216"></canvas>')+(scenes[i]?'<em>'+scenes[i][1]+'</em>':'')+'<span>'+names[i]+'</span>'+(i===cfg.mapId?'<i>'+icon('Check',14)+'</i>':'')+'</button>').join('')
    const force=scene&&!cfg.defense?'<div class="force-list" aria-label="选择阵营">'+sides(cfg.mapId).map((label,i)=>{
      const selected=i===(cfg.playerTeam||0)
      return '<button data-force="'+i+'" aria-pressed="'+selected+'" class="'+active(selected)+'">'+
        '<i></i>'+label+'</button>'
    }).join('')+'</div>':''
    const stats=lan?['收入 +15%','耐久 +25%<br>速度 −10%','速度 +25%<br>耐久 −10%']:['收入 +15%','耐久 +25%　速度 −10%','速度 +25%　耐久 −10%']
    const cards=races.map((name,i)=>'<button data-race="'+i+'" class="'+active(i===cfg.race)+'"><img src="'+a.world.portrait('tank',0,i)+'" alt=""><span>'+name+'<small>'+stats[i]+'</small></span></button>').join('')
    const raceList='<h4>我的种族</h4><div class="row race-list">'+cards+'</div>'
    if(lan)this.rooms(code,grid,raceList,category,scene)
    else{
      const opt=(options,current)=>options.map((name,i)=>'<option value="'+i+'" '+(i===current?'selected':'')+'>'+name+'</option>').join('')
      this.open('setup','新建对战','Swords',
        '<div class="row mode-row">'+btn('solo','遭遇战','Cpu',active(!cfg.defense))+btn('earth','地球战役','Globe')+btn('defense','守塔模式','Shield',active(!!cfg.defense))+btn('lan','多人联机','Users')+'</div>'+
        (cfg.defense?'<p class="form-note">守住指挥中心，击退六波攻势。第 3、6 波有重装首领。准备时可建炮塔、升级科技或提前迎战。</p>':'')+
        category+'<div class="map-list">'+grid+'</div>'+
        '<div class="row" style="margin-top:8px"><span class="form-note">'+(cfg.mapId===22?scene[2]:cfg.defense?'守卫目标 · '+names[cfg.mapId]+'指挥中心，首波准备 40 秒。':scene?scene[2]+'  兵力与基地均为虚构设定。':info[cfg.mapId])+'</span>'+(cfg.mapId===5?btn('editor','地图编辑器','Hammer'):cfg.mapId===9&&!cfg.defense?btn('drill','室内遭遇战','Crosshair'):'')+'</div>'+
        force+raceList+'<h4>电脑对手</h4><div class="row"><select id="enemy" aria-label="电脑种族">'+opt(races,cfg.computer)+'</select><select id="difficulty" aria-label="电脑难度">'+opt(['简单','标准','困难'],cfg.difficulty)+'</select></div>'+
        '<div id="status"></div><div class="actions">'+btn('ai','AI 指挥','Cpu','setup-ai')+btn('close','返回')+btn('start','开始对战','Play','primary')+'</div>',true)
    }
    for(const c of $('sheet').querySelectorAll('.map-list canvas')){
      const id=+c.parentElement.dataset.map
      paintMap(c,createMap(id,cfg.seed,cfg.edits))
    }
    if($('enemy')){
      $('enemy').onchange=e=>cfg.computer=+e.target.value
      $('difficulty').onchange=e=>cfg.difficulty=+e.target.value
    }
    const input=$('code')
    if(input){
      input.value=this.joinCode=readCode(code||this.joinCode||'')
      input.oninput=()=>{
        const cleaned=readCode(input.value)
        if(input.value!==cleaned)input.value=cleaned
        this.joinCode=cleaned
        $('status').textContent=''
      }
      input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();this.action('join')}}
    }
  }
  rooms(code,grid,raceList,category,scene){
    if(!hosted&&!pages){
      this.open('setup','多人联机','Users','<p>用电脑运行游戏目录中的「启动联机.command」或「启动联机.bat」，在自动打开的网页创建房间。朋友连接同一 Wi-Fi 后即可扫码加入。</p><div class="actions">'+btn('close','返回')+'</div>')
      return
    }
    const input='<input id="code" type="text" spellcheck="false" autocomplete="off" autocapitalize="characters" enterkeyhint="go" aria-label="房间号" '+(pages?'placeholder="16 位房间号或邀请链接"':'inputmode="numeric" placeholder="6 位房间号或邀请链接"')+'>'
    const status='<div id="status" role="status"></div>'
    const back=btn('close','返回')
    if(code){
      this.open('setup','加入好友房间','Users',
        '<div class="invite-code"><label for="code">房间号</label>'+input+'</div>'+
        raceList+'<p class="room-help">队友已选择种族时，将沿用该队种族。</p>'+
        status+'<div class="actions">'+back+btn('join','加入房间','ArrowRight','primary')+'</div>')
    }else{
      const modes=(pages?['versus','coop']:['duel','defense','versus','coop']).map(mode=>
        btn(mode,'<span>'+roomTitles[mode]+'<small>'+(groupMode(mode)?'2–4 人':'2 人')+'</small></span>',({duel:'Crosshair',defense:'Shield',versus:'Swords',coop:'ShieldCheck'})[mode],active(this.roomMode===mode))).join('')
      const join='<div class="room-join">'+input+btn('join','加入房间','ArrowRight')+(pages?btn('scan','扫码加入','ScanLine'):'')+'</div>'
      const battlefield='<div class="room-maps"><h4>选择战场'+(this.config.mapId===5?btn('editor','地图编辑器','Hammer'):'')+'</h4>'+category+'<div class="map-list">'+grid+'</div>'+(scene?'<small class="room-scene">'+scene[2]+' 虚构对局。</small>':'')+'</div>'
      const rules='<div class="room-rules"><h4>创建新房间</h4><div class="room-modes">'+modes+'</div><p id="room-rule"></p>'+raceList+'</div>'
      this.open('setup','多人联机','Users',join+
        '<div class="room-config">'+rules+battlefield+'</div>'+
        status+'<div class="actions"><span class="room-help">'+(pages?'建议使用同一 Wi-Fi · <a href="./Vanguard-LAN.zip" download>下载局域网版</a>':'局域网 · 请连接同一 Wi-Fi')+'</span>'+back+btn('host','创建房间','Plus','primary')+'</div>',true)
      this.chooseMode(this.roomMode)
    }
    $('sheet').classList.add('multiplayer',code?'invited':'room-setup')
  }
  chooseMode(mode){
    if(this.config.mapId===22&&!['coop','defense'].includes(mode)){
      this.config.mapId=9
      this.roomMode=mode
      this.setup(true)
      return
    }
    this.roomMode=mode
    for(const b of $('sheet').querySelectorAll('.room-modes button')){
      b.classList.toggle('active',b.dataset.menu===mode)
      b.setAttribute('aria-pressed',b.dataset.menu===mode)
    }
    $('room-rule').textContent=roomRules[mode]+(groupMode(mode)?sharedRule:'')
  }
  pending(value){
    if(this.page!=='setup'||!this.lan)return
    const sheet=$('sheet')
    sheet.classList.toggle('connecting',value)
    for(const control of sheet.querySelectorAll('button:not([data-menu="close"]),input'))control.disabled=value
    const back=sheet.querySelector('.actions [data-menu="close"]')
    if(back)back.textContent=value?'取消连接':'返回'
  }
  connect(join){
    if(!$('code')||$('code').disabled)return
    const code=readCode($('code').value)
    if(join&&!validCode(code)){
      $('status').textContent=pages?'请输入 16 位字母数字房间号，或粘贴邀请链接。':'请输入 6 位数字房间号，或粘贴邀请链接。'
      $('code').focus()
      return
    }
    this.pending(true)
    $('status').textContent=join?'正在连接房主…':'正在创建房间…'
    $('status').scrollIntoView({block:'nearest'})
    const mode=this.roomMode
    const create={type:'create',...this.config,defense:mode==='defense'||mode==='coop'}
    if(groupMode(mode))create.mode=mode
    this.a.connect(join?{type:'join',code,race:this.config.race}:create)
  }
  edit(){
    const cfg=this.config
    this.draft=cfg.edits.slice()
    this.brush='rock'
    this.open('editor','地图编辑器','Hammer','<canvas width="720" height="540" id="editor"></canvas><div class="buttons">'+
      [['rock','Mountain','岩壁'],['tree','TreePine','树林'],['erase','Eraser','擦除']].map(([id,ic,n])=>'<button class="'+active(id==='rock')+'" data-brush="'+id+'">'+icon(ic,17)+n+'</button>').join('')+
      btn('undo','撤销','Undo2')+btn('clear','清空')+'</div><p class="form-note">拖动绘制。基地和主通道保留通行空间。</p><div class="row"><span>地形种子</span><input id="seed" type="number" min="0" max="999999" aria-label="地图种子" value="'+cfg.seed+'">'+btn('shuffle','随机','Shuffle')+'</div><div id="status"></div><div class="actions">'+btn('close','返回')+btn('save','保存地图','Check','primary')+'</div>')
    const canvas=$('editor')
    $('seed').onchange=()=>this.repaint()
    const brush=e=>{
      const rect=canvas.getBoundingClientRect(),kind=this.brush
      const x=Math.round((e.clientX-rect.left)/rect.width*2*HALF_W-HALF_W)
      const z=Math.round((e.clientY-rect.top)/rect.height*2*HALF_H-HALF_H)
      if(this.draft.length>=140){$('status').textContent='已使用 140 笔，请撤销部分编辑或清空。';return}
      if(kind!=='erase'&&!canPaint(this.preview,x,z))return
      if(kind==='erase'&&!this.preview.obstacles.some(o=>Math.hypot(o.x-x,o.z-z)<=200))return
      this.draft.push({x,z,kind});this.repaint()
    }
    canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);brush(e)}
    canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))brush(e)}
    this.repaint()
  }
  repaint(){
    const seed=$('seed').value=Math.max(0,Math.min(999999,Math.round(+$('seed').value||0)))
    this.preview=createMap(5,seed,this.draft)
    paintMap($('editor'),this.preview)
    $('status').textContent=''
  }
  invite(){
    const {code}=this.a.net
    const urls=pages?[location.origin+location.pathname+'#room='+code]:
      (this.addresses.length?this.addresses:[location.origin]).map(base=>base+'/?room='+code)
    this.url=urls[0]
    $('roomcode').textContent=code
    $('addresses').replaceChildren(...urls.map(url=>{
      const el=document.createElement('div')
      el.className='address'
      const sep=url.indexOf('room=')
      el.append(url.slice(0,sep-1),document.createElement('wbr'),url.slice(sep-1))
      return el
    }))
    QRCode.toCanvas($('qr'),this.url,{width:240,margin:3,color:{dark:'#091d2d',light:'#ffffff'}}).catch(()=>{
      $('qr').hidden=true
    })
  }
  lobby(m){
    const net=this.a.net
    const cfg=m?.config??net.message??this.config
    const mode=m?.mode??cfg.mode
    const grouped=groupMode(mode),coop=mode==='coop',host=(net.id??0)===0
    const players=m?.players??[{id:0,team:0,race:this.config.race,connected:true}]
    const mine=players.find(p=>p.id===net.id)?.team??net.team
    const limit=grouped?4:2
    if(this.page!=='lobby'||this.lobbyMode!==mode){
      this.lobbyMode=mode
      const id=Number(cfg.mapId??this.config.mapId)
      const label=roomTitles[grouped?mode:cfg.defense?'defense':'duel']
      const map='<div class="room-map">'+(covers[id]?'<img alt="" src="'+covers[id]+'">':'')+
        '<div><small>'+label+'</small><b>'+names[id]+'</b></div><span>'+icon('Users',17)+'<b id="occupancy"></b></span></div>'
      const hint='<p class="room-hint">'+(pages?'同一 Wi-Fi 优先。房主请保持页面在前台。':'请连接同一 Wi-Fi。')+'邀请链接请勿公开。</p>'
      const teams='<div class="lineup">'+map+'<div id="teams" aria-live="polite"></div>'+
        '<p class="room-help">'+(grouped?sharedRule:roomRules[cfg.defense?'defense':'duel'])+'</p>'+hint+'</div>'
      const invite='<div class="invite"><div class="invite-image"><canvas id="qr" aria-label="扫码加入房间"></canvas></div>'+
        '<div><small>扫码加入 · 房间号</small><div id="roomcode"></div>'+btn('copy','复制邀请链接','Copy')+'</div>'+
        '<div id="addresses"></div></div>'
      this.open('lobby','联机房间','Users','<div class="lobby-grid">'+teams+invite+'</div>'+
        '<div id="status" role="status"></div><div class="actions">'+btn('leave',host?'解散房间':'离开房间')+
        '<span class="room-help" id="waiting"></span>'+(host&&grouped?btn('launch','开始对战','Play','primary'):'')+'</div>',true,false)
      $('sheet').classList.add('multiplayer','room-lobby')
      this.invite()
    }
    const teamLine=team=>{
      const members=players.filter(p=>p.team===team)
      const capacity=coop?4:grouped?2:1
      const self=mine===team
      const leader=members[0]
      const canSwap=host&&mode==='versus'&&!self&&players.length===4
      const switcher=mode==='versus'?'<button data-team="'+team+'" '+(self||members.length>=capacity?'disabled':'')+'>'+
        (self?'我方':canSwap?'可互换':members.length>=capacity?'已满':'换到'+(team?'红方':'蓝方'))+'</button>':''
      const slots=Array.from({length:capacity},(_,i)=>{
        const p=members[i]
        if(!p)return '<div class="slot empty">'+icon('Plus',15)+'等待加入</div>'
        const me=p.id===(net.id??0)
        const title=p.id===0?'房主':'指挥官 '+(Number(p.id)+1)
        const label=p.connected===false?'重连中':me?'我':''
        const swap=canSwap&&p.connected!==false?'<button data-swap="'+Number(p.id)+'" aria-label="与'+title+'互换队伍">互换</button>':''
        return '<div class="slot'+(me?' me':'')+'" data-player="'+Number(p.id)+'">'+
          '<i class="online" '+(p.connected===false?'hidden':'')+'></i>'+title+(label?'<em>'+label+'</em>':'')+swap+'</div>'
      }).join('')
      return '<section class="squad '+(team?'red':'blue')+'"><div class="squad-head"><b>'+
        (team?'红方':'蓝方')+'</b><small>'+(leader?races[Number(leader.race)]:'')+'</small>'+switcher+'</div>'+
        '<div class="slots">'+slots+'</div></section>'
    }
    $('teams').classList.toggle('coop',coop)
    $('teams').innerHTML=teamLine(0)+(coop?'':teamLine(1))
    $('occupancy').textContent=players.filter(p=>p.connected!==false).length+' / '+limit
    $('waiting').textContent=!grouped?'等待对手加入':m?.canStart?(host?'已就绪':'等待房主开战'):
      players.some(p=>p.connected===false)?'等待重新连接':coop?'至少 2 人可开战':'双方各需至少 1 人'
    const launch=$('sheet').querySelector('[data-menu="launch"]')
    if(launch)launch.disabled=!m?.canStart
  }
  session(){
    const {net,team,world,player}=this.a
    const mode=groupMode(net.mode)?roomTitles[net.mode]:this.a.state.defense?'守塔攻防':'双人对战'
    const label=net.id===0?'房主':'指挥官 '+(Number(net.id)+1)
    const online=net.players?.filter(p=>p.connected!==false).length
    const identity='<p>'+label+'　·　'+(team?'红方':'蓝方')+'　·　'+races[player.race]+'</p>'
    this.open('leave','当前对战','Users','<p>'+mode+'　·　'+names[world.map.id]+(online?'　·　'+online+' 人在线':'')+'</p>'+identity+
      '<div id="roomcode"></div><p>联机战斗仍在进行。房主退出或双人对局中任意一人退出，战斗即结束。</p><div class="actions">'+btn('leave','退出对局')+btn('back','继续战斗','Play','primary')+'</div>')
    $('roomcode').textContent=net.code
  }
  interrupted(reason,terminal=false){
    this.open('lost',terminal?'对战已结束':'正在等待连接','Unplug','<p id="reason"></p><div class="actions">'+btn('leave',terminal?'返回单人战场':'退出对局')+'</div>',false,false)
    $('reason').textContent=reason
  }
  result(){
    const won=this.a.state.winner===this.a.team
    const def=this.a.state.defense
    const campaign=!this.a.network&&this.a.current.campaign
    const q=this.a.state.quartet
    const summary=def?'守塔战 · 第 '+def.wave+' / '+def.total+' 波 · 守军累计奖励 '+def.bonus+' 晶矿':won?'敌方指挥中心已被摧毁。':'我方指挥中心已被摧毁。'
    const intro=q?'<p id="q-verdict"></p><section class="q-summary"></section>'+(this.a.territory?'<p>'+this.a.territory+'</p>':''):'<p>'+(this.a.territory||summary)+'</p>'
    this.open('result',won?'战斗胜利':'战斗失利',won?'Flag':'Shield',intro+'<p>'+names[this.a.world.map.id]+'　·　用时 '+fmt(this.a.state.time)+'　·　击毁 '+this.a.player.kills+'</p><div class="actions">'+(campaign?btn('earth','地球战役','Globe'):btn('new','选择战场'))+(this.a.network?'':btn('restart','再战一局','RotateCcw','primary'))+'</div>',false,false)
    if(q){
      $('q-verdict').textContent=q.detail
      const add=(label,value)=>{
        const row=document.createElement('div'),b=document.createElement('b')
        b.textContent=value
        row.append(label,b)
        $('sheet').querySelector('.q-summary').append(row)
      }
      const districts=q.inland?.objectives||[]
      add('联合舰队占领','滩头 '+q.fronts.filter(b=>b.secured).length+'/4　街区 '+districts.filter(b=>b.secured).length+'/4')
      add('长浦指挥中心',districts.at(-1)?.secured?'联合舰队已接管':'列岛守备军控制')
      if(q.inland)add('城区交战','装甲反击 '+q.inland.armor+' 批　海空支援 '+q.inland.support+' 批')
      add('我方战报','拦截 '+q.intercepts[this.a.team]+' 枚　损失 '+q.losses[this.a.team]+' 个单位')
    }
  }
  settings(pause=false){
    const a=this.a
    const setting=(label,id,txt,ic)=>'<div class="option">'+label+btn(id,txt,ic)+'</div>'
    const {quartet,defense}=a.state
    const goal=quartet?(a.team?'守住长浦指挥中心，或摧毁蓝方总部':'夺取四处滩头，进城占领长浦指挥中心'):
      defense?'守住指挥中心，击退全部攻势':'摧毁敌方指挥中心即可获胜'
    this.open(pause?'pause':'settings',pause?'战斗已暂停':'设置与指挥手册',pause?'Pause':'Settings',
      setting('AI 指挥官','ai',a.aiUI?.controller.connected?'管理模型':'接入模型','Cpu')+
      setting('战斗配乐','music',musicEnabled()?'开启':'关闭',musicEnabled()?'Volume2':'VolumeX')+
      setting('全部声音','sound',audible()?'开启':'关闭',audible()?'Volume2':'VolumeX')+
      setting('画面质量','quality',a.world.high?'精细':'流畅','Eye')+
      (document.fullscreenEnabled?setting('全屏显示','screen',document.fullscreenElement?'退出全屏':'进入全屏','Maximize'):'')+
      '<h4>'+goal+'</h4><div class="guide">'+
      (quartet?'<b>四岛战役</b><span>蓝方须在 '+fmt(quartet.deadline)+' 前攻占长浦指挥中心。每处滩头至少 2 个作战单位，含登陆兵力，保持优势 12 秒。上岸后依次占领四个街区。圈内至少 3 个地面作战单位，含步兵，人数超过守军才会累计进度。点战区图的「街区」查看各点所需时间。</span>':'')+
      '<b>选择</b><span>单击或框选，双击选同类。Shift 增选，Q 全选。触屏长按后拖动框选。</span>'+
      '<b>移动与进攻</b><span>右键或点地面移动，点敌军集火。A 后点地面沿途攻击，X 驻守。选中总部或工厂后右键设置集结点。</span>'+
      '<b>城市巷战</b><span>选步兵点附近楼房，或按 E 逐层搜索，每方最多 6 人。第一视角在外墙按 E 进入，自由走进房间、沿楼梯登顶，按 E 撤出。爆炸可穿墙，楼体受损过重会坍塌。</span>'+
      '<b>步兵班</b><span>点步兵班更换装备和姿态。第一视角 Z 蹲伏、X 卧倒、C 站起，1 派无人机攻击载具、2 单兵防空、3 干扰敌机、4 恢复步枪、5 换反装甲筒，瞄准装甲车或坦克后开火。专员在室外或天台自动响应，友军挡住射线会停火。</span>'+
      '<b>镜头</b><span>WASD、中键拖动或单指滑动。滚轮或双指缩放，空格返回基地，Z 切换经典与原比例，G 查看编队和交火双方。点单位头像聚焦整支编队。单机点击 1× 轮换 3、10、30 倍速，接管恢复原速，V 隐藏或恢复界面。点小地图定位，右键下令。</span>'+
      '<b>第一视角</b><span>选中单位按 F 接管，再按 F 返回。WASD 移动，Shift 冲刺，右键按住瞄准，左键开火。按住 G 查看投掷弧线，松开投掷。触屏用左摇杆移动，划动瞄准，点按开镜。</span>'+
      '<b>舰队作战</b><span>选中预编队登陆舰按回车跟随登陆兵上岸。选中单艘舰艇按 C 近景跟拍，点画面返回。K 航母、Y 驱逐舰、I 潜艇、N 登陆舰。W/S 进退，A/D 转向，左键舰炮，右键测距。E 反舰导弹，G 鱼雷，C 跟随弹体。近防炮自动拦截。驾驶中 R 下潜、上浮或近岸放兵。J 优先驾驶甲板战斗机，L 弹射起飞或自动返航着舰。</span><b>空中支援</b><span>潮汐海岸开场即交战。选中飞机或远程火箭车按 C 跟拍，轻点画面退出。U / J / O 驾驶直升机、战斗机或轰炸机。移动鼠标控制航向，W/S 调速，A/D 转向或平移，Shift/Q 升降。左键机炮或投弹，右键放大，准星锁定后 E 发射，G 干扰，C 飞弹跟随。固定翼会持续前飞。</span><b>战地救援</b><span>医疗兵和附近战友自动用担架后送伤员。选受损载具或建筑按 R 抢修，工程兵可就近作业。T 打开语音指令面板。</span><b>巡航导弹</b><span>选导弹车后按 B 点地面炮击。第一视角右键锁定目标，左键发射追踪弹。未锁定时向准星方向射击。按 C 切换飞弹跟随镜头。</span><b>生产与科技</b><span>总部和反应炉提供基础收入。矿站开采晶矿，运输车自动往返总部交货。点击「后勤」可查库存、增加车辆或定位无人装备。沿海图可在海军栏建船坞，选址自动贴岸。无人机标记敌人后，友军伤害增加 15%，反无人机阵地会自动拦截。科技可升三级，点队列图标可取消并退款。</span>'+
      '<b>维修与编队</b><span>R 切换付费维修，工程兵自动维修附近友军。Ctrl 或 ⌘ 加数字编队，按数字召回。</span></div>'+
      '<div class="actions">'+btn(a.network?'session':'solo',a.network?'联机房间':'新建对战','Swords')+btn('back','继续战斗','Play','primary')+'</div>')
  }
  action(id){
    const a=this.a,cfg=this.config
    switch(id){
      case 'close':this.escape();break
      case 'back':this.close();break
      case 'ai':
        if(this.page==='earth'){
          cfg.mapId=+$('zones').querySelector('.active').dataset.zone
          cfg.race=+$('faction').value
          cfg.difficulty=+$('power').value
        }
        a.aiUI.settings()
        break
      case 'solo':if(cfg.mapId===22)cfg.mapId=9;cfg.defense=false;this.setup(false);break
      case 'duel':case 'versus':case 'coop':this.chooseMode(id);break
      case 'defense':
        if(this.lan)this.chooseMode(id)
        else{cfg.defense=cfg.mapId===22||!cfg.defense;this.setup(false)}
        break
      case 'earth':this.earth();break
      case 'lan':this.setup(true);break
      case 'scan':this.a.scan();break
      case 'launch':a.net.action({type:'launch'});break
      case 'drill':a.solo({...cfg,mapId:9,defense:false,drill:true},false);break
      case 'start':a.solo(cfg,true);break
      case 'restart':a.solo(a.current,true);break
      case 'new':a.disconnect();a.solo(cfg,false);this.setup(false);break
      case 'session':this.session();break
      case 'editor':this.edit();break
      case 'clear':this.draft.push({kind:'clear'});if(this.draft.length>140)this.draft=[{kind:'clear'}];this.repaint();break
      case 'undo':this.draft.pop();this.repaint();break
      case 'shuffle':$('seed').value=Math.floor(Math.random()*999999);this.repaint();break
      case 'save':
        this.repaint();cfg.seed=this.preview.seed;cfg.edits=this.draft
        localStorage.setItem('vanguard-map',JSON.stringify({seed:cfg.seed,edits:cfg.edits}))
        this.setup(this.lan);break
      case 'music':toggleMusic();this.settings(this.page==='pause');break
      case 'sound':a.action('sound');this.settings(this.page==='pause');break
      case 'quality':
        a.world.quality(!a.world.high);a.frozen=false
        localStorage.setItem('vanguard-detail',a.world.high?'high':'low');this.settings(this.page==='pause');break
      case 'screen':
        ;(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).then(()=>this.settings(this.page==='pause')).catch(()=>{})
        break
      case 'join':case 'host':this.connect(id==='join');break
      case 'leave':{
        const multi=a.network;a.disconnect()
        if(multi)a.solo(cfg,false)
        this.close();break
      }
      case 'copy':
        if(navigator.clipboard){
          const status=$('status')
          navigator.clipboard.writeText(this.url).then(()=>status.textContent='邀请链接已复制').catch(()=>this.copyAddress())
        }else this.copyAddress()
    }
  }
  copyAddress(){
    const link=$('addresses')?.firstElementChild
    if(!link)return
    const selection=window.getSelection()
    selection.selectAllChildren(link)
    let copied=false
    try{copied=document.execCommand('copy')}catch{}
    if(copied)selection.removeAllRanges()
    $('status').textContent=copied?'邀请链接已复制':'请复制选中的邀请链接'
  }
}
