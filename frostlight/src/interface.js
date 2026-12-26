import {games,labels,colors,css,pi,tau,clamp,cos,sin,abs,min,max,hypot} from './shared.js'
import {reportImpact} from './impacts.js'
import {flakes,collected} from './stars.js'
export const $=id=>document.getElementById(id)
const names=['一','二','三','四']
export function scoreText(id,v,net=false){
 if(net&&id>=4)return v+' 分'
 return id===4||id===5?'乘坐完成':id===6||id===7?v+' 分':v.toFixed(2)+' 秒'
}
let toastHandle
export function toast(msg){
 $('toast').hidden=false;$('toast').textContent=msg;clearTimeout(toastHandle);toastHandle=setTimeout(()=>$('toast').hidden=true,3600)
}
const mx=x=>(x+117)*2.85,mz=z=>(z+73)*2.18
function mapDraw(canvas,players,selected,focus=null){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,small=!!focus
 const dot=(x,z,r,c)=>{ctx.beginPath();ctx.arc(mx(x),mz(z),r,0,tau);ctx.fillStyle=c;ctx.fill()}
 ctx.resetTransform();ctx.fillStyle='#0a2343';ctx.fillRect(0,0,w,h);ctx.save()
 if(small){ctx.translate(w/2,h/2);ctx.rotate(focus.yaw);ctx.scale(1.13,1.47);ctx.translate(-mx(focus.pos.x),-mz(focus.pos.z))}
 else ctx.scale(w/800,h/400)
 function block(x,z,a,b,c){ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(mx(x-a/2),mz(z-b/2),a*2.85,b*2.18,7);ctx.fill()}
 function line(pts,c,l){
   ctx.strokeStyle=c;ctx.lineWidth=l;ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath()
   for(let [x,z] of pts)ctx.lineTo(mx(x),mz(z));ctx.stroke()
 }
 block(20,19,270,172,'#173d5a')
 for(let pts of [[[0,-35],[0,76],[5,77]], [[-68,36],[-38,29],[89,29],[125,53]], [[-37,11],[0,29],[52,-35]], [[-28,76],[0,60]], [[91,18],[86,29]]])line(pts,'#3d677c',10)
 block(0,-48,52,20,'#356489');block(-85,-20,40,100,'#265577');block(102,-25,17,77,'#265577');block(141,-12,23,120,'#265577');block(-38,58,20,40,'#265577');block(43,31,46,30,'#265577');block(5,94,28,24,'#265577')
 dot(60,-48,28,'#2a5f86');dot(-37,0,22,'#285676');dot(-15,4,10,'#aacce0')
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#d0eeff';ctx.font='bold 16px Microsoft YaHei';ctx.fillText('冰宫',mx(0),mz(-48))
 for(const g of games){
   if(g.id===selected)dot(g.x,g.z,22,'#fff')
   dot(g.x,g.z,small?15:17,css(g.color));ctx.fillStyle='#091b36';ctx.font='bold 18px Arial';ctx.fillText(g.id+1,mx(g.x),mz(g.z)+1)
 }
 for(const [i,[x,z]] of flakes.entries()){
   if(collected.has(i))continue
   dot(x,z,10,'#74422c')
   ctx.font='bold 22px Arial';ctx.fillStyle='#ffdf68';ctx.fillText('✦',mx(x),mz(z)+1)
 }
 for(let p of players){
   const pos=p.person.root.position
   ctx.save();ctx.translate(mx(pos.x),mz(pos.z));ctx.rotate(-p.yaw)
   ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(9,9);ctx.lineTo(0,5);ctx.lineTo(-9,9);ctx.closePath()
   ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle=css(p.color);ctx.fill();ctx.restore()
 }
 ctx.restore()
 if(small){
   ctx.font='bold 21px Arial';ctx.textAlign='center';ctx.fillStyle='#fff'
   ctx.fillText('N',w/2+sin(focus.yaw)*w*.43,h/2-cos(focus.yaw)*h*.43+6)
 }
}
export function pane(p,openMap){
 let el=document.createElement('div');el.className='pane';el.style.setProperty('--accent',css(p.color))
 el.innerHTML='<div class="hud"></div><canvas class="radar" width="320" height="320" title="乐园地图"></canvas><div class="instruction"></div><div class="interaction"></div><div class="bar"></div><div class="count"></div><div class="power"><i></i></div><div class="result" hidden></div>'
 $('panes').append(el)
 const [hud,radar,inst,interact,bar,count,power,result]=el.children
 radar.onclick=()=>openMap(p.net?0:p.i)
 function set(n,s){if(n._text!==s){n._text=s;n.innerHTML=s;n.hidden=!s}}
 function draw(t,players,live){
   const [move,key,back,view]=p.pad?['左摇杆','A','B','Y']:labels[p.net?0:p.i],s=p.state,g=p.run?.g
   const badge='<span class="player">P'+(p.i+1)+'</span>'
   const n=p.near
   set(hud,badge+(g?g.name:'<span>游园印章</span><b class="accent">'+p.stamps.size+' / 8</b><b class="gold">✦ '+collected.size+'/6</b>')+(live&&p.i===0?' · 体感':'' ))
   radar.hidden=!!g
   if(!g)mapDraw(radar,p.net?[...p.peers,p]:players,-1,p)
   const camera=p.focus?'　0 分屏':''
   set(inst,(g?(p.done?'':(s.hint||g.hint).replaceAll('动作键',key)+(g.id<=2?'　'+view+' 视角':'')+'　'+back+' 退出'):move+' 移动　'+key+' 互动　'+view+' 视角　C 近景　M 地图')+camera)
   set(interact,g?'':n?'<div><kbd>'+key+'</kbd>　'+n.name+'</div><small>'+n.tag+'　·　开始体验</small>':p.talk>t?p.dialogue:p.friend?'<div><kbd>'+key+'</kbd> 和游客打招呼</div>':'')
   set(bar,g&&!p.done?(p.reaction?'<b style="color:#ffe3ac">'+reportImpact(p.reaction)+'</b>':s.stat)+'<i style="width:'+100*clamp(s.progress||0)+'%"></i>':'')
   set(count,g&&p.run.wait>0?String(Math.ceil(p.run.wait)):'')
   power.hidden=s?.power==null||!!p.done||!g
   if(!power.hidden)power.firstChild.style.width=100*s.power+'%'
   if(p.done){
     const best=p.records[g.id],event=!!p.run.key
     const rivals=players.filter(x=>x!==p&&x.done&&x.run.g===g).map(x=>'P'+(x.i+1)+' '+scoreText(g.id,x.done.score)).join('　')
     set(result,'<strong>'+g.name+' · 已盖章</strong><b>'+scoreText(g.id,p.done.score,event)+'</b><small>'+(event?'本场成绩见右上方排名':rivals||((g.id===4||g.id===5)?'游园印章 '+p.stamps.size+' / 8':'个人最佳 '+scoreText(g.id,best)))+'</small><div>'+(event?'':'<kbd>'+key+'</kbd> 再来一次　')+'<kbd>'+back+'</kbd> 回乐园</div>')
   }else set(result,'')
 }
 return {el,draw}
}
export function ui(app){
 const dialog=$('dialog'),veil=$('veil')
 let n=1,focus=0,selected=0,view=''
 const close=()=>{veil.hidden=true;app.paused=false;dialog.innerHTML='';view='';app.clear()}
 function open(name,body){
   app.clear();view=name;app.paused=true;veil.hidden=false
   dialog.innerHTML='<header><h2>'+name+'</h2><button class="close" id="close">×</button></header>'+body
   $('close').onclick=close
 }
 const controls='<table><tr><th>玩家</th><th>前 / 左 / 后 / 右</th><th>进入 / 动作</th><th>离开</th><th>视角</th></tr>'+labels.map((row,i)=>'<tr><td style="color:'+css(colors[i])+'">P'+(i+1)+'</td>'+row.map(s=>'<td>'+s+'</td>').join('')+'</tr>').join('')+'</table>'
 function help(){
   open('游玩指南',controls+'<p>前进或后退，按左右键转身。按住前进会自动跑起来。同时按左 Shift 或手柄 LB 保持慢走。拖动画面可以环视，在园区、冰滑梯、雪圈和滑雪中，按视角键切换第一、第三人称。走近发光圆环后按动作键开始，也可以在地图上直达入口。走近游客按动作键打招呼。</p><p><b>Z</b> 切换人物特写，<b>C</b> 在游园、滑冰、滑雪、滑梯和雪圈中轮换跟随近景、侧面、正面和常规视角。近景可拖动环绕，滚轮调距离。分屏时按数字 1～4 单独跟拍一位玩家，按 0 恢复分屏。其他玩家仍可操作。</p><p>沿路收集地图上的六片金雪花（✦），可以和朋友一起点亮烟花秀。每玩完一个项目收集一枚印章。滑雪和雪圈每漏一门加 2 秒。全员可以同时进入同一项目比成绩，也能各玩各的。</p><p><b>M</b> 地图　 <b>Esc</b> 暂停　 <b>空格</b> 玩家一跳跃　 <b>手柄</b> 左摇杆移动，A 动作，B 退出，Y 视角。手柄按接入顺序对应玩家。多人建议搭配手柄，避免键盘同时按键冲突。</p><div class="row menu"><button id="ok" class="primary">知道了</button></div>')
   $('ok').onclick=close
 }
 function pause(){
   if(app.paused){close();return}
   if(!app.players.length)return
   if(app.lan?.online){
     open('联机设置','<p>联机时菜单不会暂停比赛。使用 WASD 移动，E 互动，Q 退出项目，左 Shift 慢走，R 切换视角，C 切换近景，Z 人物特写，M 打开地图，L 查看房间。</p><div class="row left"><button class="tab" id="quality">'+(app.hq?'画质 · 精致':'画质 · 流畅')+'</button><button class="tab" id="netInspect">我的房间</button><button class="tab" id="reset">回到广场</button></div><div class="row menu"><button id="homeBtn" class="ghost">离开房间</button><button class="primary" id="resume">继续游园</button></div>')
     $('resume').onclick=close;$('netInspect').onclick=app.lan.open
     $('quality').onclick=()=>{app.hq=!app.hq;app.resize();$('quality').textContent=app.hq?'画质 · 精致':'画质 · 流畅'}
     $('reset').onclick=()=>{app.warp(app.players[0]);close()}
     $('homeBtn').onclick=()=>{close();app.home()};return
   }
   open('暂停游园','<div class="row left"><button class="tab" id="quality">'+(app.hq?'画质 · 精致':'画质 · 流畅')+'</button><button class="tab" id="motion">'+(app.live?'关闭体感':'开启体感')+'</button><button class="tab" id="manual">操作说明</button><button class="tab" id="reset">回到广场</button></div><p>左 Shift 慢走　C 切换近景　Z 人物特写　拖动旋转 · 滚轮缩放　1～4 单人跟拍 · 0 恢复分屏</p><p id="motionInfo">'+(location.protocol==='file:'?'体感模式需使用目录中的「体感启动.cmd」打开，再在这里开启。':'可选体感会请求摄像头权限。玩家一在广场静止时可模仿你的动作。识别在本机完成，返回标题页会关闭摄像头。')+'</p>'+controls+'<div class="row menu"><button id="homeBtn" class="ghost">返回标题</button><button class="primary" id="resume">继续游园</button></div>')
   $('resume').onclick=close;$('manual').onclick=help
   $('quality').onclick=()=>{app.hq=!app.hq;app.resize();$('quality').textContent=app.hq?'画质 · 精致':'画质 · 流畅'}
   $('motion').disabled=location.protocol==='file:'
   $('motion').onclick=async()=>{
     const btn=$('motion');btn.disabled=true;btn.textContent='正在连接…'
     try{await app.pose();btn.textContent=app.live?'关闭体感':'开启体感';if(app.live)toast('体感已开启，站定后面向摄像头挥挥手')}catch(e){btn.textContent='开启体感';toast('体感未开启，请检查摄像头权限和设备')}
     btn.disabled=false
   }
   $('reset').onclick=()=>{app.players.forEach(p=>app.warp(p));close()}
   $('homeBtn').onclick=()=>{close();app.home()}
 }
 function map(i=0){
   if(!app.players.length)return
   $('toast').hidden=true
   if(view==='乐园地图'){close();return}
   const net=app.lan?.online
   focus=net?0:i;selected=app.players[focus].near?.id??selected
   open('乐园地图','<div id="people" class="row left"><span class="gold">✦ 金雪花 '+collected.size+'/6</span>'+app.players.map(p=>'<button class="tab" data-p="'+(net?0:p.i)+'">P'+(p.i+1)+' 的地图</button>').join('')+'</div><canvas id="atlas" width="1200" height="600"></canvas><div id="dest">'+games.map(g=>'<button data-d="'+g.id+'">'+(g.id+1)+'　'+g.name+'</button>').join('')+'</div><div class="rideDesc"></div><div class="row menu"><button class="ghost" id="warp">到入口</button><button class="primary" id="join">开始体验</button>'+(net?'<button class="primary" id="inviteMap">邀请比赛</button>':app.players.length>1?'<button class="primary" id="race">全员一起玩</button>':'')+'</div>')
   function show(){
     const p=app.players[focus],g=games[selected]
     mapDraw($('atlas'),net?[...app.lan.peers,p]:app.players,selected)
     for(let el of document.querySelectorAll('[data-p]'))el.classList.toggle('on',Number(el.dataset.p)===focus)
     for(let el of document.querySelectorAll('[data-d]')){
       const k=Number(el.dataset.d);el.classList.toggle('on',k===selected);el.textContent=(p.stamps.has(k)?'✓ ':k+1+' ')+games[k].name
     }
     document.querySelector('.rideDesc').innerHTML='<b>'+g.name+'</b><small>'+g.tag+(p.records[g.id]!=null?'　个人最佳 '+scoreText(g.id,p.records[g.id]):'')+'</small><p>'+g.desc+'</p>'
     $('join').textContent=net?'独自体验':'P'+(focus+1)+' 开始体验'
     if(net){$('inviteMap').textContent=app.lan.racing?'返回比赛':'邀请比赛';$('warp').disabled=$('join').disabled=app.lan.racing}
   }
   for(let el of document.querySelectorAll('[data-p]'))el.onclick=()=>{focus=+el.dataset.p;show()}
   for(let el of document.querySelectorAll('[data-d]'))el.onclick=()=>{selected=+el.dataset.d;show()}
   $('atlas').onclick=e=>{
     let box=e.target.getBoundingClientRect(),x=(e.clientX-box.left)/box.width*800,z=(e.clientY-box.top)/box.height*400
     let g=games.find(g=>hypot(mx(g.x)-x,mz(g.z)-z)<29)
     if(g){selected=g.id;show()}
   }
   $('warp').onclick=()=>{app.warp(app.players[focus],games[selected]);close()}
   $('join').onclick=()=>{app.enter(app.players[focus],games[selected]);close()}
   if(net)$('inviteMap').onclick=()=>{close();if(!app.lan.racing)app.lan.invite(selected)}
   if($('race'))$('race').onclick=()=>{app.players.forEach(p=>app.enter(p,games[selected]));close()}
   show()
 }
 $('modes').onclick=e=>{if(e.target.dataset.n){n=+e.target.dataset.n;for(let el of $('modes').children)el.classList.toggle('on',el===e.target)}}
 $('go').onclick=()=>app.play(n)
 $('guide').onclick=()=>map();$('pause').onclick=pause;$('help').onclick=help
 $('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('可按 F11 切换全屏')}}
 $('sound').onclick=()=>{app.mute=!app.mute;$('sound').classList.toggle('off',app.mute);app.sound()}
 veil.onclick=e=>{if(e.target===veil)close()}
 return {pause,map,close,open}
}
