(() => {
'use strict';
const $=id=>document.getElementById(id);
const home=$('home'),play=$('play'),layer=$('layer'),menu=$('mainMenu'),tips=$('tips');
const shapes={
 solo:'M4 2h2v1h2v1h2v1h2v1h2v1h2v2h-2v1h-2v1h-2v1H8v1H6v1H4z',
 duo:'M3 2h4v1h1v4H7v1H3V7H2V3h1z M2 9h6v1h2v4H0v-4h2z M11 3h3v1h1v3h-1v1h-3V7h-1V4h1z M11 9h3v1h2v4h-5z',
 world:'M5 0h6v1h2v1h1v1h1v2h1v6h-1v2h-1v1h-1v1h-2v1H5v-1H3v-1H2v-1H1v-2H0V5h1V3h1V2h1V1h2z M7 2v2H6v3h4V4H9V2zM4 3v1H3v1H2v2h2V5h1V3zM11 3v2h1v2h2V5h-1V4h-1V3zM6 9v3h1v2h2v-2h1V9zM2 9v2h1v1h1v1h1v-2H4V9zM12 9v2h-1v2h1v-1h1v-1h1V9z',
 map:'M0 3h2V2h2V1h2v1h3v1h2V2h2V1h3v12h-2v1h-2v1h-2v-1H7v-1H5v1H3v1H0zM2 5v7h1v-1h1V4H3v1zM6 4v7h2v1h2V5H8V4zM12 5v7h1v-1h1V4h-1v1z',
 arrow:'M1 2h3v2h2v2h2v4H6v2H4v2H1v-2h2v-2h2V6H3V4H1z M8 2h3v2h2v2h2v4h-2v2h-2v2H8v-2h2v-2h2V6h-2V4H8z',
 sound:'M0 6h3V5h1V4h1V3h1V2h2v12H6v-1H5v-1H4v-1H3v-1H0zM10 5h1v1h1v4h-1v1h-1zM12 2h1v1h1v1h1v2h1v4h-1v2h-1v1h-1v1h-1v-2h1v-2h1V6h-1V4h-1z',
 mute:'M0 6h3V5h1V4h1V3h1V2h2v12H6v-1H5v-1H4v-1H3v-1H0z M10 5h2v2h2V5h2v2h-2v2h2v2h-2V9h-2v2h-2V9h2V7h-2z',
 settings:'M6 0h4v2h2V1h2v1h1v2h-1v2h2v4h-2v2h1v2h-1v1h-2v-1h-2v2H6v-2H4v1H2v-1H1v-2h1v-2H0V6h2V4H1V2h1V1h2v1h2zM6 5v1H5v4h1v1h4v-1h1V6h-1V5z',
 fullscreen:'M0 1h6v2H2v4H0zM10 1h6v6h-2V3h-4zM0 9h2v4h4v2H0zM14 9h2v6h-6v-2h4z',
 close:'M2 1h2v2h2v2h2v1h1V5h1V3h2V1h2v2h1v1h-2v2h-2v2h-1v1h1v1h2v2h2v2h-1v1h-2v-2h-2v-2H8v-1H7v1H6v2H4v2H2v-2H1v-1h2v-2h2V8h1V7H5V6H3V4H1V2h1z',
 lock:'M5 1h6v1h1v1h1v4h2v8H1V7h2V3h1V2h1zM6 3v1H5v3h6V4h-1V3zM7 9v3h2V9z',
 pause:'M3 2h4v12H3zM10 2h4v12h-4z',
 left:'M12 1v14h-2v-2H8v-2H6V9H4V7h2V5h2V3h2V1z',
 right:'M4 1h2v2h2v2h2v2h2v2h-2v2H8v2H6v2H4z',
 jump:'M7 1h2v2h2v2h2v2h2v2h-4V8h-1v7H6V8H5v1H1V7h2V5h2V3h2z',
 blade:'M13 1h2v3h-1v2h-2v2h-2v2H8v2h1v2H7v-1H5v1H4v1H1v-3h1v-1h1V9H2V7h2v1h2V6h2V4h2V2h3z',
 shoot:'M7 0h2v2h2v1h2v2h1v2h2v2h-2v2h-1v2h-2v1H9v2H7v-2H5v-1H3v-2H2V9H0V7h2V5h1V3h2V2h2z M6 4v1H5v1H4v4h1v1h1v1h4v-1h1v-1h1V6h-1V5h-1V4z M7 7h2v2H7z',
 burst:'M8 0h2v5h4v2h-2v2h-2v2H8v2H6v2H4v-1h1v-2h1V9H2V7h1V5h2V3h2V1h1z'
};
function icon(name,cls='glyph'){return '<svg class="'+cls+'" viewBox="0 0 16 16" fill="currentColor" fill-rule="evenodd" aria-hidden="true" shape-rendering="crispEdges"><path d="'+shapes[name]+'"/></svg>'}
const fileKey='ember-tide-1';
let prefs={unlocked:0,last:0,best:{},music:true,sfx:true,muted:false,shake:true,autoAim:true,aimArrows:true,difficulty:1};
try{Object.assign(prefs,JSON.parse(localStorage.getItem(fileKey)||'{}'))}catch{}
function save(){try{localStorage.setItem(fileKey,JSON.stringify(prefs))}catch{}}
const title=s=>String(s+1).padStart(2,'0')+'　'+Sim.chapters[s][0];
let stage=prefs.last,focus=0,state='home',mode='solo',dialog='',g=null,lastPanel=null,infoURLs=[],touch=navigator.maxTouchPoints>0,toastTimer;
let remote=0,frames=[],pending=[],remoteTime=0,lastSent=0,lastInput=-1,lastPacket=0,gameStarted=false;
const keyset=new Set(),touches=new Map(),autoFire=[false,false];
const padAim=[null,null],tapAim=[null,null];
let mouse=null,drag=null,remoteAim=null,remoteTap=null,lastAim=null;
const screenCanvas=$('screen');

let queuedRemote=0,pressed2=0,pressed=0,pad1=0,pad2=0,prevPad=0,prevNav=0;
function resetKeys(){
 mouse=drag=remoteAim=remoteTap=lastAim=null;padAim.fill(null);tapAim.fill(null);
 $('pad').querySelector('[data-bit="8"]')?.style.removeProperty('--drag');
 keyset.clear();touches.clear();queuedRemote=pressed2=pressed=pad1=pad2=remote=0;
 if(g&&mode!=='guest')for(const p of g.ps){p.pending=0;p.prev=0;p.buffer=0;p.pendingAim=null;p.manualAim=false;p.lockDir=0;p.targetId=null}
 document.querySelectorAll('.pad.on').forEach(p=>p.classList.remove('on'));
}
function message(msg){$('toast').hidden=false;$('toast').textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3300)}
function tool(a,shape,name){return '<button class="tool" data-action="'+a+'" title="'+name+'" aria-label="'+name+'">'+icon(shape)+'</button>'}
function tools(){
 document.querySelector('.home-tools').innerHTML=tool('audio',prefs.muted?'mute':'sound',prefs.muted?'打开声音':'静音')+tool('settings','settings','设置与操作')+tool('full','fullscreen','全屏');
 document.querySelector('.game-tools').innerHTML=tool('pause','pause','暂停');
}
function select(i,audio=true){
 const items=menu.children;
 if(focus!==i&&audio)Sound.play('select');focus=i;
 for(let k=0;k<items.length;k++){items[k].classList.toggle('selected',i===k);items[k].tabIndex=i===k?0:-1}
}
function mouseAngle(){
 const p=g.ps[mode==='guest'?1:0];
 const dx=mouse.x-(p.x-g.cam),dy=mouse.y-(p.y-16);
 return Math.hypot(dx,dy)<2?(p.shotDir<0?Math.PI:0):Math.atan2(dy,dx);
}
function pointAt(e){
 const bounds=screenCanvas.getBoundingClientRect();
 mouse={id:e.pointerId,x:(e.clientX-bounds.left)*640/bounds.width,
        y:(e.clientY-bounds.top)*360/bounds.height};
 tapAim[0]=mouseAngle();
}
function build(){
 menu.innerHTML=[['solo','单人冒险'],['duo','双人同屏'],['world','联机合作'],['map','章节选择']].map(([a,t])=>'<button class="option" data-action="'+a+'">'+icon(a)+'<span>'+t+'</span>'+icon('arrow','arrow')+'</button>').join('');
 [...menu.children].forEach((b,i)=>{b.onpointerenter=e=>{if(e.pointerType!=='touch')select(i)};b.onfocus=()=>select(i,false)});
 select(0,false);tools();
 screenCanvas.onpointerdown=e=>{
  if(state!=='run'||e.pointerType==='touch'||e.button!==0)return;
  e.preventDefault();screenCanvas.setPointerCapture(e.pointerId);pointAt(e);
 };
 screenCanvas.onpointermove=e=>{if(mouse?.id===e.pointerId&&state==='run')pointAt(e)};
 screenCanvas.onpointerup=screenCanvas.onpointercancel=screenCanvas.onlostpointercapture=e=>{
  if(mouse?.id===e.pointerId)mouse=null;
 };
 $('pad').innerHTML=['left','right','jump','shoot','blade','arrow','burst'].map((s,i)=>'<button class="pad" tabindex="-1" aria-label="'+['左','右','跳跃','射击','挥刀','冲刺','爆发'][i]+'" data-bit="'+(1<<i)+'">'+icon(s)+'</button>').join('');
 for(const b of $('pad').children){
  b.onpointerdown=e=>{
   e.preventDefault();b.setPointerCapture(e.pointerId);touches.set(e.pointerId,+b.dataset.bit);pressed|=+b.dataset.bit;b.classList.add('on');
   if(+b.dataset.bit===Sim.keys.shoot)drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle:null};
  };
  b.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return;
   const x=e.clientX-drag.x,y=e.clientY-drag.y;
   if(Math.hypot(x,y)<8){drag.angle=null;b.style.removeProperty('--drag');return}
   tapAim[0]=drag.angle=Math.atan2(y,x);
   b.style.setProperty('--drag','translate('+Math.round(10*Math.cos(drag.angle))+'px,'+Math.round(10*Math.sin(drag.angle))+'px)');
  };
  b.onpointercancel=b.onpointerup=b.onlostpointercapture=e=>{
   touches.delete(e.pointerId);b.classList.remove('on');
   if(drag?.id===e.pointerId){drag=null;b.style.removeProperty('--drag')}
  };
 }
 document.body.classList.toggle('touch',touch);
}
function btn(a,t,primary=false,disabled=false){
 return '<button class="action'+(primary?' primary':'')+'" data-action="'+a+'"'+(disabled?' disabled':'')+'>'+t+'</button>';
}
function modal(name,heading,content,wide=false,close=true){
 dialog=name;layer.hidden=false;
 layer.innerHTML='<div class="panel'+(wide?' wide':'')+'" role="dialog" aria-modal="true" aria-label="'+heading+'">'+(close?'<button class="close" aria-label="返回" data-action="back">'+icon('close')+'</button>':'')+'<h2>'+heading+'</h2>'+content+'</div>';
 home.inert=play.inert=true;
}
function hide(){dialog='';layer.hidden=true;layer.innerHTML='';home.inert=play.inert=false}
function controls(){
 return '<table class="controls"><thead><tr><th>动作</th><th>1P　烬</th><th>2P　汐</th></tr></thead><tbody>'+
 [['移动','A / D','← / →'],['二段跳','W 或空格','↑'],['向下穿过平台','S','↓'],[prefs.autoAim?'自动瞄准射击':'锁定朝向射击','J',','],['向左 / 右射击','I / O','[ / ]'],['自动连射开关','F','N'],['挥刀 · 反弹弹幕','K','.'],['冲刺 · 短暂无敌','L','/'],['满能量爆发','U','M']].map(row=>'<tr>'+row.map((t,i)=>i?'<td><kbd>'+t+'</kbd></td>':'<td>'+t+'</td>').join('')+'</tr>').join('')+
 '</tbody></table>';
}
function settings(){
 const line=(attr,name)=>'<div class="line"><strong>'+name+'</strong><button class="choice '+(prefs[attr]?'current':'')+'" data-action="set-'+attr+'">'+(prefs[attr]?'开启':'关闭')+'</button></div>';
 modal('settings','游戏设置',line('music','背景音乐')+line('sfx','战斗音效')+line('shake','震屏与闪光')+line('autoAim','自动瞄准')+
 '<div class="line"><strong>单人 / 联机方向键</strong><button class="choice current" data-action="arrows">'+(prefs.aimArrows?'瞄准射击':'移动跳跃')+'</button></div>'+
 '<div class="line"><strong>难度</strong>'+['轻松','标准','挑战'].map((d,i)=>'<button data-action="diff-'+i+'" class="choice '+(prefs.difficulty===i?'current':'')+'">'+d+'</button>').join('')+'</div>'+
 '<div class="foot">'+btn('how','操作说明')+btn('back','完成',true)+'</div>');
}
function how(){
 lastPanel=dialog;
 const arrows=prefs.aimArrows?'方向键可朝八个方向射击。':'方向键用于移动跳跃，可在设置里切换为瞄准射击。';
 modal('how','操作说明',controls()+
 '<p class="small">'+(prefs.autoAim?'按住 J 或按 F 开启连射，自动瞄准附近敌人。':'按住 J 锁定朝向，反向跑也能持续射击。')+'按住鼠标左键或拖动触屏射击键可手动瞄准。单人和联机时，'+arrows+'同屏时，方向键留给 2P 移动。</p>'+
 '<p class="small">手柄左摇杆移动，右摇杆瞄准并射击。A 跳跃、X 射击、Y 挥刀、B 冲刺、RB 爆发。Esc / P 暂停。联机双方使用 1P 键位。</p>'+
 '<p class="small">击中敌人或收集金色碎片积攒能量，满格时可爆发清除弹幕。每关集齐三枚碎片，全队回满生命和能量，通关后解锁一段记忆。</p>'+btn('back','知道了',true),true);
}
function chapters(){
 let cards='';
 for(let i=0;i<12;i++){
  let b=prefs.best[i],locked=i>prefs.unlocked;
  cards+='<button class="chapter '+(stage===i?'chosen':'')+'" data-action="stage-'+i+'" '+(locked?'disabled':'')+'><canvas width="200" height="112"></canvas>'+(locked?icon('lock'):b?'<span class="stars">'+b.shards+'/3 ◆</span>':'')+'<span class="caption">'+title(i)+'</span></button>';
 }
 modal('chapters','章节选择','<div class="grid">'+cards+'</div><div class="foot">'+btn('back','返回')+btn('use','选定章节',true)+'</div>',true);
 document.querySelectorAll('.chapter canvas').forEach((el,i)=>{
  const ctx=el.getContext('2d');ctx.scale(200/640,112/360);World.back(ctx,i,0,3);
 });
}
let previousStage;
function duo(){
 modal('duo','双人同屏','<div class="label">'+title(stage)+'</div>'+controls()+
 '<p class="small">1P 还可按住鼠标左键瞄准射击，2P 可用数字小键盘 4、6、8、5 向四周射击。倒下后，队友靠近可立即救援。若队友存活，5 秒后自动复起。触屏与单个手柄控制 1P。</p><div class="foot">'+btn('back','返回')+btn('duoStart','一起出发',true)+'</div>',true);
}
// The bundled room service serves the game at its origin root. A Pages
// deployment has no WebSocket endpoint and should never offer a dead form.
const hostedGame = location.protocol === 'file:' || location.hostname.endsWith('.github.io') ||
 !['/','/index.html'].includes(location.pathname);
function lobby(){
 if(hostedGame){
  modal('lobby','联机合作',
   '<p>同一台设备可以直接玩<b>双人同屏</b>。用两台设备一起闯关时，房主需要在电脑上启动联机服务。</p>'+
   '<p class="small">房主安装 Node.js 18 或更新版本，解压联机包，运行 <b>node server.cjs</b>。Mac 也可双击「启动余烬之海.command」。创建房间后，队友连上同一 Wi-Fi 扫码加入。<a href="https://github.com/shfzhangjian/AI_GTA/blob/main/ember-tide/README.md#局域网联机" target="_blank" rel="noopener noreferrer">联机指南 ↗</a></p>'+
   '<div class="foot"><a class="action" download href="https://shfzhangjian.github.io/AI_GTA/ember-tide/ember-tide-lan.zip">下载联机包</a>'+btn('duo','双人同屏',true)+'</div>');
  return;
 }
 modal('lobby','联机合作',
 '<div class="label">'+title(stage)+'</div><p>房主创建房间，队友在同一网络打开房主的游戏地址，输入四位房间号。双方各用 1P 键位。</p><div class="stack">'+btn('create','创建房间',true)+'<div class="inputrow"><input id="code" maxlength="4" inputmode="numeric" placeholder="房间号" aria-label="四位房间号">'+btn('join','加入房间')+'</div></div>');
 fetch('/info').then(r=>r.json()).then(r=>{infoURLs=r.urls.filter(s=>/^https?:\/\/[\d.:]+\/$/.test(s));if(dialog==='room')room()}).catch(()=>{});
}
function room(){
 if(!Link.connected)return;
 const host=Link.host;
 let urls=infoURLs.length?infoURLs:[location.origin+'/'];
 modal('room','联机合作','<div class="label">房间号</div><div class="code">'+Link.code+'</div>'+
 (host&&!Link.ready?'<div class="invite"><canvas id="qr" aria-label="邀请二维码"></canvas><div><div class="small">队友连接相同 Wi-Fi 后<br>扫码加入或打开以下地址</div><div class="address" id="address"></div></div></div>':'')+
 '<p style="text-align:center">'+(Link.ready?'两名玩家已就绪':'等待队友加入…')+'<br>'+(host?title(stage):'等待房主开始')+'</p>'+
 '<div class="foot">'+btn('back','离开房间')+(host?btn('hostStart','开始冒险',true,!Link.ready):'')+'</div>');
 if(host&&!Link.ready){
  $('address').innerText=urls.join('\n');
  const qr=qrcode(0,'M');qr.addData(urls[0]+'?room='+Link.code);qr.make();
  const w=qr.getModuleCount(),c=$('qr');c.width=c.height=(w+8)*6;
  const pen=c.getContext('2d');pen.fillStyle='#fff';pen.fillRect(0,0,c.width,c.height);pen.fillStyle='#101127';
  for(let i=0;i<w;i++)for(let j=0;j<w;j++)if(qr.isDark(i,j))pen.fillRect(24+j*6,24+i*6,6,6);
 }
}
async function connect(host){
 if(!$('code')||Link.connected)return;
 const code=$('code').value;
 if(!host&&!/^\d{4}$/.test(code))return message('请输入四位数字房间号');
 const list=layer.querySelectorAll('.action');list.forEach(b=>b.disabled=true);
 try{if(host)await Link.create();else await Link.join(code)}
 catch(e){if(dialog==='lobby'){list.forEach(b=>b.disabled=false);message(e.message)}}
}
function enterHome(){
 if(dialog==='chapters')stage=previousStage;
 if(g?.outcome==='clear')stage=prefs.last;
 autoFire.fill(false);Link.leave();gameStarted=false;state='home';mode='solo';g=null;resetKeys();hide();home.hidden=false;play.hidden=true;Sound.scene('home',stage);View.clear();
}
function escape(){
 if(dialog==='how'){if(lastPanel==='settings')settings();else pausedUI();return}
 if(dialog==='pause')return resume();
 if(dialog==='room'||dialog==='lobby')Link.leave();
 if(dialog==='chapters')stage=previousStage;
 if(dialog==='result'||dialog==='ending')return enterHome();
 if(dialog)hide();else if(state==='run')pause();
}
function configureTips(){
 const labels=mode==='duo'?[['1P','A D 移动　W 跳　J 射击　F 连射　K L U 战斗'],['2P','← → 移动　↑ 跳　, 射击　N 连射　. / M 战斗']]:
 [['A D','移动'],['W / 空格','二段跳'],['J',prefs.autoAim?'自动瞄准':'锁向射击'],['F','连射'],[prefs.aimArrows?'方向键':'I / O','手动瞄准'],['K','挥刀'],['L','冲刺'],['U','爆发']];
 tips.innerHTML=labels.map(([k,t])=>'<span><kbd>'+k+'</kbd>'+t+'</span>').join('');
}
let acc=0;
function start(type,s=stage,retry=false,data=null){
 stage=s;mode=type;state='run';resetKeys();hide();home.hidden=true;play.hidden=false;
 g=data||(retry?Sim.retry(g):Sim.create(stage,type==='solo'?1:2,prefs.difficulty));
 if(type!=='guest'){prefs.last=stage;save()}
 gameStarted=true;pending=[];frames=[];lastSent=lastPacket=acc=0;lastInput=-1;
 View.clear();configureTips();Sound.scene(g.boss?'boss':'play',stage);
 if(type==='host')broadcast('start');
}
function pausedUI(){
 const guest=mode==='guest';
 modal('pause','暂停冒险','<div class="label">'+title(stage)+'</div><p>'+Sim.chapters[stage][1]+'</p><p class="small">澜　「'+Sim.chapters[stage][2]+'」</p><div class="stack">'+btn('resume','继续游戏',true)+btn('how','操作说明')+btn('audio',prefs.muted?'打开声音':'静音')+(guest?'':btn('retry',g.boss?'重试首领战':g.cp.active?'从检查点重试':'重新开始'))+btn('home','返回主菜单')+'</div>');
}
function pause(sync=true){
 if(state!=='run')return;
 state='pause';resetKeys();pausedUI();Sound.scene('pause',stage);
 if(sync&&Link.ready)Link.send({kind:'pause'});
}
function resume(sync=true){
 if(state!=='pause')return;
 state='run';resetKeys();hide();Sound.scene(g.boss?'boss':'play',stage);
 if(sync&&Link.ready)Link.send({kind:'resume'});
}
function result(){
 state='result';resetKeys();let win=g.outcome==='clear',guest=mode==='guest';
 Sound.scene(win?'clear':'dead',stage);
 if(win){
  const best=prefs.best[stage];
  prefs.best[stage]={shards:Math.max(g.shards,best?.shards||0),time:Math.min(g.clock,best?.time||Infinity)};
  prefs.unlocked=Math.max(prefs.unlocked,Math.min(11,stage+1));
  prefs.last=Math.min(11,stage+1);save();
 }
 const time=Math.floor(g.clock/60)+' 分 '+String(Math.floor(g.clock)%60).padStart(2,'0')+' 秒';
 const memory=[
  '那天，澜偷偷把灯塔的备用钥匙缝进了红围巾。','风车每转一圈，汐就往家里的旧地图上画一笔。','报时钟停在五点五十九分。末班列车晚到了一分钟。',
  '林中的每一朵花，都在重复一句「明天见」。','澜把船票折成小船，藏在救生舱的座椅下。','那段心跳声里，始终夹着两短一长的敲击。',
  '陌生的哥哥来自一封寄错地址的家书。','汐偷偷修好了通往日心的最后一台收音机。','秋千旁的墙上，还刻着你和澜量身高的横线。',
  '绯红将军等了三年，终于有人接过了钥匙。','印在船票背面的六点，其实是澜写下的愿望。','救生舱的乘客名单下，多了一行小字「欢迎回家」。'
 ][stage];
 const info=win?'<div class="label">'+title(stage)+'　·　'+Art.names[stage]+' 已击败</div><p>'+Sim.chapters[stage][3]+'</p>'+(g.shards===3?'<span class="memory">记忆回声　'+memory+'</span>':''):
 '<p>'+(g.boss?'已经抵达首领战。重试会恢复生命，保留碎片。':g.cp.active?'灯塔还亮着，从检查点继续冒险吧。':'在空中再按一次跳跃可以二段跳，冲刺时能穿过敌人和弹幕。')+'</p>';
 modal('result',win?(stage===11?'迎来黎明':'章节完成'):'火光熄灭',info+'<div class="small">◆ 碎片 '+g.shards+' / 3　击破 '+g.kills+'　'+time+'</div>'+
 (guest&&!(win&&stage===11)?'<p style="text-align:center">等待房主操作…</p>':'')+
 '<div class="foot">'+btn('home','主菜单')+(!guest||stage===11&&win?btn(win?'next':'retry',win?(stage===11?'尾声':'下一章'):'重试',true):'')+'</div>',false,false);
}
function ending(){
 modal('ending','余烬之海','<div class="label">终章　/　六点的船</div><p>「两张船票，还算数吗？」</p><p>澜笑着接过一张。晨光一点点染红海面，汐解开缆绳，你拉响了汽笛。岸边的十二座灯塔，再也不必替太阳守夜。</p><p style="text-align:center;color:#ffcd76">全十二章完　◆　感谢游玩</p>'+btn('home','回到主菜单',true),false,false);
}
async function fullscreen(){
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
  else if(document.documentElement.webkitRequestFullscreen)document.documentElement.webkitRequestFullscreen();
  else message('此浏览器可通过添加到主屏幕全屏游玩');
 }catch{message('当前窗口不支持全屏')}
}
function action(a){
 Sound.unlock();Sound.play(a==='back'?'back':'confirm');
 if(a.startsWith('stage-')){
  stage=+a.slice(6);
  document.querySelectorAll('.chapter').forEach((b,i)=>b.classList.toggle('chosen',i===stage));return;
 }
 if(a.startsWith('set-')||a.startsWith('diff-')){
  if(a.startsWith('diff-'))prefs.difficulty=+a.slice(5);
  else{let k=a.slice(4);prefs[k]=!prefs[k];if(prefs[k]&&(k==='music'||k==='sfx'))prefs.muted=false}
  Sound.set(prefs);save();tools();settings();
  layer.querySelector('[data-action="'+a+'"]')?.focus();return;
 }
 switch(a){
  case 'solo':start('solo');break;
  case 'duo':duo();break;
  case 'duoStart':start('duo');break;
  case 'world':lobby();break;
  case 'create':connect(true);break;
  case 'join':connect(false);break;
  case 'hostStart':if(Link.ready&&Link.host)start('host');break;
  case 'map':previousStage=stage;chapters();break;
  case 'use':hide();prefs.last=stage;save();select(0);message('已选择　'+title(stage));break;
  case 'settings':settings();break;
  case 'arrows':prefs.aimArrows=!prefs.aimArrows;save();settings();layer.querySelector('[data-action="arrows"]').focus();break;
  case 'how':how();break;
  case 'back':escape();break;
  case 'full':fullscreen();break;
  case 'audio':prefs.muted=!prefs.muted;Sound.set(prefs);save();tools();if(dialog==='pause')pausedUI();message(prefs.muted?'已静音':'声音已打开');break;
  case 'pause':pause();break;
  case 'resume':resume();break;
  case 'home':if(state==='result'&&g.outcome==='clear')stage=prefs.last;enterHome();break;
  case 'retry':start(mode,stage,true);break;
  case 'next':if(stage<11)start(mode,stage+1);else ending();break;
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');
 if(b&&!b.disabled){b.blur();action(b.dataset.action)}
 else if(e.target===layer&&!['result','ending'].includes(dialog))escape();
});
// Online hosts run exactly the same simulation as local teams. Guests send
// input edges immediately and render a short interpolation buffer.
function broadcast(kind){
 const snap={...g,pl:g.pl.filter(p=>p.x+p.w>=g.cam-32&&p.x<=g.cam+680),es:g.es.filter(e=>Math.abs(e.x-g.cam-320)<420),hz:g.hz.filter(h=>Math.abs(h.x-g.cam-320)<390)};
 Link.send({kind,snap,events:pending});pending=[];
}
Link.onchange=room;
Link.onclose=reason=>{
 if(state==='result'&&stage===11&&g?.outcome==='clear'){
  mode='solo';message('队友已离开，你可以继续阅读尾声。');return;
 }
 enterHome();message(reason);
};
Link.onmessage=msg=>{
 if(!msg||typeof msg!=='object')return;
 if(msg.kind==='pause')return pause(false);
 if(msg.kind==='resume')return resume(false);
 if(Link.host){
  if(state==='run'&&msg.kind==='input'&&Number.isInteger(msg.input)){
   const held=msg.input&255;
   queuedRemote|=(held&~remote)|(Number.isInteger(msg.pressed)?msg.pressed&255:0);
   // A zero angle is a valid shot to the right. Never accept out-of-range vectors.
   remoteAim=msg.aim==='auto'||msg.aim==='lock'||(Number.isFinite(msg.aim)&&Math.abs(msg.aim)<=Math.PI)?msg.aim:null;
   if(Number.isFinite(remoteAim)||((held|msg.pressed)&Sim.keys.shoot&&remoteTap==null))remoteTap=remoteAim;
   remote=held;remoteTime=performance.now();
  }
  return;
 }
 const a=msg.snap;
 if(!a||!Number.isInteger(a.stage)||!Sim.chapters[a.stage]||a.ps?.length!==2||
   !Number.isInteger(a.kills)||!Number.isInteger(a.shards)||!Number.isFinite(a.clock)||
   !['ps','pl','hz','loot','es','bullets'].every(k=>Array.isArray(a[k]))||!['','clear','dead'].includes(a.outcome))return;
 if(msg.kind==='start'){start('guest',a.stage,false,a);return}
 if(!gameStarted||mode!=='guest'||msg.kind!=='frame')return;
 if(Array.isArray(msg.events))View.effects(msg.events);
 if(!g.boss&&a.boss)Sound.scene('boss',a.stage);
 if(a.outcome){g=a;frames=[];result();return}
 frames.push([performance.now(),a]);if(frames.length>5)frames.shift();
};
function interpolate(now){
 const time=now-37;
 while(frames.length>=2&&frames[1][0]<=time)frames.shift();
 if(!frames.length)return;
 const [ta,a]=frames[0];g=a;
 if(frames.length<2)return;
 const [tb,b]=frames[1],v=Math.min(1,Math.max(0,(time-ta)/(tb-ta||1))),mix=(a,b)=>a+(b-a)*v;
 const move=(p,q)=>q&&Math.abs(p.x-q.x)<55?{...p,x:mix(p.x,q.x),y:mix(p.y,q.y)}:p;
 g={...a,t:mix(a.t,b.t),cam:mix(a.cam,b.cam),ps:a.ps.map((p,i)=>move(p,b.ps[i])),es:a.es.map(p=>move(p,b.es.find(q=>p.id===q.id))),boss:a.boss?move(a.boss,b.boss):null};
}
const keys1={KeyA:1,KeyD:2,KeyW:4,Space:4,KeyJ:8,KeyK:16,KeyL:32,KeyU:64,KeyS:128};
const keys2={ArrowLeft:1,ArrowRight:2,ArrowUp:4,Comma:8,Period:16,Slash:32,KeyM:64,ArrowDown:128,Numpad1:8,Numpad2:16,Numpad3:32,Numpad0:64};
function arrowAim(){return mode!=='duo'&&prefs.aimArrows}
function aimKey(code){
 return code==='KeyI'||code==='KeyO'||(arrowAim()&&code.startsWith('Arrow'))||
  (mode==='duo'&&['BracketLeft','BracketRight','Numpad4','Numpad6','Numpad8','Numpad5'].includes(code));
}
function keyboardAngle(id){
 const down=k=>Number(keyset.has(k));
 let x,y;
 if(id===1){
  x=down('BracketRight')-down('BracketLeft')||down('Numpad6')-down('Numpad4');
  y=down('Numpad5')-down('Numpad8');
 }else{
  x=down('KeyO')-down('KeyI');y=0;
  if(arrowAim()){x=x||down('ArrowRight')-down('ArrowLeft');y=down('ArrowDown')-down('ArrowUp')}
 }
 return x||y?Math.atan2(y,x):null;
}
function mask2(){
 let b=pad2;
 for(const k of keyset)if(!aimKey(k))b|=keys2[k]||0;
 return b;
}
function mask1(){
 let a=pad1;
 for(const n of touches.values())a|=n;
 for(const k of keyset)a|=keys1[k]||0;
 return a|(mode==='duo'?0:mask2());
}
function controlsFor(id){
 const held=id?mask2():mask1();
 const pointer=id?null:mouse?mouseAngle():drag?.angle;
 const angle=pointer??keyboardAngle(id)??padAim[id]??(mode==='duo'?null:padAim[1])??tapAim[id];
 const input=held|(autoFire[id]||Number.isFinite(angle)?Sim.keys.shoot:0);
 const fireKey=(held|(id?pressed2:pressed))&Sim.keys.shoot;
 let aim=null;
 if(Number.isFinite(angle))aim=angle;
 else if(prefs.autoAim&&(fireKey||autoFire[id]))aim='auto';
 else if(fireKey)aim='lock';
 return {input,aim};
}
function recordPress(first,second){
 pressed|=first|(mode==='duo'?0:second);
 if(mode==='duo')pressed2|=second;
}
function nav(key){
 if(dialog){
  const list=[...layer.querySelectorAll('button:not(:disabled),input')].filter(e=>!e.classList.contains('close'));
  const i=list.indexOf(document.activeElement);
  if(key==='Enter'||key==='Space'){
   if(i<0&&dialog==='result'&&mode==='guest'&&!layer.querySelector('.primary'))return;
   let b=i>=0?list[i]:layer.querySelector('.primary:not(:disabled)')||list[0];
   if(b?.id==='code')action('join');else b?.click();
  }else if(list.length){
   let step=key==='ArrowUp'||key==='ArrowLeft'?-1:1;
   if(dialog==='chapters'&&list[i]?.classList.contains('chapter')&&['ArrowUp','ArrowDown'].includes(key))step*=innerWidth/innerHeight<.8?3:4;
   list[i===-1?0:(i+step+list.length*4)%list.length].focus();
  }
 }else if(state==='home'){
  if(key==='Enter'||key==='Space'){
   const el=document.activeElement;
   if(el?.classList.contains('tool'))el.click();else menu.children[focus].click();
  }else{
   select((focus+(key==='ArrowUp'||key==='ArrowLeft'?3:1))%4);
   if(document.activeElement!==document.body)document.activeElement.blur();
  }
 }
}
function physicalKey(e){
 if(e.code&&e.code!=='Unidentified')return e.code;
 if(e.key===' '||e.key==='Spacebar'||e.keyCode===32)return 'Space';
 if(/^[a-z]$/i.test(e.key))return 'Key'+e.key.toUpperCase();
 return e.key;
}
window.addEventListener('keydown',e=>{
 const c=physicalKey(e);if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(!e.repeat)Sound.unlock();
 if(c==='Escape'||c==='KeyP'&&state!=='home'){e.preventDefault();if(!e.repeat)escape();return}
 if(state!=='run'){
  if(e.target.id==='code'&&c!=='Enter')return;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter','Space','KeyW','KeyS'].includes(c)){
   e.preventDefault();if(!e.repeat)nav(c==='KeyW'?'ArrowUp':c==='KeyS'?'ArrowDown':c);
  }return;
 }
 if(c==='KeyF'||(c==='KeyN'&&mode==='duo')){
  e.preventDefault();if(e.repeat)return;
  const id=c==='KeyN'?1:0;
  autoFire[id]=!autoFire[id];
  message((mode==='duo'?((id+1)+'P　'):'')+'自动连射已'+(autoFire[id]?'开启':'关闭'));
  return;
 }
 if(aimKey(c)){
  e.preventDefault();
  if(!e.repeat){
   keyset.add(c);
   const id=mode==='duo'&&c!=='KeyI'&&c!=='KeyO'?1:0;
   tapAim[id]=keyboardAngle(id);
  }
  return;
 }
 if(keys1[c]||keys2[c]){
  e.preventDefault();
  if(!e.repeat&&!keyset.has(c)){keyset.add(c);recordPress(keys1[c]||0,keys2[c]||0)}
 }
});
window.addEventListener('keyup',e=>keyset.delete(physicalKey(e)));
window.addEventListener('blur',()=>{resetKeys();if(state==='run'&&!Link.ready)pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='run')pause()});
document.addEventListener('pointerdown',e=>{
 Sound.unlock();if(!touch&&e.pointerType==='touch'){touch=true;document.body.classList.add('touch')}
},{passive:true});
document.addEventListener('contextmenu',e=>e.preventDefault());
function padMask(p){
 if(!p)return 0;
 const b=i=>p.buttons[i]?.pressed;
 return (b(14)||p.axes[0]<-.35?1:0)|(b(15)||p.axes[0]>.35?2:0)|(b(0)?4:0)|(b(2)||b(7)?8:0)|(b(3)?16:0)|(b(1)?32:0)|(b(5)?64:0)|(b(13)||p.axes[1]>.65?128:0);
}
function stickAngle(pad){
 const x=pad?.axes[2]||0,y=pad?.axes[3]||0;
 return Math.hypot(x,y)>.3?Math.atan2(y,x):null;
}
function controllers(){
 let pads;try{pads=navigator.getGamepads?.()}catch{return}if(!pads)return;
 const a=pads[0],b=pads[1],next1=padMask(a),next2=padMask(b);
 if(state==='run'){
  recordPress(next1&~pad1,next2&~pad2);
  padAim[0]=stickAngle(a);padAim[1]=stickAngle(b);
  if(padAim[0]!=null)tapAim[0]=padAim[0];
  if(padAim[1]!=null)tapAim[mode==='duo'?1:0]=padAim[1];
 }
 pad1=next1;pad2=next2;
 const ok=a?.buttons[9]?.pressed||b?.buttons[9]?.pressed;
 const k=a?.buttons[12]?.pressed||a?.axes[1]<-.5?1:pad1&128?2:pad1&4?3:pad1&32?4:pad1&1?5:pad1&2?6:0;
 if(ok&&!prevPad){if(state==='home'&&!dialog)nav('Enter');else escape()}
 else if(k&&k!==prevNav&&state!=='run'){if(k===4)escape();else nav(['','ArrowUp','ArrowDown','Enter','','ArrowLeft','ArrowRight'][k])}
 prevPad=ok;prevNav=k;
}
const breeze=$('breeze'),bc=breeze.getContext('2d');
const flecks=Array.from({length:85},()=>[Math.random(),Math.random(),Math.random(),Math.random()*6.28]);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function backdrop(t){
 if(calm)return;
 const w=800,h=Math.round(w*innerHeight/innerWidth);
 if(breeze.width!==w||breeze.height!==h){breeze.width=w;breeze.height=h}
 bc.clearRect(0,0,w,h);
 for(const [a,b,k,f] of flecks){
  let x=Math.round((a*w+t*(3+k*11)+6*Math.sin(k*t+f))%w),y=Math.round(((b*h-t*(4+9*k))%h+h)%h);
  bc.globalAlpha=(x<350?.29:.64)*(.64+.36*Math.sin(t*2+f));bc.fillStyle=k>.6?'#fff195':'#ff8b40';bc.fillRect(x,y,k>.5?2:1,1);
  if(k>.82)bc.fillRect(x+1,y-1,2,1);
 }
 bc.globalAlpha=1;
}
let then=performance.now(),lastWind=0;
function frame(now){
 requestAnimationFrame(frame);
 const dt=Math.min(.085,Math.max(0,(now-then)/1000));then=now;
 controllers();
 if(state==='home'){if(now-lastWind>33&&!dialog){backdrop(now/1000);lastWind=now}return}
 if(!g)return;
 if(state==='run'){
  if(mode==='guest'){
   const {input,aim}=controlsFor(0);
   if(pressed||input!==lastInput||aim!==lastAim||now-lastSent>120){
    if(Link.send({kind:'input',input,pressed,aim})){pressed=0;lastInput=input;lastAim=aim;lastSent=now}
   }
   tapAim[0]=null;
   interpolate(now);
  }else{
   acc+=dt;
   let boss=!!g.boss;
   while(acc>=1/60){
    const first=controlsFor(0);
    const second=mode==='duo'?controlsFor(1):mode==='host'&&now-remoteTime<=580?{input:remote,aim:remoteTap??remoteAim}:null;
    Sim.tick(g,[first.input,second?.input||0],1/60,[pressed,mode==='host'?queuedRemote:pressed2],
      [first.aim,second?.aim]);
    acc-=1/60;pressed=pressed2=queuedRemote=0;tapAim.fill(null);remoteTap=null;
   }
   if(g.boss&&!boss)Sound.scene('boss',stage);
   const ev=g.events.splice(0);View.effects(ev);
   if(mode==='host'){
    pending.push(...ev);
    if(now-lastPacket>=30||g.outcome){broadcast('frame');lastPacket=now}
   }
   if(g?.outcome)result();
  }
  if(!g)return;
  tips.style.opacity=g.t<12&&!g.boss?'1':'0';
  if(touch)$('pad').lastElementChild.classList.toggle('charged',g.ps[mode==='guest'?1:0].charge>=99.99);
  View.draw(g,dt,prefs.shake,mode==='guest'?[false,autoFire[0]]:autoFire);
 }
}
Sound.set(prefs);Sound.scene('home',0);build();requestAnimationFrame(frame);
const query=new URLSearchParams(location.search);
const invitation=query.get('room');
if(!hostedGame&&invitation&&/^\d{4}$/.test(invitation)){
 lobby();$('code').value=invitation;
 layer.querySelector('[data-action="join"]').classList.add('primary');
 layer.querySelector('[data-action="create"]').classList.remove('primary');
 history.replaceState(null,'',location.pathname);
}else if(query.get('mode')==='duo'){
 select(1,false);duo();
}else if(query.get('mode')==='solo'){
 start('solo');
}
})();
