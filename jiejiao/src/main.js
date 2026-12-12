import {Timer,Vector3} from 'three';
import {Volume2,VolumeX,Trophy,MapPinned,MapPin,Maximize,Gamepad2,ChevronsRight,Route,ArrowLeftRight,Pause,FlagTriangleRight,X} from 'lucide';
import {Sound} from './sound.js';
import {Tour,dub,subTick,silence} from './tour.js';
import {dialects,voiceTypes} from './dialect.js';
import {cities,byId} from './cities.js';
import {localIcon} from './localIcons.js';
import {Race,garageFor,items,prizes} from './race.js';
import {frame,clamp,L,sector,distance,active} from './track.js';
import {View} from './render.js';
import {itemIcon} from './icons.js';

const $=id=>document.getElementById(id);
const svg=data=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linealign="center" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+data.map(([tag,attrs])=>'<'+tag+' '+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>';
const icons={cup:Trophy,map:MapPinned,pin:MapPin,sound:Volume2,pad:Gamepad2,go:ChevronsRight,route:Route,swap:ArrowLeftRight,pause:Pause,flag:FlagTriangleRight,close:X,full:Maximize};
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=svg(icons[el.dataset.icon]));
const get=(k,def)=>{try{return JSON.parse(localStorage.getItem('jf-v1-'+k))??def}catch{return def}};
const set=(k,v)=>{try{localStorage.setItem('jf-v1-'+k,JSON.stringify(v))}catch{}};
const fmt=t=>{let cs=Math.floor(t*100);return [Math.floor(cs/6000),Math.floor(cs/100)%60,cs%100].map(n=>String(n).padStart(2,'0')).join(':').replace(/:(\d\d)$/,'.$1')};
const touch=matchMedia('(pointer: coarse)').matches;
let view,mode='loading',selected=0,course=0,game,count=0,prior='menu',message=0,art='',muted=get('mute',false),auto=get('auto',touch),cursor=null;
let voiceCount=0,tipTimer;
function previewVoice(){
 if(muted)volume(true);
 const j=[0,3,4,1,2][voiceCount++%5],[words,translation]=dialects[city.id][j];
 $('voiceTip').innerHTML='<b>'+voiceTypes[city.id]+'配音</b>　'+words+'<div>'+translation+'</div>';
 $('voiceTip').hidden=false;
 clearTimeout(tipTimer);tipTimer=setTimeout(()=>$('voiceTip').hidden=true,3400);
 dub(city,j,true,true);
}
let tour,city=cities[0],cars=garageFor(city),speech=get('dialect',true),quipIndex=0;
const scoreKey=c=>'time'+(c.id==='wh'?'':c.id)+course;
const loud=(i)=>{if(speech)dub(city,i,!muted)};
const jokes=[
 ['慢点，瓜会晕！','不甜我再跑一圈！','我这瓜有保险！'],
 ['我去接孙子！','买完菜再超你！','小车好停车！'],
 ['这路限速多少？','我就蹭个尾气！','刚洗的车啊！'],
 ['今天全员体检！','血压稳住！','别追，挂号去！'],
 ['要拖一段吗？','上车，算你半价！','前面谁抛锚了？'],
 ['一车都是早餐！','我赶着送包子！','后排别嗑瓜子！']
];
let speaker=null,sayUntil=0,chatter=0,warning=0;
function talk(r,words){
 if(!r||r.player||r.finish)return;
 speaker=r;sayUntil=game.time+1.75;chatter=game.time+5.7;
 $('quip').textContent=words;
}
function chatterUpdate(){
 const p=game.p,now=game.time;
 const gap=r=>distance(r.d,p.d)*(keys.has('KeyC')?-1:1);
 if(chatter<=now){
  const q=game.entries.find(e=>!e.player&&!e.finish&&gap(e)>5&&gap(e)<28);
  if(q){
   const n=quipIndex++%3;
   if(n!==2&&speech){talk(q,dialects[city.id][3+n][0]);loud(3+n)}
   else talk(q,q.car.local?city.quip:jokes[q.car.i][Math.floor(Math.random()*3)]);
  }
 }
 const show=speaker&&sayUntil>now&&gap(speaker)>1.7&&gap(speaker)<40&&!speaker.finish;
 $('quip').hidden=!show;
 if(show){
  const car=view.drivers[speaker.i].g;
  const v=new Vector3(0,speaker.car.height+.33+speaker.y,0);
  v.applyMatrix4(car.matrixWorld).project(view.cam);
  if(v.z>1||v.y>.62||Math.abs(v.x)>.85)$('quip').hidden=true;
  else{ $('quip').style.left=(v.x+1)*50+'%';$('quip').style.top=(1-v.y)*50+'%' }
 }
 if(p.v>8&&warning<now&&game.melons.some(m=>!m.cool&&distance(m.d,p.d)>31&&distance(m.d,p.d)<45)){
  warning=now+3.6;if(message<=0)toast('前方有'+city.prop+'，绕开或加速撞碎！',1.16);
 }
}
const sound=new Sound(),keys=new Set(),timer=new Timer();
const courses=[['正向 · 2 圈',1,2],['逆向 · 2 圈',-1,2],['正向 · 1 圈',1,1],['逆向 · 1 圈',-1,1]];
function visit(c){
 voiceCount=0;city=c;set('city',city.id);view.switchCity(city.id);cars=garageFor(city);drawGarage();
 selected=0;cycle(0);rebuildMap();home();
}
function atlas(){
 keys.clear();cursor=null;silence();modeTo('atlas');
 tour.refresh(city);$('atlas').scrollTop=0;
}
function drawGarage(){
 $('garage').replaceChildren();
 $('placeName').textContent=city.name;
 $('specialInfo').innerHTML=localIcon(city.id)+'<span><b>'+city.item[0]+'</b>　'+city.item[1]+'</span>';
 cars.forEach((c,i)=>{
  const b=document.createElement('button');b.className='choice';
  b.innerHTML='<img draggable="false" alt="" src="'+view.thumbs[c.i]+'"><span>'+c.name+'</span>';
  b.onclick=()=>{select(i);b.blur()};$('garage').append(b);
 });
}
function modeTo(next){
 $('voiceTip').hidden=true;mode=next;document.body.dataset.mode=next;
 $('atlas').hidden=mode!=='atlas';
 if(['help','paused','result','menu','countdown'].includes(mode))silence();
 $('loading').hidden=mode!=='loading';$('home').hidden=!['menu','help'].includes(mode);
 $('modal').hidden=!['paused','help','result'].includes(mode);
 $('hud').hidden=['loading','atlas','menu','help','result'].includes(mode);
 if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
}
function volume(toggle=false){
 if(toggle){muted=!muted;set('mute',muted)}
 if(muted)silence();$('atlasSound').innerHTML=svg(muted?VolumeX:Volume2);sound.mute(muted);$('vol').innerHTML=svg(muted?VolumeX:Volume2);$('vol').title=muted?'开启声音 (M)':'静音 (M)';
 if($('mutebtn'))$('mutebtn').textContent=muted?'声音关':'声音开';
}
function select(i,announce=true){
 selected=(i+cars.length)%cars.length;const c=cars[selected];view.show(c.i);
 if(announce)sound.event('select');
 $('carName').textContent=c.name;$('carNo').textContent='0'+(selected+1);$('bio').textContent=c.tip;
 document.querySelectorAll('.choice').forEach((e,j)=>{e.classList.toggle('chosen',selected===j);e.setAttribute('aria-pressed',String(selected===j))});
 const values=[(c.top-24)*.78,c.accel*.5,c.grip*11-5.7];
 $('stats').innerHTML=['极速','加速','操控'].map((s,j)=>'<div class="stat"><div><b>'+s[0]+'</b><b>'+s[1]+'</b></div><span>'+Array.from({length:8},(_,i)=>'<i class="'+(i<Math.round(values[j])?'hot':'')+'"></i>').join('')+'</span></div>').join('');
}
function cycle(advance=1){
 course=(course+advance+courses.length)%courses.length;$('tracklabel').textContent=city.title+' · '+courses[course][0];
 if(advance)sound.event('select');
}
function home(){
 keys.clear();modeTo('menu');select(selected,false);sound.event('select');cursor=null;
}
function start(){
 keys.clear();cursor=null;sound.unlock();
 const [,dir,laps]=courses[course];game=new Race(cars[selected].i,dir,laps);
 view.ready(game);modeTo('countdown');count=3;message=0;art=null;
 speaker=null;sayUntil=0;chatter=2.94;warning=0;quipIndex=0;
 $('gas').hidden=auto;
 $('counter').textContent='3';$('notice').textContent='';sound.event('tick');
 $('instructions').innerHTML=(auto?'自动油门　':'<kbd>W</kbd> 加速　')+'<kbd>A</kbd> <kbd>D</kbd> 转向　<kbd>Shift</kbd> 漂移　<kbd>空格</kbd> 道具';
}
function overlay(title,body,buttons){
 $('mTitle').textContent=title;$('content').innerHTML=body;
 $('buttons').replaceChildren();
 buttons.forEach(([txt,fn],i)=>{
  let b=document.createElement('button');b.textContent=txt;b.onclick=fn;
  if(i===buttons.length-1)b.className='primary';$('buttons').append(b);
 });
 $('modal').querySelector('article').scrollTop=0;
 $('close').hidden=mode==='result';
}
function options(){
 const div=document.createElement('div');div.className='options';div.innerHTML='<button id="mutebtn"></button><button id="auto"></button><button id="stable"></button><button id="dialect"></button>';$('content').append(div);
 const refresh=()=>{
  volume();$('gas').hidden=auto;$('dialect').textContent=speech?'乡音开':'乡音关';$('stable').textContent=view.reduced?'稳定镜头':'动态镜头';$('auto').textContent=auto?'自动油门':'手动油门';
 };
 refresh();
 $('dialect').onclick=()=>{speech=!speech;set('dialect',speech);refresh()};
 $('mutebtn').onclick=()=>volume(true);
 $('auto').onclick=()=>{auto=!auto;set('auto',auto);refresh()};
 $('stable').onclick=()=>{view.reduced=!view.reduced;set('stable',view.reduced);refresh()};
}
function help(){
 modeTo('help');
 overlay(city.name+'跑法','<div class="keygrid"><span><kbd>W</kbd> <kbd>S</kbd> 加速 / 刹车</span><span><kbd>A</kbd> <kbd>D</kbd> 左右转向</span><span><kbd>Shift</kbd> 漂移蓄力</span><span><kbd>空格</kbd> 使用道具</span><span><kbd>H</kbd> 鸣笛　<kbd>C</kbd> 后视</span><span><kbd>Esc</kbd> 暂停 / 继续</span></div>'+
 '<p class="caption">方向键也能开车。入弯时按住漂移和方向，攒出蓝色或橙色火花后松开漂移就能加速。压蓝色箭头冲刺，压橙色坡道飞跃。第一次拾取或撞金箱必得当地道具。</p>'+
 '<div class="catalog">'+[[city.id,city.item],...Object.entries(items)].map(([id,[a,b]])=>'<div>'+(id===city.id?localIcon(id):itemIcon(id))+'<span><b>'+a+'</b>'+b+'</span></div>').join('')+'</div>',
 [['返回选车',home],['开始比赛',start]]);
 options();
}
function pause(){
 if(mode==='paused'){resume();return}
 if(!['countdown','race'].includes(mode))return;
 prior=mode;modeTo('paused');keys.clear();
 overlay('暂停一下','<p>'+city.name+' · '+courses[course][0]+'　 / 　 '+game.p.car.name+'　 · 　第 '+game.p.rank+' 名</p><p class="caption">按住 Shift 和方向键漂移，松开 Shift 提速。空格用道具，C 看后方，H 鸣笛。</p>',[['回车库',home],['重新开赛',start],['继续比赛',resume]]);
 options();sound.update(0,{mode:'paused'});
}
function resume(){keys.clear();modeTo(prior);timer.reset()}
function finish(){
 modeTo('result');const p=game.p,key=scoreKey(city),best=get(key,0);
 const record=best===0||best>p.finish;
 if(record)set(key,p.finish);
 if(p.rank===1)set('crowns',[...new Set([...get('crowns',[]),city.id])]);
 sound.event(p.rank===1?'win':'finish');
 overlay(p.rank===1?'冠军！今天免单！':'冲线！第 '+p.rank+' 名',
  '<div>'+city.name+' · '+courses[course][0]+'　　'+(record?'<b>个人新纪录</b>':'最佳　'+fmt(best))+'</div>'+
  game.sorted.map((r,i)=>'<div class="row '+(r.player?'mine':'')+'"><strong>0'+(i+1)+'</strong><span>'+r.car.name+'　'+(r.player?'你':r.car.driver)+'</span><span>'+(r.finish?fmt(r.finish):'还差 '+Math.ceil(game.goal-r.d)+' 米')+'</span></div>').join('')+
  '<p>漂移加速 <b>'+p.drifts+'</b> 次　道具 <b>'+p.used+'</b> 件　捣乱成功 <b>'+p.hits+'</b> 次</p>',
  [['换城市',atlas],['回车库',home],['再跑一场',start]]);
}
function use(){
 if(mode!=='race')return;
 if(!game.p.item)toast('撞问号箱，领个惊喜！',1);
 else game.use();
}
function toast(t,sec=1.32){
 $('notice').textContent=t;message=sec;
}
function event(e){
 view.feedback(e);
 if(e.r.player){
  if(e.type==='power'){loud(1);sound.event('shield')}
  if(e.type==='beat')sound.event('jump');
  if(e.type==='hit')loud(2);
  if(!['finish','pulp','power','beat'].includes(e.type))sound.event(e.type==='horn'&&e.wave?'dance':e.type==='smash'?'bump':e.type);
  if(e.msg)toast(e.msg);
 }else if(e.type==='hit'&&e.by.player){
  sound.event('hit');toast('命中 '+e.r.car.driver+'！');
  talk(e.r,({shoe:'谁的拖鞋？',flour:'我成了个包子！',dance:'别放了，会跳！',rind:'瓜皮也算路费？'})[e.kind]||'哎哟！');
 }else if(e.wave&&Math.abs(distance(e.r.d,game.p.d))<24)sound.event('dance');
}
const map=$('map').getContext('2d');
let mapPath;
const toMap=p=>active.mapPos(p);
function rebuildMap(){
 mapPath=new Path2D();
 for(const p of active.coords)mapPath.lineTo(...toMap(p));
 mapPath.closePath();
}
function minimap(){
 map.clearRect(0,0,380,340);map.lineJoin='round';
 map.lineWidth=20;map.strokeStyle='#0b1f36df';map.stroke(mapPath);
 map.lineWidth=9;map.strokeStyle='#f4f9ff';map.stroke(mapPath);
 let [x,z]=toMap(frame(0));map.fillStyle='#0a1f31';map.fillRect(x-16,z-4,32,8);
 for(let i=game.entries.length-1;i>=0;i--){
  const r=game.entries[i],f=frame(r.d,0,game.dir),[x,z]=toMap(f);
  map.save();map.translate(x,z);map.beginPath();
  if(!i){map.rotate(-f.yaw);map.moveTo(0,-19);map.lineTo(15,13);map.lineTo(0,8);map.lineTo(-15,13);map.closePath()}
  else map.arc(0,0,8,0,Math.PI*2);
  map.fillStyle=i?r.car.color:'#ffda13';map.fill();map.lineWidth=i?3:5;map.strokeStyle='#06152f';map.stroke();map.restore();
 }
}
function hud(dt){
 const p=game.p;
 $('rank').textContent=p.rank;$('round').textContent=p.lap+' / '+game.laps+' 圈';
 $('timer').textContent=fmt(game.time);
 $('area').textContent=city.name+' · '+sector(p.d,game.dir);$('speed').textContent=Math.round(p.v*3.6);
 let bar=$('charger').firstElementChild;
 bar.style.width=clamp((p.drift?p.charge/1.65:p.v/45)*100,0,100)+'%';
 bar.style.background=p.drift?p.charge>1.3?'#ff833b':'#43edff':'#ffdb33';
 $('status').textContent=p.stun?'打滑中！':p.rush?'外卖催单':p.drift?(p.charge>.57?'松开提速':'蓄力中'):p.boost?'加速中':p.shield?'雨衣 '+Math.ceil(p.shield)+'s':'';
 const id=p.roll>0?Object.keys(items)[Math.floor(game.time*18)%8]:p.item||'box';
 if(id!==art||$('itemart').dataset.rolling!==String(!!p.roll)){
  art=id;$('itemart').innerHTML=id===city.id?localIcon(id):itemIcon(id);$('itemart').className=p.item?'loaded':'empty';
  $('itemart').dataset.rolling=String(!!p.roll);
  $('itemname').textContent=p.roll?'拆箱中…':p.item?prizes[p.item][0]:'等待拾取';
  $('effect').textContent=!p.roll&&p.item?(touch?'点按':'空格')+' · '+prizes[p.item][1]:'';
 }
 let bend=frame(p.d+Math.max(15,p.v*.9),0,game.dir).curve;
 $('turn').textContent=Math.abs(bend)>.016&&p.v>12?(bend>0?'右弯  ❯❯':'❮❮  左弯'):'';
 $('instructions').hidden=game.time>4;
 $('flour').style.opacity=clamp(p.flour,0,1);$('streaks').style.opacity=!view.reduced&&p.boost?.75:0;
 if((message-=dt)<=0)$('notice').textContent='';
 const status=p.iced?'冰面打滑':p.anchor?'面条缠住了':p.flash?'抓拍减速':p.nap?'困得很':p.tea?'醒神护体':p.glide?'乘风滑翔':p.trail?'冰棍滑道':'';
  $('debuff').hidden=!status;
  if(status)$('debuff').innerHTML=localIcon(city.id)+'<span>'+status+'</span>';
  if(p.flash)$('flour').style.opacity=.65*Math.min(p.flash,1);
  minimap();chatterUpdate();subTick(dt);
}
function loop(){
 timer.update();const dt=clamp(timer.getDelta(),0,.12);
 if(mode==='menu')view.showroom(dt);
 else if(mode==='race'||mode==='countdown'){
  if(mode==='countdown'){
   let old=Math.ceil(count);count-=dt;
   if(count<=0){modeTo('race');$('counter').textContent='GO!';sound.event('go');loud(0)}
   else if(old!==Math.ceil(count)){sound.event('tick');$('counter').textContent=Math.ceil(count)}
  }else{
   const on=(...list)=>list.some(k=>keys.has(k));
   const input={gas:auto||on('ArrowUp','KeyW'),brake:on('ArrowDown','KeyS'),
    steer:+on('ArrowRight','KeyD')-on('ArrowLeft','KeyA'),drift:on('ShiftLeft','ShiftRight')};
   const n=Math.max(1,Math.ceil(dt*90));
   for(let i=0;i<n;i++)game.step(dt/n,input);
   if(game.time>.68)$('counter').textContent='';
   game.events.forEach(event);game.events.length=0;
  }
  view.draw(game,dt,mode,keys.has('KeyC'));hud(dt);
  if(game.p.finish)finish();
 }
 let p=game?.p;
 sound.update(dt,{speed:p?.v||0,vehicle:cars[selected].engine||cars[selected].id,boost:!!p?.boost,drift:!!p?.drift,mode:['help','atlas'].includes(mode)?'menu':mode});
}
function fullscreen(){
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});
}
function bind(){
 $('localVoice').onclick=previewVoice;$('maps').onclick=atlas;$('atlasSound').onclick=()=>volume(true);
 $('start').onclick=start;$('course').onclick=()=>cycle();$('pause').onclick=pause;
 $('help').onclick=help;$('vol').onclick=()=>volume(true);$('full').onclick=fullscreen;
 $('close').onclick=()=>mode==='paused'?resume():home();$('item').onclick=use;
 addEventListener('keydown',e=>{
  if(mode==='loading'||e.ctrlKey||e.altKey||e.metaKey)return;
  const k=e.code;
  if(k==='Enter'&&document.activeElement?.tagName==='BUTTON')return;
  if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k))e.preventDefault();
  if(e.repeat)return;
  sound.unlock();keys.add(k);
  if(k==='KeyM')volume(true);
  if(k==='KeyF')fullscreen();
  if(mode==='atlas'){
   if(k==='Escape')home();else tour.key(k);
  }else if(mode==='menu'){
   if(k==='KeyG'||k==='Escape')atlas();
   else if(k==='Enter'||k==='Space')start();
   else if(k==='KeyV')previewVoice();
   else if(k==='ArrowLeft'||k==='KeyA')select(selected-1);
   else if(k==='ArrowRight'||k==='KeyD')select(selected+1);
   else if(k==='ArrowUp'||k==='ArrowDown'||k==='KeyT')cycle(k==='ArrowUp'?-1:1);
   else if(k==='KeyH'||k==='F1'){e.preventDefault();help()}
  }else if(mode==='result'){if(k==='Enter')start();if(k==='Escape')home()}
  else if(mode==='help'){if(['Escape','KeyH'].includes(k))home();if(k==='Enter')start()}
  else if(k==='Escape'||k==='KeyP')pause();
  else if(mode==='paused'){if(k==='Enter')resume();if(k==='KeyR')start()}
  else if(mode==='race'){if(k==='Space'||k==='KeyE')use();if(k==='KeyH')game.toot()}
 });
 addEventListener('keyup',e=>keys.delete(e.code));
 addEventListener('blur',()=>{keys.clear();if(mode==='race'||mode==='countdown')pause()});
 addEventListener('resize',()=>{view.resize();if(mode==='help')view.showroom(0);else if(['paused','result'].includes(mode))view.draw(game,0,mode)});
 addEventListener('pointerdown',()=>sound.unlock(),{capture:true});
 const c=$('world');
 c.onpointerdown=e=>{if(mode==='menu'){cursor=[e.clientX,view.orbit];c.setPointerCapture(e.pointerId)}};
 c.onpointermove=e=>{if(cursor&&mode==='menu')view.orbit=cursor[1]+(e.clientX-cursor[0])*.011};
 c.onpointerup=c.onpointercancel=()=>cursor=null;
 for(const b of document.querySelectorAll('[data-key]')){
  const key=b.dataset.key;
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(key);b.classList.add('down');if(key==='Space')use()};
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{b.classList.remove('down');keys.delete(key)};
 }
}
async function init(){
 await document.fonts.load('900 32px Heavy');
 view=new View($('world'));view.reduced=get('stable',matchMedia('(prefers-reduced-motion: reduce)').matches);
 $('loadtext').textContent='正在布置十城赛道…';await view.init();
 tour=new Tour(view,{enter:visit,get,cup:svg(Trophy),record:c=>{
  const best=get(scoreKey(c),null);return best?courses[course][0]+' '+fmt(best):'';
 },play:(c,i)=>{if(muted)volume(true);dub(c,i,true,true)}});
 const testing=location.hash==='#check';
 const requested=new URLSearchParams(location.search).get('city');
 const direct=cities.find(c=>c.id===requested);
 const saved=get('city','wh'),last=cities.find(c=>c.id===saved);
 volume();bind();visit(testing?cities[0]:(direct||last||cities[0]));
 if(!testing&&!direct)atlas();
 timer.connect(document);timer.reset();
 if(location.hash==='#check')window.debugRace={view,get game(){return game},get mode(){return mode},start,select,cycle,pause,home,hud,get frame(){return frame},finish,get L(){return L},get track(){return active},visit:id=>visit(byId[id]),atlas};
 view.ren.setAnimationLoop(loop);
}
init().catch(err=>{console.error(err);$('loadtext').textContent='加载失败，请在启用硬件加速的 Chrome 或 Edge 中打开。'+err.message});
