import {powered,outcomeNames} from './teams.js'
import {moves,serving,attacking,blocking,diving,digging} from './motions.js'
import {createPicker,titleEffect} from './picker.js'
import {heroes,cast} from './roster.js'
import {capture,rollClip,trySkill,tryReaction,reelRate} from './clips.js'
import profiles from '../art/roster.json' with {type:'json'}
import {createStudio} from './studio.js'
import {createWorld} from './world.js'
import {Match,playback,clamp} from './match.js'
import {sound} from './audio.js'
import {icon,setupIcons} from './icons.js'

const $=s=>document.querySelector(s)
const button=name=>$('[data-do="'+name+'"]')
const set=(s,t)=>{const el=$(s);if(el.textContent!==String(t))el.textContent=t}
const show=(s,on)=>$(s).hidden=!on
const places=['椰风湾','落日海岬','蓝顶小岛']
const descriptions=['晴日 · 椰林与白帆','黄昏 · 红岩与灯塔','晨光 · 爱琴海岸']
const kitNames=[['柠檬汽水','薄荷浪花','莓果日落','深海假日'],['炽橙','向日葵','赤焰','绯夜'],['青柠','青碧','晴空','松林'],['紫藤','星河','莓紫','月光'],['霓虹','闪电','劲橙','夜跑'],['海冰','蓝湾','晶蓝','极光'],['花间','春露','樱桃','晚霞'],['赤沙','金砂','灿星','星夜']]
const prefs={hero:0,cinematic:true,theme:0,style:0,easy:true,assist:true,audio:true,music:50,surf:50,autoReplay:true,bullet:true,win:5,passStyle:'auto',setStyle:'auto',netStyle:'auto'}
try{Object.assign(prefs,JSON.parse(localStorage.getItem('summer-volley-1')))}catch{}
if(!heroes[prefs.hero])prefs.hero=0
const saved=cast(prefs.hero,prefs.mate,prefs.rivals)
prefs.mate=saved[1];prefs.rivals=saved.slice(2)
prefs.wardrobe=heroes.map((h,i)=>i===prefs.hero?prefs.style:prefs.wardrobe?.[i]??h.kit)
function save(){try{localStorage.setItem('summer-volley-1',JSON.stringify(prefs))}catch{}}
let picker,studio,world,mode='home',modal='',back='',reel=null,clip=null,match=new Match(prefs),after='',returnMode='home',keys={},dir=0
let last=0,toastTimer,autoplay=false,testStop=false,pointEnd=false,lag=0,aimAt=0,aimDepth=0
let manualPointer=null
const audio=sound(prefs)
setupIcons()
function toast(text,duration=1.4){
 set('#toast',text);show('#toast',true);clearTimeout(toastTimer);toastTimer=setTimeout(()=>show('#toast',false),duration*1000)
}
function message(text){
 const q=$('#notice')
 q.classList.toggle('power',text.includes('潮汐'));q.textContent=text;q.style.animation='none';void q.offsetWidth;q.style.animation='burst 1.02s both'
}
function flash(power=.48){
 $('#flash').animate([{opacity:power},{opacity:0}],{duration:310,easing:'ease-out'})
}
function sync(){
 save();audio.sync()
 button('audio').innerHTML=icon(prefs.audio?'volume':'mute')
 set('#location span',places[prefs.theme])
}
function select(theme){
 prefs.theme=(theme+3)%3;world.theme(prefs.theme);flash(.34);sync()
}
function screen(next){
 mode=next;modal='';back='';dir=0;manualPointer=null;keys={};lag=0
 $('#vignette').classList.remove('bullet')
 show('#overlay',false);show('#toast',false);show('#tools',mode!=='replay')
 show('#roster',mode==='roster')
 if(mode==='home'||mode==='game'||mode==='studio')world.kit(prefs.style,prefs.hero)
 show('#studio',mode==='studio');show('#field',mode==='game');show('#home',mode==='home');show('#cinema',mode==='replay')
 button('pause').hidden=mode!=='game';button('watch').hidden=!clip
 button('settings').hidden=mode!=='home'
 $('#notice').style.animation='none'
 world.clear()
 flash()
}
function newMatch(){
 match=new Match(prefs,notify);pointEnd=false;screen('game')
}
function nextPoint(){
 if(Math.max(...match.score)>=prefs.win){panel('result');return}
 pointEnd=false;match.next();screen('game')
}
function finish(){
 pointEnd=false
 clip=capture(match,prefs.theme,prefs.style)
 if(!clip){nextPoint();return}
 button('watch').hidden=false
 if(prefs.autoReplay&&(match.won===1||Math.max(...match.score)>=prefs.win))watch(true)
 else nextPoint()
}
function watch(auto=false,source=clip){
 if(!source)return
 after=auto?'next':modal
 returnMode=mode
 reel=rollClip(source)
 world.kit(reel.style,reel.hero,reel.ids,reel.wardrobe);world.theme(reel.theme)
 set('#reeltitle',source.reaction?source.reaction.score.name:source.highlight.duel?'必杀对决':source.highlight.combo?source.highlight.combo.name:source.trial?heroes[source.hero].name+' · 试招':'精彩回放')
 button('skip').innerHTML=(source.trial?'返回选人':'结束回放')+icon('fast')
 screen('replay');button('freeze').innerHTML=icon('pause');$('#scrub').value=0
}
function skip(){
 world.theme(prefs.theme);world.kit(prefs.style,prefs.hero)
 if(reel.trial){screen('roster');picker.render();return}
 screen(returnMode)
 if(after==='next')nextPoint()
 else if(after)panel(after)
}
function notify(kind,d){
 if(kind==='gesture'){if(d.side===1&&d.sound)audio.impact(d.sound);return}
 if(kind==='hit'){
  audio.impact(d.action);world.effect(d)
  if(d.duel)audio.impact('clash')
  if(powered(d.action)&&prefs.cinematic)flash(d.duel?.43:d.action==='tandem'?.35:.25)
  else if(prefs.cinematic&&d.perfect&&(attacking(d.action)||blocking(d.action)))flash(.17)
  if(powered(d.action)){
   if(!prefs.cinematic)message(d.duel?outcomeNames[d.duel.outcome]:d.combo?.name??match.lineup[d.i].name+' · '+moves[d.action].label)
   else $('#notice').style.animation='none'
  }else if(d.i===0&&!serving(d.action)){
   message(d.action==='softblock'?'软拦救起！':blocking(d.action)?'拦网得分！':diving(d.action)?'极限救球！':(d.perfect?'完美':'')+(attacking(d.action)?moves[d.action].label:digging(d.action)?'接球':'二传')+'！')
  }
  aimAt=0;aimDepth=0
 }
 if(kind==='miss')message(d)
 if(kind==='net')world.net()
 if(kind==='point'){
  show('#toast',false)
  world.effect(match.events.at(-1));audio.impact('sand')
  message((d.out?'出界 · ':'')+(d.won>0?'我方得分！':'对手得分'))
 }
 if(kind==='end')pointEnd=true
}
const actionButton=(doWhat,label,symbol='',primary=false)=>'<button class="btn '+(primary?'primary':'')+'" data-do="'+doWhat+'">'+(symbol?icon(symbol):'')+label+'</button>'
const toggle=(key,label,on='开启',off='关闭')=>'<div class="row opt">'+label+'<button class="'+(prefs[key]?'on':'')+'" data-do="toggle" data-key="'+key+'">'+(prefs[key]?on:off)+'</button></div>'
const volume=(key,label)=>'<div class="row opt">'+label+'<input aria-label="'+label+'" data-key="'+key+'" type="range" min="0" max="100" value="'+prefs[key]+'"></div>'
function panel(id){
 show('#home',mode==='home'&&!['dress','place'].includes(id));show('#tools',mode!=='replay'&&!['dress','place'].includes(id))
 if(!id){modal='';show('#overlay',false);return}
 if(modal!==id)back=modal==='pause'?'pause':''
 modal=id;keys={};manualPointer=null;dir=0
 show('#overlay',true)
 const el=$('#panel')
 $('#overlay').className=['dress','place'].includes(id)?'showcase':''
 const titles={tactics:'战术安排',settings:'游戏设置',dress:'夏日衣橱',place:'选择球场',help:'玩法指南',pause:'比赛暂停',result:match.score[0]>match.score[1]?'比赛胜利！':'再接再厉'}
 let html=(!['pause','result'].includes(id)?'<button data-do="close" aria-label="关闭" class="tiny close">'+icon('close')+'</button>':'')+'<h2>'+titles[id]+'</h2>'
 if(id==='dress'||id==='place'){
  const clothing=id==='dress',labels=clothing?kitNames[prefs.hero]:places
  html+='<div class="options">'+labels.map((n,i)=>{
   const color=clothing?profiles[prefs.hero].kits[i].slice(0,2).join(','):''
   const ico=clothing?'<i class="swatch" style="background:linear-gradient(140deg,'+color.replace(',', ' 59%,')+' 60%)"></i>':icon(['sun','sunset','dome'][i])
   return '<button class="option '+((clothing?prefs.style:prefs.theme)===i?'active':'')+'" data-do="pick" data-index="'+i+'">'+ico+'<span>'+n+(clothing?'':'<small>'+descriptions[i]+'</small>')+'</span>'+icon('check')+'</button>'
  }).join('')+'</div>'+actionButton('close','选好了','check',true)
 }
 if(id==='settings'){
  if(mode==='home')html+='<div class="row opt">胜利分数<div class="choice row">'+[3,5,9].map(n=>'<button data-do="points" data-index="'+n+'" class="'+(n===prefs.win?'on':'')+'">'+n+'</button>').join('')+'</div></div>'
  html+=toggle('easy','比赛难度','轻松','挑战')+toggle('assist','自动跑位')+toggle('bullet','子弹时间')+toggle('cinematic','特写运镜与震动')+toggle('autoReplay','自动精彩回放')+volume('music','背景音乐')+volume('surf','海浪声')+actionButton('close','完成','check',true)
 }
 if(id==='tactics'){
  html+='<div class="tactics">'
  for(const [key,title,group] of [['passStyle','我的接球',2],['setStyle','我方组织',3],['netStyle','主动拦网',5]]){
   const choices=['auto',...Object.keys(moves).filter(a=>moves[a].group===group&&!powered(a))]
   if(key==='setStyle')choices.push('second')
   html+='<h3>'+title+'</h3><div>'+choices.map(a=>'<button data-do="technique" data-key="'+key+'" data-type="'+a+'" aria-pressed="'+(prefs[key]===a)+'">'+(a==='auto'?'自动':a==='second'?'二次突袭':moves[a].label)+'</button>').join('')+'</div>'
  }
  html+='</div><p>从下次安排该动作起生效。远球建议自动选位。二次突袭让队友直接吊攻，进攻必杀技就绪时优先给你二传。</p>'+actionButton('close','完成','check',true)
 }
 if(id==='help'){
  html+='<p><b>01　发球与跑位</b>空格或点球场发球，先得 '+prefs.win+' 分获胜。默认自动跑位，关闭后用 WASD 或拖动移动。</p><p><b>02　看黄圈，按空格</b>提示变黄时按空格或点按击球，圆环快收完时最佳。用方向键瞄准左右和深浅，也可点球场左、中、右侧。</p><p><b>03　攻防变化</b>V 切换发球或进攻方式。对手组织进攻时按 B 抢网。来球时可按 X 提前鱼跃，黄圈内按 X 直接救球。远球也会自动选用鱼跃。暂停后选「战术安排」或按 T 指定动作。</p><p><b>04　角色必杀技</b>满能按 Q 或点左下角技能键，系统会在下一次合适的触球自动释放。选人页先选「我」「搭档」或任一对手，再点头像。点已上场的人可交换位置。选谁就能预览谁的招式。队友和对手会自动释放。</p><p><b>05　合击与对决</b>队伍触球可积累合击能量。满能按 E 或点合击键，下次接起球后，两人自动完成跳传与扣杀。出现对决提示时，按一次空格或点按助力，尽量让进度接近白色区。选人页列出个人技和合击克制的球员。克制方占优，时机准仍有机会反胜。在选人页点「庆祝」或「鼓励」可预览本组互动。得分或失分后按空格跳过互动。</p><p><b>06　回放</b>Esc 暂停，M 静音，R 看上一分。拖动回放进度，C 换机位，空格跳过。</p>'+actionButton('close','知道了','check',true)
 }
 if(id==='pause'){
  html+=actionButton('close','继续比赛','play',true)+actionButton('tactics','战术安排','ball')+actionButton('settings','游戏设置','settings')+actionButton('help','玩法指南','book')+(clip?actionButton('watch','精彩回放','replay'):'')+actionButton('home','退出比赛','home')
 }
 if(id==='result'){
  html+='<div class="result">'+match.score[0]+'  –  <span>'+match.score[1]+'</span></div><div class="row">'
  for(const [name,n] of [['最快球速',match.best],['完美击球',match.perfect],['最长回合',match.maxRally]])html+='<div class="stat"><b>'+n+'</b>'+name+(name==='最快球速'?' km/h':'')+'</div>'
  html+='</div><div class="row">'+[['拦网',match.blocks],['鱼跃救球',match.saves],[moves[match.skill].label,match.specials]].map(([label,n])=>'<div class="stat"><b>'+n+'</b>'+label+'</div>').join('')+'</div><div class="row resultDuo">队友必杀 '+match.casts[1]+' 次　·　合击 '+match.pairs[0]+' 次　·　赢下对决 '+match.duels[0]+' 次</div>'+actionButton('start','再来一局','ball',true)+actionButton('watch','精彩回放','replay')+actionButton('home','返回主页','home')
 }
 el.innerHTML=html
}
function close(){
 if(modal==='result'){screen('home');return}
 const prev=back;back='';panel(prev)
}
function act(cmd,el){
 switch(cmd){
  case 'audio':prefs.audio=!prefs.audio;sync();break
  case 'full':
   if(document.fullscreenElement)document.exitFullscreen()
   else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>toast('请使用浏览器全屏'))
   else toast('请使用浏览器全屏')
   break
  case 'home':screen('home');break
  case 'close':close();break
  case 'start':newMatch();break
  case 'roster':screen('roster');picker.open();break
  case 'slot':picker.setSlot(+el.dataset.slot);break
  case 'player':picker.select(+el.dataset.id);break
  case 'confirm':picker.confirm();save();screen('home');break
  case 'celebrate':case 'encourage':
   watch(false,tryReaction(picker.preview(),prefs.theme,prefs.wardrobe,cmd==='encourage'))
   break
  case 'combo':case 'versus':case 'trial':{
   const ids=picker.preview(),n=ids[0],trial=trySkill(n,prefs.theme,prefs.wardrobe[n],cmd,ids[1],ids.slice(2),prefs.wardrobe)
   if(trial)watch(false,trial)
   else toast('未接到球，点试招再来一次')
   break
  }
  case 'studio':screen('studio');studio.open();break
  case 'choose':if(mode==='game'&&!modal&&!match.done)toast(match.choose(),.7);break
  case 'block':if(mode==='game'&&!modal)toast(match.block()?'抢网封堵，队友补位':'对手接发或二传时按 B',.94);break
  case 'dive':
   if(mode!=='game'||modal)break
   if(match.dive()||diving(match.input?.action)){
    if(match.left<=match.window)hit()
    else toast('鱼跃准备，黄圈时击球',.9)
   }else if(match.input?.land&&match.left<=match.window)hit()
   else toast('接球时按 X 救球',.7)
   break
  case 'fastPoint':if(mode==='game'&&match.state==='point')hit();break
  case 'combine':
   if(mode==='game'&&!modal){
    if(match.combine())toast('合击就绪，接起球后自动配合',1.12)
    else toast(match.duo[0]<100?'与队友传球，为合击蓄能':'先完成这次必杀',.98)
   }break
  case 'power':
   if(mode==='game'&&!modal){
    aimInput()
    if(match.power()){if(!match.specialCue||match.specialCue.at-match.t>.54)toast(heroes[match.hero].hint,1.05)}
    else toast(match.paired?'已预定双人合击':'完美击球和救球能更快蓄能',1.15)
   }break
  case 'technique':{
   const {key,type}=el.dataset
   prefs[key]=type;save()
   for(const btn of el.parentElement.children)btn.setAttribute('aria-pressed',String(btn===el))
   break
  }
  case 'tactics':case 'help':case 'settings':case 'dress':case 'place':case 'pause':panel(cmd);break
  case 'prev':select(prefs.theme-1);break
  case 'next':select(prefs.theme+1);break
  case 'pick':
   if(modal==='dress'){prefs.style=prefs.wardrobe[prefs.hero]=Number(el.dataset.index);world.kit(prefs.style,prefs.hero);save()}
   else select(Number(el.dataset.index))
   panel(modal);break
  case 'toggle':prefs[el.dataset.key]=!prefs[el.dataset.key];sync();panel(modal);break
  case 'points':prefs.win=Number(el.dataset.index);save();panel(modal);break
  case 'watch':watch();break
  case 'skip':skip();break
  case 'freeze':reel.paused=!reel.paused;button('freeze').innerHTML=icon(reel.paused?'play':'pause');break
  case 'angle':reel.angle=(reel.angle+1)%3;toast((reel.reaction?['双人跟拍','侧面特写','全身机位']:['动态跟拍','边线机位','高位全景'])[reel.angle],.78);break
 }
}
function aimInput(){
 match.aim=dir||((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0))||aimAt
 match.depth=((keys.ArrowUp?1:0)-(keys.ArrowDown?1:0))||aimDepth
}
function hit(x){
 if(x!=null){aimAt=x<innerWidth*.36?-1:x>innerWidth*.64?1:0}
 aimInput()
 const value=match.hit()
 if(value==='early')toast('稍等，提示变黄再击球',.53)
 if(value==='lock'||value==='focus')show('#toast',false)
}
function controls(){
 const startAudio=()=>{if(prefs.audio)audio.start()}
 document.addEventListener('click',e=>{
  const el=e.target.closest('[data-do]')
  if(el){act(el.dataset.do,el);startAudio()}
  if(e.target===$('#overlay')&&modal!=='result')close()
 })
 document.addEventListener('input',e=>{
  if(e.target.id==='scrub'){
   reel.t=reel.start+(reel.end-reel.start)*e.target.value/1000
   reel.frame=playback(reel.frames,reel.t);world.clear({keepSand:true})
  }else if(e.target.dataset.key){
   prefs[e.target.dataset.key]=Number(e.target.value)
   sync()
  }
 })
 document.addEventListener('pointerdown',e=>{
  if(e.button>0)return
  const el=e.target.closest('[data-axis]')
  if(el){dir=Number(el.dataset.axis);return}
  if(e.target.id==='scrub'&&!reel.paused)act('freeze')
  if((e.target.id==='game'||e.target.id==='hint')&&mode==='game'&&!modal){
   if(e.target.id==='hint'){startAudio();hit();return}
   startAudio()
   if(!prefs.assist&&match.state==='flight')manualPointer={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dz:0,moved:false}
   else hit(e.clientX)
  }
 })
 document.addEventListener('pointermove',e=>{
  if(manualPointer&&manualPointer.id===e.pointerId){
   const u=manualPointer
   u.dx=clamp((e.clientX-u.x)/41,-1,1);u.dz=clamp((e.clientY-u.y)/41,-1,1)
   if(Math.hypot(u.dx,u.dz)>.26)u.moved=true
  }
 })
 document.addEventListener('pointerup',e=>{
  if(manualPointer?.id===e.pointerId){
   if(!manualPointer.moved)hit(e.clientX)
   manualPointer=null
  }
  dir=0
 })
 document.addEventListener('pointercancel',()=>{dir=0;manualPointer=null})
 window.addEventListener('keydown',e=>{
  if(e.code==='Tab')return
  if(e.code==='Enter'&&e.target.closest('button'))return
  if(['Space','ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.code))e.preventDefault()
  keys[e.code]=true
  if(e.repeat)return
  startAudio()
  if(e.code==='Escape'||e.code==='KeyP'){
   if(modal)close()
   else if(mode==='game')panel('pause')
   else if(mode==='replay')skip()
   else if(mode==='studio'||mode==='roster')screen('home')
   return
  }
  if(e.code==='KeyM'){act('audio');startAudio()}
  if(e.code==='KeyF')act('full')
  if(modal)return
  if(mode==='roster'){
   if(['Digit1','Digit2','Digit3','Digit4'].includes(e.code))picker.setSlot(+e.code.at(-1)-1)
   if(e.code==='ArrowLeft'||e.code==='ArrowRight')picker.select(picker.id+(e.code==='ArrowRight'?1:-1))
   if(e.code==='KeyQ')act('trial')
   if(e.code==='KeyE')act('combo')
   if(e.code==='Enter'||e.code==='Space')act('confirm')
   return
  }
  if(mode==='home'&&e.code==='KeyH'){act('roster');return}
  if(mode==='studio'){studio.key(e.code);return}
  if(mode==='game'){
   if(e.code==='KeyT'){panel('tactics');return}
   const cmd=({KeyB:'block',KeyX:'dive',KeyE:'combine',KeyQ:'power',KeyV:'choose'})[e.code]
   if(cmd){act(cmd);return}
  }
  if(e.code==='KeyR'&&clip&&mode!=='replay')watch()
  if(e.code==='KeyC'&&mode==='replay')act('angle')
  if(e.code==='Space'||e.code==='Enter'){
   if(mode==='game')hit()
   else if(mode==='home')newMatch()
   else skip()
  }
 })
 window.addEventListener('keyup',e=>{keys[e.code]=false})
 window.addEventListener('blur',()=>{keys={};dir=0;manualPointer=null})
 document.addEventListener('visibilitychange',()=>{
  audio.sync();last=0
  if(document.hidden&&mode==='game'&&!modal)panel('pause')
 })
 window.addEventListener('resize',world.resize)
}
function place(id,p){
 const {x,y}=world.project(p)
 const el=$(id);el.style.left=x+'px';el.style.top=y+'px'
}
function hud(){
 const m=match,f=m.input,ready=m.state==='wait'&&m.server===0,point=m.state==='point'
 if(m.celebration&&m.t>=m.celebration.meet-.12)$('#notice').style.animation='none'
 const pending=f&&f.quality==null&&!powered(f.action)
 const now=pending&&m.left<=m.window
 const p=m.p[0]
 set('#ours',m.score[0]);set('#theirs',m.score[1]);set('#to',prefs.win+' 分制');set('#touches',m.rally)
 show('#fastPoint',point&&m.t-m.scoredAt>.36)
 show('#clock',!!(pending&&m.left<m.window+.17))
 show('#playerTag',!pending&&!point&&!m.specialCue&&!m.slow&&!serving(m.flight?.action)&&!diving(p.action)&&!p.jump)
 place('#playerTag',{x:p.x,y:p.y+(p.action==='hold'?2.03:1.91),z:p.z})
 if(pending){
  place('#clock',m.ball)
  $('#timing').style.strokeDashoffset=276.46*(1-clamp(m.left/m.window,0,1))
  $('#timing').style.stroke=now?'#ffda22':'#fff'
 }
 show('#focus',m.slow&&!point&&!m.specialCue)
 $('#vignette').classList.toggle('bullet',m.slow&&!point&&prefs.bullet)
 show('#velocity',m.rally>0&&(attacking(m.events.at(-1)?.action)||serving(m.events.at(-1)?.action))&&m.t-m.lastHit<1.6)
 set('#velocity b',m.speed||0)
 show('#abilities',!point&&!(m.specialCue&&m.t-m.specialCue.at>-.33&&m.t-m.specialCue.at<.4))
 show('[data-do=block]',m.canBlock)
 show('[data-do=dive]',!!(m.canDive||pending&&diving(f.action)))
 const bank=$('#bank')
 if(bank.dataset.hero!==m.ids.join()){
  bank.dataset.hero=m.ids.join()
  bank.innerHTML=m.lineup.slice(1).map((h,i)=>'<span style="--tone:'+h.light+'">'+(i===0?'友 · ':'')+h.name+'</span>').join('')+'<span style="--tone:#ffdf6f">合击</span>'
 }
 const energies=[...m.charge.slice(1),m.duo[1]]
 energies.forEach((energy,index)=>{
  const bar=bank.children[index]
  bar.style.setProperty('--amount',energy+'%')
  bar.classList.toggle('charged',energy>=100)
 })
 show('#bank',!m.specialCue&&!point)
 set('#combine span',m.paired?'合击就绪':m.combos[0].name)
 set('#combine b',m.duo[0]+'%')
 $('#combine').classList.toggle('full',m.duo[0]===100)
 $('#combine').style.setProperty('--amount',m.duo[0]+'%')
 set('#energy',m.armed?'蓄力就绪':moves[m.skill].label)
 $('#power').classList.toggle('armed',m.armed)
 set('#power b',m.meter+'%')
 $('#power').classList.toggle('full',m.meter===100)
 $('#power').style.setProperty('--amount',m.meter+'%')
 set('#style',moves[ready?m.serveType:m.style].label)
 let hint='',note=''
 const mobile=matchMedia('(pointer:coarse)').matches
 const key=mobile?'点按':'空格 / 点击'
 if(ready){hint=key+' 发球';note=prefs.assist?(mobile?'自动跑位　·　点左右选择方向':'自动跑位　·　方向键瞄准落点'):(mobile?'拖动跑位　·　轻点击球':'WASD 移动　·　方向键瞄准')}
 else if(m.state==='wait')hint='对手发球'
 else if(pending){
  const label=f.action==='dig'?'垫球':f.action==='spike'?'扣球':moves[f.action].label
  hint=now?key+' '+label+'！':'准备'+label
  note=now?(attacking(f.action)?'瞄准空当':'对准来球')+'　·　圆环快收完时最佳':'提示变黄时击球'
 }
 else if(f)hint='已准备'+moves[f.action].label
 else if(m.flight?.miss)hint='落球'
 else if(serving(m.flight?.action))hint=moves[m.flight.action].label
 else if(m.flight?.i===1)hint=m.flight.second?'队友二次突袭':'队友'+moves[m.flight.action].label
 else if(m.flight?.i>=2)hint=m.defensive?'拦网准备':digging(m.flight.action)?'对手接球':attacking(m.flight.action)?'注意来球':'对手二传'
 if(m.armed&&m.specialCue?.i===0){hint=moves[m.skill].label+' · 自动释放';note=''}
 else if(m.savedAttack&&pending)note='风羽助攻　·　下一扣威力提升'
 const c=m.clash,assist=!!(c&&!c.resolved&&(m.focusWindow||c.boost!=null))
 if(assist){
  hint=c.boost!=null?(c.boost>.76?'完美助力！':'助力成功'):(mobile?'点按':'空格 / 点击')+(c.attack<2?'  突破！':c.type==='block'?'  反压！':'  救球！')
  note=''
  $('#coach').style.setProperty('--assist',Math.round(100*(1-(c.at-m.t)/.33))+'%')
 }
 $('#coach').classList.toggle('dueling',assist)
 show('#coach',!point&&!!hint&&(assist||pending&&now||!(m.specialCue&&m.t-m.specialCue.at>-.33&&m.t-m.specialCue.at<.4)));set('#hint',hint);set('#keys',note);show('#keys',!!note)
 $('#coach').classList.toggle('active',!!(ready||now||assist))
}
function update(dt){
 if(mode==='studio'){studio.tick(dt);return}
 if(mode==='game'&&!modal){
  lag+=dt;aimInput()
  while(lag>=1/120&&!match.done){
   lag-=1/120
   const x=manualPointer?.dx||Number(!!keys.KeyD)-Number(!!keys.KeyA)
   const z=manualPointer?.dz||Number(!!keys.KeyS)-Number(!!keys.KeyW)
   match.tick(1/120,{x,z})
   if(__TEST__&&autoplay&&match.input&&!powered(match.input.action)&&match.input.quality==null&&match.left<.123)match.hit()
  }
  if(pointEnd)finish()
 }else if(mode==='replay'){
  const {highlight:h}=reel
  const rate=reelRate(reel,prefs.bullet)
  if(!reel.paused){
   const prev=reel.t;reel.t+=dt*rate
   for(const e of reel.events)if(e.t>prev&&e.t<=reel.t){
     if(e.kind==='gesture'){if(e.sound)audio.impact(e.sound,true)}
     else{world.effect(e);audio.impact(e.action??'sand',true);if(e.duel)audio.impact('clash',true)}
    }
   reel.frame=playback(reel.frames,reel.t)
   if(reel.t>reel.end+.12){
     if(!reel.reaction){skip();return}
     reel.t=0;reel.frame=reel.frames[0];world.clear({keepSand:true})
    }
   $('#scrub').value=1000*(reel.t-reel.start)/(reel.end-reel.start)
  }
  const highlight=reel.events.findLast(e=>e.kind==='hit'&&e.t<=reel.t)??h
  if(reel.reaction)set('#reelspeed',reel.reaction.score.label+'　·　'+(reel.paused?'暂停':rate.toFixed(2)+'×'))
  else set('#reelspeed',(highlight.duel?(highlight.duel.type==='save'&&highlight.duel.outcome==='break'?'重扣穿防':outcomeNames[highlight.duel.outcome]):highlight.combo?.name??moves[highlight.action].label)+'　'+highlight.speed+' km/h　·　'+(reel.paused?'暂停':rate.toFixed(2)+'×'))
 }
}
function loop(ts){
 const dt=last?clamp((ts-last)/1000,0,.072):0;last=ts
 if(!testStop){
  update(dt)
  world.frame(dt,mode,match,reel,modal,studio)
  titleEffect(mode,match,reel,prefs.cinematic)
  if(mode==='game')hud()
 }
 requestAnimationFrame(loop)
}
async function boot(){
 world=await createWorld(prefs)
 picker=createPicker(world,prefs)
 studio=createStudio({exit:()=>screen('home'),clear:()=>world.clear(),impact:a=>audio.impact(a)})
 world.resize();world.theme(prefs.theme);sync();controls()
 for(let i=0;i<42;i++){
  const line=document.createElement('span');line.style.setProperty('--angle',(i*8.57+2*Math.sin(i))+'deg');line.style.animationDelay=(-i*.078)+'s';$('#vignette').append(line)
 }
 await document.fonts.ready
 const view=new URLSearchParams(location.search).get('view')
 if(view==='partners')act('roster')
 else if(view==='studio')act('studio')
 else if(view==='match')act('start')
 world.frame(.01,mode,match,reel,'',studio)
 show('#loading',false)
 if(__TEST__)window.inspectVolley={
  get state(){return {mode,modal,picker,prefs,match,reel,clip,studio,info:world.renderer.info.render}},
  set auto(v){autoplay=v},set hold(v){testStop=v},
  advance(n=1){for(let j=0;j<n;j++)update(1/60);world.frame(Math.min(.15,n/60),mode,match,reel,modal,studio);titleEffect(mode,match,reel,prefs.cinematic);if(mode==='game')hud()},act,hit
 }
 requestAnimationFrame(loop)
}
boot().catch(e=>{console.error(e);set('#loading span','加载失败，请启用浏览器硬件加速后刷新')})
