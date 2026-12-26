import {placeBars} from './nameplates.js';
import {Field,wait} from './field.js';
import {point} from './terrain.js';
import {createGame,getStats,apply,aiAction,endTurn,damage,distance,reachable,targets,inCover,canTransform,ROCKS,TYPES,BEACON} from './rules.js';
import {icon,emblem} from './icons.js';
import {GameAudio} from './audio.js';
import {bindNavigation} from './navigation.js';

const $=id=>document.getElementById(id);
const audio=new GameAudio(),types=Object.keys(TYPES);
const pad=x=>String(x).padStart(2,'0');
const settings={sound:true,cinema:true,fast:true};
try{Object.assign(settings,JSON.parse(localStorage.getItem('shift.front.options')||'{}'))}catch{}
let state=createGame(),current=state.units[0],mode='move',busy=false,modal='',garage=false,demonstrating=false,hover=null;
let field,nav,toastTimer,moves=[],enemies=[],tagNodes={};
const range=s=>s.range===s.minRange?s.range:s.minRange+'–'+s.range;
const stats=s=>'<div class="stats">'+[['sword','攻击',s.attack],['armor','装甲',s.armor],['move','移动',s.move],['range','射程',range(s)]].map(([i,name,v])=>'<span title="'+name+'" aria-label="'+name+' '+v+'">'+icon(i)+v+'</span>').join('')+'</div>';
const unitById=id=>state.units.find(u=>u.id===id);
const canInput=()=>!garage&&!modal&&!busy&&state.turn==='blue'&&!state.winner;
const lookUp=u=>TYPES[u.type].forms[1-u.form];
function option(){
  $('sound').innerHTML=icon(settings.sound?'sound':'mute');$('sound').classList.toggle('off',!settings.sound);
  audio.setEnabled(settings.sound);
  try{localStorage.setItem('shift.front.options',JSON.stringify(settings))}catch{}
}
function toast(str,ms=1700){
  clearTimeout(toastTimer);$('toast').textContent=str;$('toast').classList.toggle('show',!!str);
  if(str)toastTimer=setTimeout(()=>$('toast').classList.remove('show'),ms);
}
async function announce(str,enemy){
  const b=$('banner');b.classList.toggle('enemy',enemy);b.textContent=str;
  b.classList.add('show');audio.play('turn');await wait(settings.fast?340:650);b.classList.remove('show');
}
function hit(p,dmg){
  const n=document.createElement('span');n.className='damage';n.textContent='−'+dmg;
  n.style.left=p.x-15+'px';n.style.top=p.y-15+'px';$('hud').append(n);setTimeout(()=>n.remove(),1100);
}
function score(){
  const side=team=>{
    const n=state.units.filter(u=>u.hp&&u.team===team).length;
    return '<div class="count '+team+'"><div class="pips">'+Array.from({length:types.length},(_,i)=>'<span class="'+(i<n?'':'empty')+'"></span>').join('')+'</div><b>'+n+'</b></div>';
  };
  const ally=state.turn==='blue';
  $('score').innerHTML=side('blue')+'<div class="round">回合<b>'+pad(state.round)+'</b><div class="phase '+(ally?'':'enemy')+'">'+(ally?'我方行动':'敌方行动')+'</div></div>'+side('red');
  const occupant=state.units.find(u=>u.hp>0&&!distance(u,BEACON));
  $('mission').querySelector('span').textContent=occupant?(occupant.team==='blue'?'我方':'敌方')+'坚守信标　'+state.hold[occupant.team]+' / 2 回合':'坚守信标 2 回合或全歼敌军';
}
function initLabels(){
  $('labels').innerHTML=state.units.map(u=>'<div class="tag" id="'+u.id+'"><div class="role">'+icon(u.type)+'</div><div class="hp"><i></i></div><div class="mini"></div></div>').join('');
  for(const u of state.units){
    const tag=tagNodes[u.id]=$(u.id);tag.title='选中'+getStats(u).name;
    tag.setAttribute('aria-label',tag.title);
  }
  field.updateLabels=list=>{
    $('labels').style.opacity=Math.max(0,1-field.zoomShot*3);
    placeBars(list,tagNodes,field.w,field.h,field.frustum);
  };
}
function labels(){
  for(const u of state.units){
    const tag=tagNodes[u.id];tag.hidden=!u.hp;
    tag.className=['tag',u.team,u===current?'active':'',state.turn===u.team&&u.ap===0?'spent':''].join(' ');
    tag.querySelector('.hp i').style.width=u.hp/u.maxHp*100+'%';
    tag.querySelector('.mini').innerHTML=u.team==='blue'?'<i></i>'.repeat(u.ap):'';
  }
}
function renderUnit(){
  const u=current,s=getStats(u),alt=lookUp(u);
  $('unit').classList.toggle('red',u.team==='red');
  $('unit').innerHTML='<button class="portrait" title="在机库中查看 '+s.name+'"><img alt="" draggable="false" src="'+field.portraits[u.type+u.form]+'"><i>'+icon('zoom')+'</i></button>'+
  '<div class="unit-data"><div class="unit-name"><h2>'+s.name+'</h2><span class="mode">'+s.mode+'</span>'+(inCover(state,u)?'<i class="cover" title="掩体减伤 6">'+icon('armor')+'</i>':'')+'</div>'+
  '<div class="health-label"><small>HP</small><b>'+u.hp+'</b><small>/ '+u.maxHp+'</small><div class="ap"><small>AP</small><i class="'+(u.ap?'':'spent')+'"></i><i class="'+(u.ap>1?'':'spent')+'"></i></div></div>'+
  '<div class="health"><i style="width:'+u.hp/u.maxHp*100+'%"></i></div>'+stats(s)+'</div>';
  $('unit').querySelector('button').onclick=()=>openGarage(u.type,u.form);
  const enabled=u.team==='blue'&&!busy&&u.ap>0&&!state.winner&&state.turn==='blue';
  const actions=[
    ['move','移动','Q',moves.length,'移动 '+s.move+' 格 · 1 AP',s.move?(s.flying?'飞越机甲和岩石，在空格降落':s.burrowing?'从地下越过障碍，在空格钻出':'点击青色方格前往目的地'):'架炮时无法移动，请先切回双足形态'],
    ['attack','攻击','W',!u.attacked,s.weapon+' · 1 AP','伤害 '+s.attack+'　射程 '+range(s)+' 格　每回合限一次'],
    ['transform','变形','E',canTransform(state,u),'变形为'+alt.mode+' · 免费',alt.weapon+'　攻击 '+alt.attack+'　射程 '+range(alt)+'　移动 '+alt.move],
    ['pass','待机','F',true,'结束本机行动','放弃剩余行动点，切换到下一台机甲']
  ];
  $('actions').innerHTML=actions.map(([id,name,key,valid,title,desc])=>'<button data-id="'+id+'" id="'+id+'" class="action '+(mode===id&&enabled?'active ':'')+(id==='attack'&&enemies.length?'ready':'')+'" '+(enabled&&valid?'':'disabled')+' aria-label="'+name+'" data-tip="'+title+'" data-desc="'+desc+'">'+icon(id)+'<span>'+name+'</span><kbd>'+key+'</kbd></button>').join('');
  for(const btn of $('actions').children){
    btn.onclick=()=>command(btn.dataset.id);
    btn.onpointerenter=e=>{
      if(!canInput()||e.pointerType==='touch')return;
      const rect=btn.getBoundingClientRect();
      const disabled=btn.id==='transform'&&u.transformed?'本回合已经变形':btn.id==='attack'&&u.attacked?'本回合已经攻击':null;
      tooltip(rect.left+rect.width*.5,rect.top-12,'<strong>'+(disabled||btn.dataset.tip)+'</strong><p>'+btn.dataset.desc+'</p>');
      if(!btn.disabled)audio.play('hover');
    };
    btn.onpointerleave=hideTip;
  }
  $('end').disabled=busy||!!state.winner||state.turn!=='blue';
  $('end').innerHTML='<span>'+(state.turn==='blue'?'结束回合':'敌方行动')+'</span>'+icon('next');
}
function mark(){
  const preview=mode==='attack'||mode==='inspect'?current:null;
  field.highlight(current,busy?[]:mode==='move'?moves:[],busy?[]:enemies,busy?null:preview,busy?null:hover);
}
function refresh(){
  score();labels();moves=reachable(state,current);enemies=targets(state,current);renderUnit();mark();
  for(const id of ['garage','menu','help','mission'])$(id).disabled=busy;
  $('hud').classList.toggle('busy',busy);
}
function select(u,sound=true,follow=false){
  current=u;hover=null;hideTip();
  if(follow)field.reveal(u);
  mode=u.team==='red'?'inspect':(!reachable(state,u).length||targets(state,u).length&&!u.attacked)?'attack':'move';
  if(!u.ap&&u.team==='blue')mode='spent';
  if(sound)audio.play('select',u.type,u.form);refresh();
}
function cycle(dir=1){
  const available=state.units.filter(u=>u.team==='blue'&&u.hp&&u.ap);
  if(!available.length)return;
  const idx=available.indexOf(current);select(available[(idx+dir+available.length)%available.length],true,true);
}
function tooltip(x,y,html,unit){
  const n=$('tip');n.innerHTML=html;n.hidden=false;
  if(unit){
    // A head or shoulder can be a long way from the pointer when zoomed.
    // Place the readout above the actual bar, or beside a top-row unit.
    const bar=tagNodes[unit.id].getBoundingClientRect();
    const w=n.offsetWidth,h=n.offsetHeight;
    if(bar.top>h+14)y=bar.top-9;
    else{
      const gap=Math.max(36,field.h*1.85/field.frustum);
      const center=(bar.left+bar.right)/2;
      x=center+(center<innerWidth/2?1:-1)*(gap+w/2);
      y=Math.min(innerHeight-6,Math.max(h+8,y+h/2+23));
    }
  }
  n.style.left=Math.max(6,Math.min(innerWidth-n.offsetWidth-6,x-n.offsetWidth*.5))+'px';
  n.style.top=(y>n.offsetHeight+8?y-n.offsetHeight:y+52)+'px';
}
function hideTip(){$('tip').hidden=true}
function command(id){
  if(!canInput()||current.team!=='blue'||$(id)?.disabled)return;
  hideTip();hover=null;
  if(id==='move'||id==='attack'){
    mode=id;audio.play('button');refresh();
    if(mode==='attack'&&!enemies.length)toast('射程内暂无敌机，先移动或变形',1500);
    else toast('');
  }else act({type:id,id:current.id});
}
async function perform(action){
  const u=unitById(action.id),v=unitById(action.target);
  const event=apply(state,action);if(!event)return;
  const bot=u.team==='red',speed=bot&&settings.fast?2:1;
  current=u;field.highlight(u);const s=getStats(u);
  if(bot){renderUnit();labels();toast(s.name+'　'+({attack:s.weapon,move:'移动',transform:'变形 · '+s.mode,pass:'待机'}[action.type]),850/speed)}
  if(action.type==='transform'){
    if(!bot&&settings.cinema)nav.cancel();
    await field.transform(u,audio,!bot&&settings.cinema,speed);
    if(!bot)toast(s.mode+'　'+s.weapon+'　射程 '+range(s)+' 格');
  }
  if(action.type==='move')await field.move(u,event,audio,speed);
  if(action.type==='attack')await field.attack(u,v,event,audio,p=>{hit(p,event.damage);labels();score()},speed);
  if(action.type==='pass')audio.play('button');
  field.sync(state.units);labels();score();
}
async function act(a){
  if(!canInput())return;
  busy=true;hover=null;hideTip();toast('');refresh();
  await perform(a);
  if(state.winner)return gameOver();
  const others=state.units.filter(u=>u.team==='blue'&&u.ap>0);
  if(!others.length)return enemyTurn();
  if(!current.ap&&field.goal.zoom>1.15)field.reveal(others[0]);
  busy=false;
  select(current.ap?current:others[0],false);
}
async function enemyTurn(){
  busy=true;hideTip();hover=null;toast('');
  endTurn(state);if(state.winner)return gameOver();
  refresh();field.highlight(null);
  await announce('敌方行动',true);
  while(!state.winner){
    const a=aiAction(state);if(!a)break;
    await perform(a);await wait(settings.fast?75:195);
  }
  if(!state.winner)endTurn(state);
  if(state.winner)return gameOver();
  toast('');select(state.units.find(u=>u.team==='blue'&&u.hp),false);
  await announce('我方行动',false);
  busy=false;refresh();
}
function gameOver(){
  busy=false;refresh();field.highlight(null);toast('');
  const win=state.winner==='blue';audio.play(win?'win':'lose');
  const outcome=state.reason==='beacon'
    ? '<b>'+(win?'我方':'敌方')+'</b>成功坚守信标两个回合'
    : '<b>'+(win?'敌方':'我方')+'</b>机甲已全部被击毁';
  dialog('finished',win?'任务完成':'行动失败','<div class="result">'+outcome+'<p>潮汐前哨　 /　共 '+state.round+' 回合</p></div><button class="primary" id="again">再战一局 '+icon('restart')+'</button>',false);
  $('again').onclick=restart;
}
function restart(){
  closeDialog();state=createGame();field.sync(state.units,true);nav.reset();busy=false;
  select(state.units[0],false);toast('新战局已开始');audio.play('turn');
}
function dialog(key,title,html,closable=true){
  nav.cancel();modal=key;hideTip();hover=null;mark();$('overlay').hidden=false;
  $('dialog').innerHTML='<div class="dlg-head"><h2>'+title+'</h2>'+(closable?'<button id="close" aria-label="关闭">'+icon('close')+'</button>':'')+'</div>'+html;
  if(closable)$('close').onclick=closeDialog;
  $('hud').inert=true;
}
function closeDialog(){$('overlay').hidden=true;modal='';$('hud').inert=false;audio.play('button')}
function menu(){
  if(!canInput())return;
  dialog('menu','战局设置','<div class="switches">'+[['sound','机甲与界面音效'],['cinema','我方变形特写'],['fast','敌方行动加速']].map(([k,name])=>'<button id="opt-'+k+'">'+name+'<span class="switch"></span></button>').join('')+'</div><div class="flex"><button id="retry" class="secondary">'+icon('restart')+' 重新开始</button><button class="primary" id="resume">继续战斗</button></div>');
  for(const key of Object.keys(settings)){
    const b=$('opt-'+key);b.setAttribute('aria-pressed',settings[key]);
    b.onclick=()=>{settings[key]=!settings[key];b.setAttribute('aria-pressed',settings[key]);option();audio.play('button')};
  }
  $('resume').onclick=closeDialog;$('retry').onclick=()=>{
    dialog('confirm','重新开始战局？','<p>当前对局进度将被清除。</p><div class="flex"><button class="secondary" id="cancel">取消</button><button class="primary" id="again">重新开始</button></div>');
    $('again').onclick=restart;$('cancel').onclick=closeDialog;
  };
}
function help(){
  if(!canInput())return;
  dialog('guide','作战指南','<div class="guide">'+[
    ['flag','潮汐前哨','占住金色信标，连续撑过敌方的两个行动阶段。中途离开或阵亡会清零。全歼敌机也能获胜。'],
    ['move','移动与攻击','点击蓝方机甲，再点击青色格移动，或点击射程内的红方机甲攻击。每机每回合有 2 点行动力（AP），移动和攻击各消耗 1 点，每回合最多攻击一次。待机放弃本机剩余行动。'],
    ['transform','切换形态','行动力未耗尽时，每台机甲每回合可免费变形一次。战机和钻地战车可越障，突击摩托可移动 7 格，架设重炮不能移动。点击机库可查看各形态的属性与动画。'],
    ['armor','地形与射程','按横竖格数相加计算距离。岩石阻挡地面移动，紧邻岩石的四格提供 6 点额外减伤。弹道可穿过障碍。点击射程外的敌机可查看威胁范围。'],
    ['reset','操作','左键拖动旋转，滚轮或双指缩放。右键、Shift 加拖动或双指平移，也可按 P 切换拖动模式。方向键平移，R 复位，1 至 6 切换机甲，Q 移动，W 攻击，E 变形，F 待机，回车结束回合。']
  ].map(([i,t,v])=>'<div>'+icon(i)+'<div><h3>'+t+'</h3><p>'+v+'</p></div></div>').join('')+'</div><button id="ok" class="primary">返回战场</button>');
  $('ok').onclick=closeDialog;
}
function openGarage(type=current.type,form=current.form){
  if(!canInput())return;
  nav.cancel();garage=true;hideTip();toast('');audio.play('select');
  document.body.classList.add('inHangar');$('hud').hidden=true;$('hangar').hidden=false;
  display(type,form);
}
function display(type,form=0){
  field.stageShow(type,form);
  $('hangar').innerHTML='<div class="htop"><div class="logo"><span>'+emblem+'</span><div><h1>机甲整备库</h1><small>MECH HANGAR</small></div></div><button id="back" class="secondary">'+icon('left')+' 返回战场</button></div>'+
    '<div class="rack">'+types.map((t,i)=>'<button data-type="'+t+'" class="'+(type===t?'viewed':'')+'"><img draggable="false" src="'+field.portraits[t+0]+'" alt=""><div><small>MX / 0'+(i+1)+'</small>'+TYPES[t].name+'</div></button>').join('')+'</div>'+
    '<div id="spec"></div><div class="stage-buttons"><span>拖动旋转　·　滚轮缩放</span><button id="demo" class="primary"></button></div>';
  for(const b of document.querySelectorAll('.rack button'))b.onclick=()=>{
    nav.cancel();demonstrating=false;audio.play('select');display(b.dataset.type)
  };
  $('back').onclick=closeGarage;$('demo').onclick=demo;spec();
}
function spec(){
  const p=field.preview,s=getStats(p),other=lookUp(p);
  $('spec').innerHTML='<small>MX — '+pad(types.indexOf(p.type)+1)+'</small><h2>'+s.name+'</h2><div class="mode">'+s.mode+'</div><div class="weapon">'+icon('attack')+s.weapon+'</div><div class="attributes">'+
    [['耐久',s.maxHp],['攻击',s.attack],['装甲',s.armor],['移动',s.move],['射程',range(s)]].map(([label,v])=>'<div><span>'+label+'</span><b>'+v+'</b></div>').join('')+'</div>';
  $('demo').innerHTML=icon('transform')+'变形为'+other.mode;
}
async function demo(){
  if(!garage||demonstrating)return;
  demonstrating=true;const p=field.preview;
  $('demo').disabled=true;$('demo').innerHTML=icon('transform')+'变形中';
  audio.play('transform',p.type,1-p.form);
  await field.anim(1600,t=>{if(field.preview===p)p.model.pose(p.form?1-t:t)});
  if(field.preview!==p)return;
  p.form=1-p.form;demonstrating=false;
  if(garage){spec();$('demo').disabled=false}
}
function closeGarage(){
  if(!garage)return;
  nav.cancel();garage=false;demonstrating=false;field.preview=null;document.body.classList.remove('inHangar');
  $('hangar').hidden=true;$('hud').hidden=false;audio.play('button');refresh();
}
function clickCell(p){
  if(!canInput()||!p)return;
  if(p.id){
    if(p.team==='blue')return select(p);
    if(enemies.includes(p))return act({type:'attack',id:current.id,target:p.id});
    select(p);toast('敌方射程预览　·　点击蓝方机甲返回');return;
  }
  if(mode==='inspect'){cycle();return}
  if(ROCKS.some(r=>!distance(r,p)))return toast('岩石掩体　·　相邻四格减伤 6');
  if(mode==='attack')return toast('请选择红色范围内的敌机，或切换移动指令');
  if(moves.some(q=>!distance(q,p)))return act({type:'move',id:current.id,x:p.x,z:p.z});
  toast(!current.ap?'该机甲已结束行动':'该格无法抵达');
}
function resolvePick(x,y){
  const hit=field.pick(x,y,state.units);
  if(hit!==current)return hit;
  // Units can overlap from a low viewing angle. Let the selected unit's silhouette
  // pass through to threatened enemies, or to a highlighted destination dot.
  const under=field.pick(x,y,state.units,false);
  if(enemies.includes(under))return under;
  if(mode==='move'&&under&&moves.some(q=>!distance(q,under))){
    const dot=field.project(point(under));
    if(Math.hypot(dot.x-x,dot.y-y)<Math.max(7,field.h*.4/field.frustum))return under;
  }
  return hit;
}
function onHover(e){
  if(!canInput())return;
  const x=e.clientX,y=e.clientY,p=resolvePick(x,y);
  const step=mode==='move'&&p?moves.find(q=>!distance(q,p)):null;
  hover=step||p;mark();
  field.el.style.cursor=p?.id||step?'pointer':$('pan').getAttribute('aria-pressed')==='true'?'move':'grab';
  if(p?.id){
    const s=getStats(p),canHit=enemies.includes(p);
    tooltip(x,y-23,'<strong>'+s.name+'　'+s.mode+'</strong>'+p.hp+' / '+s.maxHp+' HP<p>'+(canHit?'点击攻击　预计伤害 '+damage(state,current,p):s.weapon+'　攻击 '+s.attack+'　装甲 '+s.armor+'　射程 '+range(s))+(inCover(state,p)?'　掩体 +6':'')+'</p>',p);
  }else if(step&&inCover(state,p))tooltip(x,y-15,'岩石掩护　伤害 −6');
  else if(p&&!distance(p,BEACON))tooltip(x,y-15,'占领信标，连续坚守 2 回合');
  else hideTip();
}
function events(){
  document.addEventListener('pointerdown',()=>audio.unlock(),true);
  nav=bindNavigation(field,{
    blocked:()=>!!modal||!!field.shot,
    clearHover:()=>{hideTip();if(hover){hover=null;if(canInput())mark()}},
    onHover,
    onTap:(x,y,id)=>clickCell(id?unitById(id):resolvePick(x,y))
  });
  $('pan').onclick=()=>{nav.toggle();toast($('pan').getAttribute('aria-pressed')==='true'?'拖动平移 · P 切换为旋转':'拖动旋转 · 右键拖动平移',1200)};
  $('garage').onclick=()=>openGarage();$('help').onclick=$('mission').onclick=help;$('menu').onclick=menu;
  $('overlay').onclick=e=>{if(e.target===$('overlay')&&modal!=='finished')closeDialog()};
  $('sound').onclick=()=>{settings.sound=!settings.sound;option();audio.play('button')};
  $('end').onclick=()=>{if(canInput())enemyTurn()};
  $('zoomIn').onclick=()=>field.zoomAt(1.2);
  $('zoomOut').onclick=()=>field.zoomAt(1/1.2);
  $('reset').onclick=()=>nav.reset();
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(!garage&&!modal&&!field.shot&&e.key.startsWith('Arrow')){
      const [x,y]={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
      e.preventDefault();field.pan(x*34,y*34);hideTip();return;
    }
    if(e.repeat)return;
    const k=e.key.toLowerCase();audio.unlock();
    if(k==='escape'){
      if(garage)closeGarage();
      else if(modal&&modal!=='finished')closeDialog();
      else if(mode==='inspect'&&canInput())cycle();
      else menu();return;
    }
    if(e.key==='Enter'&&document.activeElement?.matches('button:focus-visible'))return;
    if(garage){
      if(k==='e'||k===' '){e.preventDefault();demo()}
      if(types[Number(k)-1])document.querySelectorAll('.rack button')[Number(k)-1].click();
      return;
    }
    if(!modal&&!field.shot){
      if(k==='r')return nav.reset();
      if(k==='p')return $('pan').click();
      if(k==='='||k==='+')return field.zoomAt(1.2);
      if(k==='-')return field.zoomAt(1/1.2);
    }
    if(!canInput())return;
    if(k==='tab'&&!e.shiftKey&&document.activeElement===document.body){e.preventDefault();cycle()}
    else if(types[Number(k)-1]){const u=state.units[Number(k)-1];if(u.hp)select(u,true,true)}
    else if(k==='enter'){e.preventDefault();enemyTurn()}
    else if(k==='g')openGarage();
    else if(k==='m')$('sound').click();
    else if(k==='?')help();
    else if('qwef'.includes(k))command({q:'move',w:'attack',e:'transform',f:'pass'}[k]);
  });
}
async function main(){
  $('mark').innerHTML=emblem;
  document.querySelectorAll('[data-icon]').forEach(n=>n.innerHTML=icon(n.dataset.icon));
  option();
  field=new Field($('playfield'));await field.load(state.units);
  initLabels();events();select(current,false);$('hud').hidden=false;$('boot').hidden=true;
  const showModel=new URLSearchParams(location.search).get('hangar');
  if(showModel!==null)openGarage(types.includes(showModel)?showModel:current.type,0);
}
main().catch(error=>{console.error(error);$('boot').lastElementChild.textContent='载入失败，请使用支持 WebGL 2 的浏览器并开启硬件加速。'});
