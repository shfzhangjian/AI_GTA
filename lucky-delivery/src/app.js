import {dispatch,advance,amount,reason,perimeter} from './patrol'
import {places,cars,traffic,makeCity,dist,clamp,wall,route,grid} from './city'
import {pedestrians,fixtures,resolveBike} from './contact'
import {icon} from './icons'
const $=s=>document.querySelector(s), act=k=>$('[data-a="'+k+'"]')
const profile={debt:0,lastFine:0,pending:0,cash:0,best:0,up:[0,0,0,0,0,0],kind:0,next:0,view:0,sound:true,orders:0}
try{Object.assign(profile,JSON.parse(localStorage.getItem('fastBunV1')||'{}'))}catch{}
while(profile.up.length<6)profile.up.push(0)
function debit(n){
 const charge=Math.min(n,profile.cash)
 profile.cash-=charge;profile.debt+=n-charge
 profile.lastFine=n;profile.pending=0
}
if(profile.pending>0)debit(profile.pending)
let persistent=true
function save(){
 try{localStorage.setItem('fastBunV1',JSON.stringify(profile))}catch{persistent=false}
 $('#record').textContent=profile.best;$('#balance').textContent=profile.cash
 act('sound').innerHTML='<i>'+icon(profile.sound?'audio':'mute')+'</i>'
}
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))
save()
let state='home',sim=0,render,loading,ctx,engine,volume,keys={},lastTS=0
const viewNames=['第三人称','第一人称','2D 俯视']
const offers=[
 ['李大爷','番茄牛腩汤','我把饭都盛好了，你可别只送来个碗啊！','急转、急刹会洒汤，至少保留 60%。',75,65,60,'汤量','汤还这么满！给你加个鸡腿！'],
 ['小桃','生日蛋糕','今天我十八岁，去年也是。奶油可别塌了！','碰撞会压坏奶油，完好度至少 75%。',85,82,75,'完好','蜡烛刚点上，许愿明年还十八！'],
 ['陈经理','冰摇乌龙茶','今天开了八个会，急需一点冰静。','取货后 35 秒内送达，冰块才够多。',78,80,1,'冰量','喝了这杯茶，我宣布今天散会！'],
 ['阿强','告白玫瑰','花是给我妈的。她刚学会发语音，催了我五十九秒。','车速超过 36 km/h 会吹落花瓣，至少保留 70%。',105,97,70,'花瓣','我妈说你比我靠谱多了！'],
 ['小周','比赛报名表','我的腿准备好了，报名表还在打印店。','取货后 30 秒内送到球馆，赶上报名。',76,92,1,'时效','报上了！下次咱俩比比谁快！'],
 ['朱店长','孜然烤串','别让隔壁健身房闻到，上回他们全来了。','取餐后每秒降温 1%，热度至少 55%。',83,86,55,'热度','这温度刚好，留一串给你！'],
 ['苏阿姨','两条金鱼','两位乘客晕车，请照顾一下它们的心情。','转弯过快、急刹和碰撞都会减分，心情至少 70%。',92,101,70,'心情','它俩刚才吐了个赞美的泡泡！'],
 ['老马','麻婆豆腐','不要香菜，多加辣，最好辣得我忘了周一。','碰撞和颠簸会弄碎豆腐，完整度至少 65%。',105,110,65,'完整','辣得我想起来了，今天是周六！']
]
const boosts=[['bolt','闪电加速器','每级提高 10% 最高车速'],['bag','减震保温箱','每级减少 18% 货损和温度流失'],['cat','招财橘猫','每级增加 20% 基础配送费'],['book','导航手机架','每级扩大 1 米取送范围，显示路况'],['cup','直播相机','每级获得 8～20 金币观众打赏'],['bag','好运头盔','每级少扣 0.5 秒碰撞罚时']]
const cost=[55,125,230]
const strict=()=>[2,4,7].includes(index)
const helpers=[
 ['斑马线上的奶奶','奶奶拎着一大袋菜，冲你招手，“小伙子，能扶我过个马路吗？”','扶奶奶过街','奶奶送你一根大葱，祝你一路葱通！'],
 ['包子大逃亡','老板的蒸笼翻了，一群包子正在集体越狱。','帮忙捡包子','包子已归队，老板给你比了个大拇指！'],
 ['柴犬遛主人','一只柴犬拖着主人绕了三圈，牵引绳快打成中国结了。','帮忙解绳','柴犬宣布你是它的人类好朋友！'],
 ['水果开会','水果摊的橘子滚了一地，橘猫正和它们认亲。','帮忙收橘子','摊主夸你是这条街最甜的仔！']
]
const pranks=[['广场舞天团变阵，借道扭两下！',3],['大鹅查驾照，交出一片菜叶！',4],['橘猫按了喇叭，跟隔壁猫聊起来了！',2],['洒水车巡演，免费洗了个头！',3],['一只柯基误把你当成了遛狗车！',2],['导航说“您已到达月球”，重启中！',4]]
const demands=['陈经理：“冰块少一块，我都数得出来！不接受迟到。”','小周：“报名表要比我先到，一秒也不能迟！”','老马：“我点的特急辣，迟一秒就不辣了！”']
const pick=a=>a[Math.floor(Math.random()*a.length)]
let traveled=0,incident,helped=false,extra=0,delayAt=0,afterPickup=0,pranked=false,tip=0,tipLive=0,fee=0,early=0,liveBonus=0,helpAt=0
const range=()=>5.45+profile.up[3]
function cheers(){
 if(!profile.up[4]||liveBonus>=2)return
 const amount=profile.up[4]*(4+Math.floor(Math.random()*7))
 liveBonus++;tipLive+=amount
 liveText=pick(['小鱼干','隔壁老王','汤圆圆','猫爪饼','热心市民'])+' 打赏 +'+amount
 melody([987,1318],.082)
}
function comicDelay(){
 pranked=true
 let [msg,s]=pick(pranks)
 time=Math.max(0,time-s);p.v*=.27;toast(msg+' −'+s+' 秒',3.1);melody([494,330,262])
}
let p,job,index=0,phase=0,target,time,quality,streak=0,runCash=0,notice=0,hit=0,warning=0,elapsed=0,liveText=''
function soundOn(){
 if(!profile.sound)return
 try{
 if(!ctx){ctx=new AudioContext();engine=ctx.createOscillator();volume=ctx.createGain();volume.gain.value=0;engine.type='triangle';engine.connect(volume).connect(ctx.destination);engine.start()}
 if(ctx.state==='suspended')ctx.resume()
 }catch{}
}
function melody(notes,step=.089){
 if(!ctx||!profile.sound)return
 notes.forEach((n,i)=>{const osc=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*step
 osc.type='sine';osc.frequency.value=n;osc.connect(g).connect(ctx.destination);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.135,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+step*1.9);osc.start(t);osc.stop(t+step*2)})
}
const tag=k=>'<i>'+icon(k)+'</i>'
const button=(a,text,cls='small')=>'<button class="'+cls+'" data-a="'+a+'">'+text+'</button>'
function panel(mode,body,back=''){
 closeApps();call.hidden=promptEl.hidden=true;keys={};if(volume)volume.gain.value=0
 state=mode;$('#veil').hidden=false
 $('#panel').className=mode
 $('#panel').innerHTML=(back?button(back,tag('close'),'round'):'')+body
 $('#veil').scrollTop=0
}
function home(){
 if(p?.police)fine(p.police)
 state='home';closeApps();dismissHelp();$('#bar').hidden=false;streak=runCash=0;p=null;keys={}
 $('#home').hidden=false;$('#hud').hidden=$('#veil').hidden=true
 $('#game').classList.remove('playing');act('view').hidden=act('pause').hidden=true;act('full').hidden=!document.fullscreenEnabled
 save()
}
const row=(...a)=>'<div class="row">'+a.join('')+'</div>'
function line(k,title,txt,extra=''){return '<div class="line">'+tag(k)+'<div><b>'+title+'</b><p>'+txt+'</p></div>'+extra+'</div>'}
function shop(){

 panel('shop','<h1>装备升级</h1><div class="money">'+tag('coin')+profile.cash+'</div>'+boosts.map(([i,n,d],k)=>{
 const l=profile.up[k],v=cost[l]
 return line(i,n+'　Lv.'+l,d,'<button class="buy" data-a="buy'+k+'" '+(!v||profile.cash<v?'disabled':'')+'>'+(v?tag('coin')+v:'已满级')+'</button>')
 }).join('')+'<p>'+(persistent?'送单赚金币，升级后永久生效':'浏览器禁止存储，本次升级仅在页面内生效')+'</p>'+button('back','返回','big'),'back')
}
function help(){
 panel('help','<h1>骑手小抄</h1>'+
 line('bag','来单啦！','接单后开始倒计时。跟着青色路线，先去店里取货，再送到客人那里。驶入金圈后减速至 15 km/h 以下。')+
 line('bolt','自由骑行','W 加速，S 刹车或倒车，A / D 转向，也可以用方向键。手机按住左右转向和油门，向下箭头刹车。')+
 line('time','爱护货物','撞到行人或发生车祸请停车等交警。撞人后跑出 12 米警戒圈会被追捕，加罚 50 金币。')+line('cat','街坊互助','E 帮忙，Q 略过。M 收放手机，可看消息、订单与收入。热心顾客会给助人的骑手宽限时间。')+
 line('cup','切换视角','V 键或右上角视角按钮切换跟车、第一人称和俯视。Esc 暂停。连续送达可刷新最佳战绩。')+
 button('go','开始接单','big'),'home')
}
function avatar(i){
 let skin=['#ffce9d','#ffdfb9','#f2ad74','#ffcfaa'][i%4],hair=['#ded4c5','#772e25','#262031','#482d2e','#293349','#501f20','#935539','#393042'][i]
 return '<svg viewBox="0 0 80 80"><rect width="80" height="80" rx="24" fill="'+['#ffca47','#ffbcd3','#6bdcd3','#96d5ff'][i%4]+'"/><path d="M15 80Q18 54 40 54T65 80" fill="'+hair+'"/><circle cx="40" cy="34" r="27" fill="'+hair+'"/><rect x="16" y="19" width="48" height="46" rx="22" fill="'+skin+'"/><path d="M15 37Q11 5 42 8Q67 7 65 35L46 21L44 28L36 23Z" fill="'+hair+'"/><path d="M29 37v4M51 37v4M34 51Q40 57 46 51" fill="none" stroke="#222034" stroke-linecap="round" stroke-width="4"/>'+(i%2?'':'<g stroke="#292538" stroke-width="2" fill="none"><circle cx="29" cy="39" r="9"/><circle cx="51" cy="39" r="9"/><path d="M38 38H42"/></g>')+'</svg>'
}
let mobilePage='',requestLeft=0,sceneTime=0,sceneId=0,receipt='',inbox=[],lastRide=null
const phoneEl=$('#handset'),call=$('#call'),promptEl=$('#prompt')
call.innerHTML=tag('phone')
function setCall(visible){
 call.hidden=!visible;call.classList.toggle('active',!phoneEl.hidden)
}
function closeApps(){
 mobilePage='';phoneEl.hidden=true;phoneEl.innerHTML=''
 if(requestLeft&&state==='ride')promptEl.hidden=false
 setCall(['phone','ride','result'].includes(state))
}
function message(name,body){
 inbox.unshift([name,body]);inbox.length=Math.min(inbox.length,12)
 if(mobilePage==='inbox')apps('inbox')
}
const shortcut=(a,label,k='',cls='')=>button(a,(k?'<kbd>'+k+'</kbd>':'')+label,'touch '+cls)
const directory=[['order','bag','接单'],['inbox','chat','消息'],['wallet','wallet','钱包'],['garage','tools','装备']]
function apps(tab){
 mobilePage=tab
 const ready=state==='phone',ongoing=state==='ride',end=state==='result'
 const clock=new Date().toTimeString().slice(0,5)
 const status='<div class="signals"><b>'+clock+'</b><span>▂▄▆　5G　▰</span></div>'
 const header='<div class="apphead">'+button('app-start','‹','tiny')+'<b>'+({order:'飞毛腿配送',wallet:'我的钱包',inbox:'消息',garage:'装备工坊',summary:'配送回执'})[tab]+'</b>'+button('mobile','×','tiny')+'</div>'
 let body=''
 if(tab==='start'){
  body='<div class="splashTime">'+clock+'</div><div class="district">好彩市　☀　晴</div><div class="appgrid">'+directory.map(([a,k,n])=>button('app-'+a,tag(k)+'<span>'+n+'</span>','appicon')).join('')+'</div><div class="dockNote">'+(ongoing?'配送中 · '+target.name:end?'订单已结束 · 查看回执':'有 1 条新订单')+'</div>'
 }else if(tab==='order'){
  if(end)return apps('summary')
  body='<div class="contact">'+avatar(index)+'<div><small>'+(ready?'附近来单':'正在配送')+' · '+job[1]+'</small><strong>'+job[0]+'</strong></div></div>'+
   '<div class="talk">'+(strict()?demands[[2,4,7].indexOf(index)]:job[2])+'</div>'+
   '<div class="attitude">'+(strict()?'挑剔客人 · 不接受迟到':'暖心客人 · 助人可宽限 15 秒')+'</div>'+
   '<div class="stops"><div><em>取</em>'+places[2*index].name+'</div><div><em>送</em>'+places[2*index+1].name+'</div></div>'+
   '<div class="payment"><b>'+job[4]+' 秒</b><b>'+tag('coin')+job[5]+' 起</b></div><p>'+job[3]+'</p>'+
   (ready?row(shortcut('skip','换一单','Q'),shortcut('accept','接单','E','primary')):shortcut('mobile','继续骑行','M','primary wide'))
 }else if(tab==='wallet'){
  body='<div class="account">可用金币<strong>'+tag('coin')+profile.cash+'</strong>累计送达 '+profile.orders+' 单</div>'+(profile.lastFine?'<div class="sms">上次罚单　−'+profile.lastFine+' 金币<p>待扣金额　'+profile.debt+' 金币</p></div>':'')+(receipt||'<p>送达第一单，即可查看收入明细。</p>')+shortcut('app-garage','升级装备','','primary wide')
 }else if(tab==='garage'){
  body='<div class="payment">余额 <b>'+tag('coin')+profile.cash+'</b></div>'+boosts.map(([i,n,d],k)=>{
   const l=profile.up[k],v=cost[l]
   return '<div class="part"><div><b>'+n+'　Lv.'+l+'</b><p>'+d+'</p></div><button data-a="buy'+k+'" '+(ongoing||!v||profile.cash<v?'disabled':'')+'>'+(v?tag('coin')+v:'满级')+'</button></div>'
  }).join('')+(ongoing?'<p>送达后即可安装新装备。</p>':'')
 }else if(tab==='inbox'){
  body=inbox.map(([name,msg])=>'<div class="sms"><b>'+name+'</b><p>'+msg+'</p></div>').join('')||'<p>暂无消息</p>'
 }else if(tab==='summary'){
  body=resultBody
 }
 const returnBtn=end?shortcut('app-summary','回执'):ready?shortcut('app-order','订单'):shortcut('mobile','收起','M')
 phoneEl.className='device '+tab
 phoneEl.innerHTML=status+(tab==='start'?'':header)+'<div class="contents">'+body+'</div><div class="dock">'+(ongoing?shortcut('app-order','订单'):shortcut('home','下线'))+button('app-start',tag('house'),'tiny')+returnBtn+'</div><span class="grip"></span>'
 phoneEl.hidden=false;setCall(false)
}
function baseRider(){
 return {x:1,z:13,a:0,roll:0,v:0,turn:0,bump:0,gear:profile.up}
}
function phone(){
 index=profile.next%offers.length;job=offers[index]
 state='phone';keys={};$('#veil').hidden=$('#hud').hidden=true;$('#game').classList.add('playing')
 act('pause').hidden=act('view').hidden=act('full').hidden=true
 lastRide=p||baseRider();lastRide.gear=profile.up;lastRide.bump=lastRide.turn=lastRide.v=0
 message(job[0],strict()?demands[[2,4,7].indexOf(index)]:job[2])
 apps('order')
 melody([740,988,740,988],.11)
 if(!loading)loading=makeCity().then(fn=>render=fn).catch(e=>{console.error(e);loading=null;return null})
 if(render)$('#home').hidden=true
 else loading.then(fn=>{if(fn&&state==='phone')$('#home').hidden=true})
}
function togglePhone(){
 if(!['phone','ride','result'].includes(state)||p?.police?.writing)return
 if(requestLeft)promptEl.hidden=phoneEl.hidden
 if(phoneEl.hidden)apps('start')
 else closeApps()
}
function streetPrompt(){
 incident=helpers[profile.kind%helpers.length]
 requestLeft=Math.min(7,time-5)
 closeApps()
 promptEl.innerHTML='<div class="eyebrow">街坊求助　 /　 −5 秒</div><strong>'+incident[0]+'</strong><p>'+incident[1]+'</p><div class="terms">'+(strict()?'客人不给宽限':'客人多等 15 秒')+' · 送达后 +18 金币</div>'+row(shortcut('pass','略过','Q'),shortcut('assist',incident[2],'E','primary'))+'<div class="fuse"></div>'
 promptEl.hidden=false
 melody([784,659,784])
}
function dismissHelp(){
 requestLeft=0;promptEl.hidden=true;promptEl.innerHTML=''
}
function settleEvent(yes){
 if(!requestLeft||state!=='ride')return
 dismissHelp()
 if(!yes)return
 closeApps();keys={};p.v=p.turn=p.bump=0
 state='kind';sceneTime=0;sceneId=helpers.indexOf(incident)
 $('#hud').hidden=$('#bar').hidden=call.hidden=true
 $('#sceneTitle').hidden=false;$('#sceneTitle').innerHTML='<span>街坊互助</span><strong>'+incident[2]+'</strong>'
 render(p,target,[],0,sim,{type:'good',id:sceneId,t:0})
 lastTS=performance.now()
}
function finishKind(){
 helped=true;profile.kind++;save();time=Math.max(0,time-5)
 if(!strict()){extra=15;time+=extra}
 const response=strict()?'我还在掐表呢，可别晚了！':'好事要紧，我多等 15 秒！'
 message('热心街坊',incident[3]);message(job[0],response)
 $('#sceneTitle').hidden=true;$('#hud').hidden=$('#bar').hidden=false
 resume();toast(job[0]+'　'+response,3)
 melody([784,988,1175])
}
function playKind(dt){
 sceneTime=Math.min(5,sceneTime+dt)
 render(p,target,[],0,sim,{type:'good',id:sceneId,t:sceneTime})
 if(sceneTime>=5)finishKind()
}


function pause(){
 if(state!=='ride')return
 panel('paused','<h1>停靠一下</h1><div>'+job[0]+' · '+job[1]+'</div><p>'+job[3]+'</p>'+
 line('bag',phase?'送至 '+target.name:'前往 '+target.name,'驶入金圈，减速到 15 km/h 以下即可'+(phase?'送达':'取货')+'。')+
 button('resume','继续骑行','big')+row(button('home','结束本轮'),button('view',viewNames[profile.view])),'resume')
}
function toast(msg,d=2){$('#pop').textContent=msg;notice=d}
function resume(){
 $('#veil').hidden=true;state='ride';closeApps();promptEl.hidden=!requestLeft;lastTS=performance.now();keys={}
}
async function accept(){
 state='loading';closeApps();dismissHelp();$('#sceneTitle').hidden=false;$('#sceneTitle').textContent='街区加载中…'
 if(!await (loading|| (loading=makeCity().catch(()=>null)))){$('#sceneTitle').hidden=true;panel('error','<h1>街区加载失败</h1><p>请用支持 WebGL 2 的浏览器打开，或开启硬件加速后重试。</p>'+button('home','返回','big'));return}
 $('#sceneTitle').hidden=true
 if(!p)p=baseRider()
 helped=pranked=false;incident=null;traveled=extra=afterPickup=tip=tipLive=liveBonus=0;helpAt=12+Math.random()*10;delayAt=17+Math.random()*29
 p.police=null;p.lastAccident=null;p.awaitFail='';p.grace=0;p.paid=0;p.gear=profile.up;p.bump=0;p.fx=null;p.contact=null;p.v=p.turn=phase=hit=warning=elapsed=0;quality=100;time=job[4];target=places[2*index]
 liveText='直播中 · 等待打赏'
 $('#home').hidden=true;$('#hud').hidden=false;$('#game').classList.add('playing')
 act('pause').hidden=act('view').hidden=false;act('full').hidden=true
 resume();toast('先去'+target.name+'，金圈内减速取货！',3)
 hud();render(p,target,route(p,target),profile.view,sim);lastTS=performance.now()
 if(document.hidden)pause()
}
let resultBody=''
function finish(ok,why){
 if(p?.police){if(!ok)p.awaitFail=why;return}
 let withheld=0

 let earned=0
 if(ok){
  streak++;profile.orders++;profile.best=Math.max(profile.best,streak)
  fee=Math.round(job[5]*(1+profile.up[2]*.2));early=Math.floor(time*.4)
  tip=strict()?(time>18&&quality>=95?30:0):Math.round(quality*.14+time*.16+(helped?10:0))
  if(liveBonus<2)cheers()
  earned=fee+early+tip+tipLive+(helped?18:0)
  withheld=Math.min(profile.debt,earned);profile.debt-=withheld;earned-=withheld
  profile.cash+=earned;runCash+=earned;profile.next=(index+1)%offers.length
  melody([523,659,784,1047,1318],.12)
 }else{melody([440,392,330],.13)}
 save()
 resultBody='<h1>'+(ok?(helped&&time<15?'暖心送达！':'准时送达！'):'这单没赶上')+'</h1><div class="bubble">'+(ok?job[0]+'：“'+(strict()&&!tip?'我拿秒表掐过了，勉强算准时吧！':helped&&!strict()?'助人为乐，迟点也没关系，给你加个大红包！':job[8])+'”':why+'　橘猫拍拍你，咱们再来！')+'</div>'+
 (ok?'<div class="score">金币 <b>+'+earned+'</b></div><div class="bill"><div>配送费 <b>+'+fee+'</b></div><div>准时奖 <b>+'+early+'</b></div><div>顾客打赏 <b>+'+tip+'</b></div><div>直播打赏 <b>+'+tipLive+'</b></div>'+(withheld?'<div>补缴罚单 <b>−'+withheld+'</b></div>':'')+(helped?'<div>街坊感谢金 <b>+18</b></div><div>顾客宽限 <b>'+extra+' 秒</b></div>':'')+'</div>':'')+
 (p.paid?'<p>本单罚款 '+p.paid+' 金币　待扣 '+profile.debt+' 金币</p>':'')+'<p>用时 '+Math.ceil(job[4]+extra-time)+' 秒（含罚时）　'+job[7]+' '+Math.floor(quality)+'%</p><p>本轮连送 '+streak+' 单　共赚 '+runCash+' 金币</p>'+
 button(ok?'next':'retry',ok?'查看下一单':'再试一次','big')+row(button('home','回到首页'),button('shop','装备升级'))
 keys={};if(volume)volume.gain.value=0
 lastRide={...p,v:0,bump:0,turn:0,contact:null}
 if(ok)receipt='<b>最近一单 · '+job[1]+'</b>'+resultBody.slice(resultBody.indexOf('<div class="score">'),resultBody.indexOf('<p>用时'))
 message(job[0],ok?job[8]:why)
 dismissHelp();state='result';$('#hud').hidden=act('view').hidden=act('pause').hidden=true
 apps('summary')
 if(!ok){streak=runCash=0;p=null}
}
function action(a){
 soundOn()
 if(a==='sound'){profile.sound=!profile.sound;save();if(!profile.sound&&volume)volume.gain.value=0;melody([660]);return}
 if(a==='full'){(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{});return}
 melody([560],.048)
 if(a==='mobile')return togglePhone()
 if(a.startsWith('app-'))return apps(a.slice(4))
 if(a==='pass'||a==='assist')settleEvent(a==='assist')
 if(a==='go'||a==='next')phone()
 if(a==='skip'){profile.next=(index+1)%offers.length;save();phone()}
 if(a==='accept'||a==='retry')accept()
 if(a==='pause')pause()
 if(a==='resume')resume()
 if(a==='home')home()
 if(a==='shop'){if(state==='result')apps('garage');else shop()}
 if(a==='help')help()
 if(a==='back')home()
 if(a.startsWith('buy')){
  let i=+a.at(-1),v=cost[profile.up[i]]
  if(v<=profile.cash&&state!=='ride'){profile.cash-=v;profile.up[i]++;save();if(state==='shop')shop();else apps('garage');melody([660,880,1320])}
 }
 if(a==='view'){
  profile.view=(profile.view+1)%3;save()
  if(state==='paused'){state='ride';pause();render(p,target,route(p,target),profile.view,sim)}
  else toast(viewNames[profile.view],1.2)
 }
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.closest('#pad'))return;b.blur();action(b.dataset.a)})
const bindings={KeyW:'throttle',KeyS:'brake',KeyA:'left',KeyD:'right',ArrowUp:'throttle',ArrowDown:'brake',ArrowLeft:'left',ArrowRight:'right',Space:'stop'}
window.addEventListener('keydown',e=>{
 if(!e.repeat){
  if(e.code==='KeyM')return action('mobile')
  if(e.code==='Escape'&&!phoneEl.hidden){closeApps();return}
  if(e.code==='KeyE'||e.code==='KeyQ'){
   let yes=e.code==='KeyE'
   if(state==='ride'&&requestLeft&&phoneEl.hidden)return action(yes?'assist':'pass')
   if(state==='phone')return action(yes?'accept':'skip')
   if(state==='result'&&yes)return action(resultBody.includes('data-a="next"')?'next':'retry')
  }
 }
 if(e.code==='Escape'&&!e.repeat){if(state==='ride')pause();else if(state==='paused')resume();else if(state==='help'||state==='phone')home();else if(state==='shop')action('back')}
 if(state!=='ride')return
 if(e.code==='KeyV'&&!e.repeat)action('view')
 if(bindings[e.code]){e.preventDefault();keys[bindings[e.code]]=true}
})
window.addEventListener('keyup',e=>keys[bindings[e.code]]=false)
document.querySelectorAll('#pad button').forEach(b=>{
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[b.dataset.a]=true}
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>keys[b.dataset.a]=false
})
window.addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
function hurt(d,msg){
 quality=Math.max(0,quality-d*(1-.18*profile.up[1]))
 if(msg&&warning<=0){warning=1.6;toast(msg,1.4)}
}
const impacts={
 walker:['哎哟！','小哥，我没叫顺风车！','过马路啦，小哥慢点！','我走的是斑马线呀！'],
 car:['咣！','司机：别给我加个尾箱啊！','司机：咱俩没点拼车呀！'],
 tree:['咚！','树：我在这儿站了二十年了。'],
 lamp:['当！','路灯：我负责照路，不负责让路！'],
 post:['铛！','路桩：站岗中，拒绝挪窝！'],
 stall:['哐！','摊主：煎饼要摊，摊子别掀！'],
 flowers:['噗！','花坛：请勿打包整片春天！'],
 wall:['咚！','这面墙没学会让路！']
}
function reportCollision(o){
 const kind=o.kind
 if(p.grace>0&&o===p.lastAccident)return
 if(p.police){
  if(kind==='walker'&&p.police.kind==='car'){
   p.lastAccident=o;p.police.kind='walker';p.police.site={x:p.x,z:p.z}
   profile.pending=amount(p.police);save()
  }
  return
 }
 dismissHelp();closeApps()
 p.police=dispatch(p,kind);p.lastAccident=o
 profile.pending=amount(p.police);save()
 message('好彩交警',reason(p.police)+'，请停车等候。'+(kind==='walker'?'离开现场 12 米将启动追捕。':'警车正在赶来。'))
}
function fine(c){
 const n=amount(c);debit(n);p.paid+=n
 message('好彩交警',reason(c)+'，已开罚单 '+n+' 金币。'+(profile.debt?'尚欠 '+profile.debt+' 金币，从后续收入补扣。':'罚款已缴清。'))
 toast('罚单 −'+n+' 金币　'+(profile.debt?'待扣 '+profile.debt+' 金币':'可以继续送单啦！'),3.2)
 save();p.police=null;p.grace=1.7;keys={}
 $('#hud').classList.remove('writing','alert')
 $('#police').hidden=$('#rear').hidden=true
 melody([436,328],.16)
}
function updatePolice(dt){
 const c=p.police
 const event=advance(c,p,dt,wall)
 if(event==='issued'){
  fine(c)
  if(p.awaitFail)finish(false,p.awaitFail)
  return
 }
 if(event==='pursuit'){
  profile.pending=amount(c);save();closeApps()
  message('好彩交警','你已离开事故现场。请立即停车，逃离加罚 50 金币。')
  toast('交警：小哥，追的就是你！',2)
 }
 if(event==='arrived'){
  keys={};closeApps();notice=0
  melody([523,392,330]);return
 }
 if(!c.writing){
  c.tone-=dt
  if(c.tone<=0){
   const interval=c.chasing?.19:.29
   melody([554,784],interval);c.tone=interval*2.65
  }
 }
}
function policeHUD(){
 const c=p.police,board=$('#police')
 $('#hud').classList.toggle('alert',!!c);$('#hud').classList.toggle('writing',!!c?.writing)
 board.hidden=!c;$('#rear').hidden=!c?.chasing||!!c?.writing||profile.view===2
 if(!c)return
 board.classList.toggle('hot',c.chasing)
 const title=c.writing?'交警正在开单':c.chasing?'★★　交警追捕中':'●　警车已出发'
 let detail=c.chasing?'请立即停车　逃离加罚 50 金币':c.kind==='walker'?'停车等候　离开 12 米会被追捕':'发生车祸，请靠边停车'
 if(c.writing)detail=reason(c)+'　罚款 '+amount(c)+' 金币'
 board.innerHTML='<b>'+title+'</b>'+detail+'<small>'+(c.writing?'处理完毕后自动返回':('警车距离 '+Math.round(dist(c,p))+' m　'+(c.kind==='walker'&&!c.chasing?'离现场 '+Math.round(dist(c.site,p))+' m':'预计罚款 '+amount(c))))+'</small>'
}
function crash(o={kind:'wall'},force=Math.abs(p.v)){
 const incoming=p.v,kind=o.kind
 if(kind==='car')o.wait=Math.max(o.wait,.48)
 if(kind==='walker'&&force>=1.7){o.wait=.55;o.startle=.55}
 if((kind==='walker'||kind==='car')&&force>.08&&p.contact!==o)reportCollision(o)
 if(force<.08)return
 p.v=0
 if(hit>0||force<1.7||p.contact===o)return
 p.contact=o
 const heavy=force>=6
 p.v=-Math.sign(incoming)*Math.min(3.7,force*.24)
 hit=1.45;p.bump=.48
 if(kind==='car')o.bump=.48
 const label=impacts[kind],penalty=Math.max(.5,(kind==='walker'?3:2)-profile.up[5]*.5)
 time=Math.max(0,time-penalty)
 if(phase)hurt([15,29,0,10,0,9,20,23][index]*(heavy?1:.42))
 melody(kind==='walker'?[660,440,523]:kind==='car'?[165,119,76]:[262,196,98],.08)
 p.fx={kind,label:label[0]}
 toast(pick(label.slice(1))+' −'+penalty+' 秒',1.9)
}
function step(dt){
 sim+=dt;elapsed+=dt;hit-=dt;warning-=dt;notice-=dt;p.grace-=dt
 if(p.police?.writing){updatePolice(dt);return}
 time=Math.max(0,time-dt)
 if(!time&&!p.police)return finish(false,'超时啦！')
 if(!time&&p.police){p.awaitFail='超时啦！';p.v=0;keys={}}
 p.bump=Math.max(0,p.bump-dt)
 traffic(dt,p)
 const accel=keys.throttle,brake=keys.brake,turn=(keys.right?1:0)-(keys.left?1:0)
 if(p.contact&&(!keys.throttle&&!keys.brake||dist(p,p.contact)>4))p.contact=null
 const max=20*(1+.1*profile.up[0]),was=p.v
 // Strong launch, short coasting distance and speed-sensitive cornering.
 const coast=Math.max(6,Math.abs(was)*1.23)
 const stopRate=Math.max(32,Math.abs(was)*1.85)
 p.turn+=(turn-p.turn)*(1-Math.exp(-dt*13))
 if(p.bump>.31)p.v*=Math.exp(-5*dt)
 else if(keys.stop||(!brake&&!accel))p.v=Math.sign(p.v)*Math.max(0,Math.abs(p.v)-dt*(keys.stop?stopRate:coast))
 else if(brake)p.v=Math.max(-5.5,p.v-(p.v>0?Math.max(25,p.v*1.55):5.5)*dt)
 else {
  const limit=turn?Math.min(max,12):max
  p.v=p.v>limit?Math.max(limit,p.v-dt*coast):Math.min(limit,p.v+dt*max*.93)
 }
 let speed=Math.abs(p.v)
 p.a+=turn*dt*(p.v<-.1?-1:1)*(1.89+clamp((speed-8)*.043,0,.44))
 if(!turn){
  const correction=Math.round(p.a/(Math.PI/2))*Math.PI/2-p.a
  if(Math.abs(correction)<.235)p.a+=correction*(1-Math.exp(-10*dt))
 }
 p.roll+=p.v*dt/.33
 let x=p.x+Math.sin(p.a)*p.v*dt,z=p.z-Math.cos(p.a)*p.v*dt
 const oldX=p.x,oldZ=p.z
 if(!wall(x,z,.63)){p.x=x;p.z=z}
 else crash({kind:'wall',x,z})
 const buyer={kind:'walker',r:.44,x:target.axis?target.x:target.s+target.side*7.24,z:target.axis?target.s+target.side*7.24:target.z}
 const contact=resolveBike(p,[cars,pedestrians,fixtures,[buyer]],wall)
 if(contact)crash(contact.o,contact.force)
 traveled+=Math.min(speed*dt,Math.hypot(p.x-oldX,p.z-oldZ))
 if(p.police){updatePolice(dt);if(state!=='ride'||p.police?.writing)return}
 if(!p.police&&!incident&&traveled>=helpAt&&time>9&&hit<.35&&phoneEl.hidden)streetPrompt()
 if(requestLeft){
  requestLeft=Math.max(0,requestLeft-dt)
  if(!requestLeft||time<=5)dismissHelp()
  else $('.fuse').style.transform='scaleX('+requestLeft/7+')'
 }
 if(!p.police&&phase&&!pranked&&traveled-afterPickup>=delayAt&&time>5&&hit<.35)comicDelay()
 if(phase&&liveBonus===1&&traveled-afterPickup>=30)cheers()
 if(phase){
  if(index===0||index===6||index===7){
   if(turn&&speed>9.5&&p.bump<=0)hurt(dt*(Math.min(speed,17)-9.5)*(index===7?3:5),'转弯太急，先松油门！')
   if((brake||keys.stop)&&was>12&&p.bump<=0)hurt(dt*25,'慢慢刹，别让货物起飞！')
  }
  if(index===3&&speed>10)hurt(dt*5,'花瓣飞啦，减速到 36 以下！')
  if(index===2||index===4)quality=Math.max(0,quality-dt*100/(index===2?35:30))
  if(index===5)hurt(dt)
  if((index===2||index===4)?quality<.00001:quality<job[6])return finish(false,job[7]+'不足，'+job[1]+'需要重新准备。')
 }
 if(time<=0)return finish(false,'超时啦！')
 if(p.police)return
 if(notice<=0&&speed>10&&dist(p,target)<Math.min(24,5+speed)&&dist(p,target)>range())toast('快到了，松油门滑进金圈！',.8)
 if(p.bump<=0&&dist(p,target)<range()){
  if(Math.abs(p.v)<=15/3.6){
   if(phase)return finish(true)
   afterPickup=traveled;cheers();phase=1;target=places[index*2+1];p.v=0;melody([659,988,1175]);toast('已取货！'+job[3],3.5)
  }else if(notice<.6)toast('刹车！降至 15 km/h 以下',1.2)
 }
}
const map=$('#map').getContext('2d')
function drawMap(path){
 map.fillStyle='#9ddfc6';map.fillRect(0,0,420,420)
 map.save();map.translate(210,210);map.scale(2,2)
 map.fillStyle='#fff8d7'
 for(let x of grid){map.fillRect(x-6,-99,12,198);map.fillRect(-99,x-6,198,12)}
 map.fillStyle='#748e9e'
 for(let x=-69;x<=69;x+=46)for(let z=-69;z<=69;z+=46)map.fillRect(x-13,z-13,26,26)
 map.lineWidth=4.4;map.strokeStyle='#009ebd';map.beginPath();path.forEach(o=>map.lineTo(o.x,o.z));map.stroke()
 function point(o,c,r){map.beginPath();map.arc(o.x,o.z,r,0,Math.PI*2);map.fillStyle=c;map.fill();map.strokeStyle='#16233e';map.lineWidth=1.6;map.stroke()}
 if(!phase)point(places[index*2+1],'#ff9369',4)
 if(profile.up[3]){
  for(let c of cars)point(c,'#ffffff',1.8)
  for(const a of pedestrians)if(a.span>3&&dist(p,a)<40)point(a,'#fd6b96',1.4)
 }
 point(target,'#ffcb10',6+Math.sin(sim*5))
 if(p.police){
  let c=p.police
  if(!c.chasing&&c.kind==='walker'){
   map.beginPath();map.arc(c.site.x,c.site.z,perimeter,0,Math.PI*2)
   map.lineWidth=1.7;map.strokeStyle='#ff8b19';map.stroke()
  }
  point(c,Math.sin(sim*11)>0?'#ff394b':'#0864ff',5.5)
  map.fillStyle='white';map.fillRect(c.x-3,c.z-.72,6,1.44)
 }
 map.translate(p.x,p.z);map.rotate(p.a);map.beginPath();map.moveTo(0,-9);map.lineTo(6,6);map.lineTo(0,4);map.lineTo(-6,6);map.closePath()
 map.fillStyle='#ff4d26';map.strokeStyle='#192642';map.lineWidth=1.8;map.fill();map.stroke();map.restore()
}
function hud(){
 policeHUD()
 const path=route(p,target),speed=Math.round(Math.abs(p.v)*3.6)
 const mark=$('#bonk'),progress=(1.45-hit)/.76
 mark.hidden=!p.fx||progress>=1
 if(!mark.hidden){
  mark.textContent=p.fx.label
  mark.style.transform='translateY('+(-progress*24)+'%) scale('+(1+.21*Math.sin(progress*7))+') rotate(-11deg)'
  mark.style.opacity=clamp((1-progress)*4,0,1)
 }
 drawMap(path)
 $('#live').hidden=!profile.up[4];$('#live').textContent='● '+liveText
 const seconds=Math.ceil(time)
 $('#timer').textContent=[Math.floor(seconds/60),seconds%60].map(n=>('0'+n).slice(-2)).join(':')
 $('#clock').classList.toggle('red',seconds<16)
 $('#stage').textContent=(phase?'送 · ':'取 · ')+target.name
 $('#meters').textContent=Math.round(dist(p,target)<11?dist(p,target):path.slice(1).reduce((v,b,i)=>v+dist(path[i],b),0))+'m'
 $('.ticketBody').innerHTML='<strong>'+job[1]+'</strong><span>'+(phase?job[7]+' '+Math.floor(quality)+'%':'待取货')+'</span>'
 $('#track div').style.width=quality+'%';$('#track div').style.background=quality<job[6]+10?'#f64521':'#20bc92'
 $('#speed').innerHTML='<b>'+speed+'</b> km/h'
 $('#hint').style.opacity=elapsed<8?'1':'0'
 if(notice<=0)$('#pop').textContent=''
 let next=dist(p,target)<10?target:path.slice(1).find(q=>dist(q,p)>7)||target
 let angle=Math.atan2(next.x-p.x,p.z-next.z)-(profile.view===2?0:p.a)
 $('#nav').innerHTML='<span style="transform:rotate('+angle+'rad)">➤</span>'+(dist(p,target)<10?'减速靠近金圈':phase?(index===2||index===4?'剩余 '+Math.ceil(quality*(index===2?.35:.3))+' 秒':job[7]+' ≥ '+job[6]+'%'):'跟随青色路线')
 act('view').textContent=['跟车','车头','俯视'][profile.view]
 if(volume){volume.gain.value=profile.sound?Math.abs(p.v)*.002:0;engine.frequency.value=59+Math.abs(p.v)*6}
 return path
}
function frame(ts){
 if(state==='kind'){
  const dt=clamp((ts-lastTS)/1000,0,.12);lastTS=ts
  if(!document.hidden)playKind(dt)
 }else if((state==='phone'||state==='result')&&render&&lastRide){
  const dt=clamp((ts-lastTS)/1000,0,.06);lastTS=ts;sim+=dt;traffic(dt,lastRide)
  render(lastRide,places[index*2],[],0,sim,{type:'idle'})
 }else if(state==='ride'){
  let delta=Math.max(0,(ts-lastTS)/1000);lastTS=ts
  if(delta>3){pause();requestAnimationFrame(frame);return}
  while(delta>.00001&&state==='ride'){let dt=Math.min(delta,.0125);step(dt);delta-=dt}
  if(state==='ride')render(p,target,hud(),profile.view,sim)
 }
 requestAnimationFrame(frame)
}
document.getElementById('boot')?.remove()
home();requestAnimationFrame(frame)
