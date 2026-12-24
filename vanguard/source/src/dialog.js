import {globeMenu} from './campaign.js'
import QRCode from 'qrcode'
import {icon} from './icons.js'
import {$,races,names,fmt} from './hud.js'
import {hosted,pages} from './network.js'
import {createMap,canPaint,HALF_W,HALF_H} from './maps.js'
import {paintMap} from './minimap.js'
import {audible,musicEnabled,toggleMusic} from './audio.js'

const covers=MAP_COVERS
const btn=(id,label,ic='',style='')=>'<button class="'+style+'" data-menu="'+id+'">'+(ic?icon(ic,17):'')+label+'</button>'
const active=b=>b?'active':''
const info=['山谷和松林环绕两座基地。沿道路推进，摧毁敌方指挥中心。','海陆空交战。按 J 驾驶战斗机，锁定后按 E 发射飞弹。','岩柱和狭窄山道将部队分开。适合埋伏和远程火力支援。','单人战中，受损基地正遭突袭，按 R 维修。联机时双方在山口交锋。','两岸可造巡逻艇。控制海峡，从近岸炮击敌方基地。','用种子生成地形，或在地图编辑器里放置树林与岩壁。','装甲纵队正沿海岸公路向东推进。接管先头部队或调派舰艇掩护。','双方舰队已接敌。J 驾驶舰载机，L 起降。K 航母、Y 驱逐舰、I 潜艇、N 登陆舰。','航母编队在远海展开。先练习起降，再分派护航、反潜与登陆任务。']
export class Dialog{
  constructor(a){
    this.a=a
    this.config={mapId:0,seed:42,edits:[],race:0,computer:1,difficulty:1}
    try{
      const saved=JSON.parse(localStorage.getItem('vanguard-map'))
      if(saved&&Number.isInteger(saved.seed)&&Array.isArray(saved.edits))Object.assign(this.config,{seed:saved.seed,edits:saved.edits})
    }catch{}
    this.addresses=[]
    if(hosted)fetch('/api/lan').then(r=>r.json()).then(x=>this.addresses=x.addresses).catch(()=>{})
    $('sheet').addEventListener('click',e=>{
      const b=e.target.closest('button')
      if(!b)return
      const d=b.dataset
      if(d.map!==undefined){
        this.config.mapId=+d.map;this.setup(this.lan)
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
  }
  disposeGlobe(){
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
    $('modal').hidden=false;$('modal').scrollTop=0
  }
  close(){
    this.disposeGlobe()
    this.page=null;$('modal').hidden=true;$('sheet').innerHTML=''
  }
  escape(){
    if(!this.closable)return
    if(this.a.state?.winner!=null&&!this.a.network&&this.page==='setup')return this.result()
    if(this.page==='earth')this.setup(false)
    else if(this.page==='editor')this.setup(this.lan)
    else if(this.page==='leave')this.settings()
    else{
      if(this.page==='setup'&&!this.a.network)this.a.disconnect()
      this.close()
    }
  }
  setup(lan=false,code=''){
    const a=this.a
    if(a.network)return this.session()
    this.lan=lan
    const cfg=this.config
    const grid=[0,7,8,1,2,3,4,6,5].map(i=>'<button data-map="'+i+'" class="'+active(i===cfg.mapId)+'">'+(covers[i]?'<img alt="" src="'+covers[i]+'">':'<canvas width="288" height="216"></canvas>')+'<span>'+names[i]+'</span>'+(i===cfg.mapId?'<i>'+icon('Check',14)+'</i>':'')+'</button>').join('')
    const cards=races.map((name,i)=>'<button data-race="'+i+'" class="'+active(i===cfg.race)+'"><img src="'+a.world.portrait('tank',0,i)+'" alt=""><span>'+name+'<small>'+['收入 +15%','耐久 +25%　速度 −10%','速度 +25%　耐久 −10%'][i]+'</small></span></button>').join('')
    const opt=(options,current)=>options.map((name,i)=>'<option value="'+i+'" '+(i===current?'selected':'')+'>'+name+'</option>').join('')
    const join='<div class="row"><input id="code" autocomplete="off" inputmode="numeric" pattern="[0-9]*" maxlength="6" aria-label="房间号" placeholder="输入 6 位房间号">'+btn('join','加入房间','ArrowRight')+'</div>'
    this.open('setup',lan?'局域网对战':'新建对战',lan?'Wifi':'Swords',
      '<div class="row mode-row">'+btn('solo','遭遇战','Cpu',active(!lan&&!cfg.defense))+btn('earth','地球战役','Globe')+btn('defense','守塔模式','Shield',active(!!cfg.defense))+btn('lan','局域网','Wifi',active(lan))+'</div>'+
      (cfg.defense?'<p class="form-note">守住指挥中心，击退六波攻势。第 3、6 波有重装首领。'+(lan?'房主守塔，加入者率军进攻。':'准备时可建炮塔、升级科技或提前迎战。')+'</p>':'')+
      (lan&&pages?'<p>网页版支持单人游玩。双人联机请由房主<a href="./Vanguard-LAN.zip" download style="color:#7ce5ff">下载局域网版</a>，在电脑上安装 Node.js 18 或更高版本，解压后运行启动联机脚本。</p>':'')+
      (lan&&!hosted?'<p>请先运行游戏目录中的「启动联机.command」或「启动联机.bat」，通过打开的网页创建房间。另一台设备连接同一网络，访问房间里显示的地址即可加入。</p>':'')+
      '<h4>选择战场'+(lan?' · 由房主设置':'')+'</h4><div class="map-list">'+grid+'</div>'+
      '<div class="row" style="margin-top:8px"><span class="form-note">'+(cfg.defense?'守卫目标 · '+names[cfg.mapId]+'指挥中心，首波准备 40 秒。':info[cfg.mapId])+'</span>'+(cfg.mapId===5?btn('editor','地图编辑器','Hammer'):'')+'</div>'+
      '<h4>我的种族</h4><div class="row race-list">'+cards+'</div>'+
      (lan?(hosted?'<h4>加入已有房间</h4>'+join:''):'<h4>电脑对手</h4><div class="row"><select id="enemy" aria-label="电脑种族">'+opt(races,cfg.computer)+'</select><select id="difficulty" aria-label="电脑难度">'+opt(['简单','标准','困难'],cfg.difficulty)+'</select></div>')+
      '<div id="status"></div><div class="actions">'+btn('close','返回')+(lan?(hosted?btn('host','创建房间','Wifi','primary'):''):btn('start','开始对战','Play','primary'))+'</div>',true)
    for(const c of $('sheet').querySelectorAll('canvas')){
      const id=+c.parentElement.dataset.map
      paintMap(c,createMap(id,cfg.seed,cfg.edits))
    }
    if($('enemy')){
      $('enemy').onchange=e=>cfg.computer=+e.target.value
      $('difficulty').onchange=e=>cfg.difficulty=+e.target.value
    }
    if($('code')){
      $('code').value=code||this.joinCode||''
      $('code').oninput=e=>{this.joinCode=e.target.value=e.target.value.replace(/\D/g,'')}
      $('code').onkeydown=e=>{if(e.key==='Enter')this.action('join')}
    }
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
  lobby(){
    const {code}=this.a.net
    const urls=this.addresses.length?this.addresses:[location.origin]
    this.url=urls[0]+'/?room='+code
    this.open('lobby','等待另一位指挥官','Wifi','<p>在同一局域网的另一台电脑或手机上扫码或打开下方地址，选择种族并点「加入房间」。</p><canvas id="qr" aria-label="手机扫码加入"></canvas><div id="roomcode">'+code+'</div><div id="addresses"></div><p>'+names[this.config.mapId]+'　·　'+races[this.config.race]+'　·　1 / 2</p><div id="status"></div><div class="actions">'+btn('leave','解散房间')+btn('copy','复制邀请链接','Copy','primary')+'</div>',false,false)
    QRCode.toCanvas($('qr'),this.url,{width:168,margin:2,color:{dark:'#102030',light:'#ffffff'}}).catch(()=>{})
    for(const url of urls){const el=document.createElement('div');el.className='address';el.textContent=url+'/?room='+code;$('addresses').append(el)}
  }
  session(){
    this.open('leave','当前对战','Wifi','<p>房间 '+this.a.net.code+'　·　'+names[this.a.world.map.id]+'　·　'+races[this.a.player.race]+'</p><p>局域网对战持续进行。退出会结束双方的对局。</p><div class="actions">'+btn('leave','结束对局')+btn('back','继续战斗','Play','primary')+'</div>')
  }
  interrupted(reason,terminal=false){
    this.open('lost',terminal?'对战已结束':'正在等待连接','Unplug','<p id="reason"></p><div class="actions">'+btn('leave',terminal?'返回单人战场':'退出对局')+'</div>',false,false)
    $('reason').textContent=reason
  }
  result(){
    const won=this.a.state.winner===this.a.team
    const def=this.a.state.defense
    const campaign=!this.a.network&&this.a.current.campaign
    const summary=def?'守塔战 · 第 '+def.wave+' / '+def.total+' 波 · 守军累计奖励 '+def.bonus+' 晶矿':won?'敌方指挥中心已被摧毁。':'我方指挥中心已被摧毁。'
    this.open('result',won?'战斗胜利':'战斗失利',won?'Flag':'Shield','<p>'+(this.a.territory||summary)+'</p><p>'+names[this.a.world.map.id]+'　·　用时 '+fmt(this.a.state.time)+'　·　击毁 '+this.a.player.kills+'</p><div class="actions">'+(campaign?btn('earth','地球战役','Globe'):btn('new','选择战场'))+(this.a.network?'':btn('restart','再战一局','RotateCcw','primary'))+'</div>',false,false)
  }
  settings(pause=false){
    const a=this.a
    const setting=(label,id,txt,ic)=>'<div class="option">'+label+btn(id,txt,ic)+'</div>'
    this.open(pause?'pause':'settings',pause?'战斗已暂停':'设置与指挥手册',pause?'Pause':'Settings',
      setting('战斗配乐','music',musicEnabled()?'开启':'关闭',musicEnabled()?'Volume2':'VolumeX')+
      setting('全部声音','sound',audible()?'开启':'关闭',audible()?'Volume2':'VolumeX')+
      setting('画面质量','quality',a.world.high?'精细':'流畅','Eye')+
      (document.fullscreenEnabled?setting('全屏显示','screen',document.fullscreenElement?'退出全屏':'进入全屏','Maximize'):'')+
      '<h4>摧毁敌方指挥中心即可获胜</h4><div class="guide">'+
      '<b>选择</b><span>单击或框选，双击选同类。Shift 增选，Q 全选。触屏长按后拖动框选。</span>'+
      '<b>移动与进攻</b><span>右键或点地面移动，点敌军集火。A 后点地面沿途攻击，X 驻守。选中总部或工厂后右键设置集结点。</span>'+
      '<b>镜头</b><span>WASD、中键拖动或单指滑动。滚轮或双指缩放，空格返回基地，单机点击 1× 轮换 3、10、30 倍速，接管恢复原速，V 隐藏或恢复界面。点小地图定位，右键下令。</span>'+
      '<b>第一视角</b><span>选中单位按 F 接管，再按 F 返回。WASD 移动，Shift 冲刺，右键按住瞄准，左键开火。按住 G 查看投掷弧线，松开投掷。触屏用左摇杆移动，划动瞄准，点按开镜。</span>'+
      '<b>舰队作战</b><span>K 航母、Y 驱逐舰、I 潜艇、N 登陆舰。W/S 进退，A/D 转向，左键舰炮，右键测距。E 反舰导弹，G 鱼雷，C 跟随弹体。近防炮自动拦截。驾驶中 R 下潜、上浮或近岸放兵。J 优先驾驶甲板战斗机，L 弹射起飞或自动返航着舰。</span><b>空中支援</b><span>潮汐海岸开场即交战。U / J / O 驾驶直升机、战斗机或轰炸机。移动鼠标控制航向，W/S 调速，A/D 转向或平移，Shift/Q 升降。左键机炮或投弹，右键放大，准星锁定后 E 发射，G 干扰，C 飞弹跟随。固定翼会持续前飞。</span><b>战地救援</b><span>医疗兵和附近战友自动用担架后送伤员。选受损载具或建筑按 R 抢修，工程兵可就近作业。T 打开语音指令面板。</span><b>巡航导弹</b><span>选导弹车后按 B 点地面炮击。第一视角右键锁定目标，左键发射追踪弹。未锁定时向准星方向射击。按 C 切换飞弹跟随镜头。</span><b>生产与科技</b><span>总部和反应炉提供基础收入。矿站开采晶矿，运输车自动往返总部交货。点击「后勤」可查库存、增加车辆或定位无人装备。沿海图可在海军栏建船坞，选址自动贴岸。无人机标记敌人后，友军伤害增加 15%，反无人机阵地会自动拦截。科技可升三级，点队列图标可取消并退款。</span>'+
      '<b>维修与编队</b><span>R 切换付费维修，工程兵自动维修附近友军。Ctrl 或 ⌘ 加数字编队，按数字召回。</span></div>'+
      '<div class="actions">'+btn(a.network?'session':'solo',a.network?'联机房间':'新建对战','Swords')+btn('back','继续战斗','Play','primary')+'</div>')
  }
  action(id){
    const a=this.a,cfg=this.config
    switch(id){
      case 'close':this.escape();break
      case 'back':this.close();break
      case 'solo':cfg.defense=false;this.setup(false);break
      case 'defense':cfg.defense=!cfg.defense;this.setup(this.lan);break
      case 'earth':this.earth();break
      case 'lan':this.setup(!this.lan);break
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
      case 'join':case 'host':
        if(id==='join'&&!/^\d{6}$/.test($('code').value)){$('status').textContent='请输入 6 位房间号';return}
        $('status').textContent='连接中…'
        a.connect(id==='join'?{type:'join',code:$('code').value,race:cfg.race}:{type:'create',...cfg})
        break
      case 'leave':{
        const multi=a.network;a.disconnect()
        if(multi)a.solo(cfg,false)
        this.close();break
      }
      case 'copy':
        if(!navigator.clipboard){$('status').textContent='请选中上方地址复制';return}
        navigator.clipboard.writeText(this.url).then(()=>{if($('status'))$('status').textContent='邀请链接已复制'}).catch(()=>{if($('status'))$('status').textContent='请选择上方地址手动复制'})
    }
  }
}
