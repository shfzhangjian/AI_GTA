import {originLabel} from './imagery.js';
import {Strategy} from './strategy.js';
import {income} from './support.js';
import {PowerBar} from './powerbar.js';
import {FIELD,STEP,TYPES,FACTIONS,roster,unitName,seaNames,makeField,newMatch,tick,command,snapshot,buildable,markerLetter,pointNames} from './simulation.js';
import {FieldView} from './pilot.js';
import {Overlay} from './overlay.js';
import {icon} from './icons.js';

const $=id=>document.getElementById(id);
const icons={destroyer:'ship',carrier:'layers',cutter:'navigation',ranger:'users',crawler:'tank',wing:'plane'};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const mobile=e=>TYPES[e.type].speed;
const clock=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0');

const teams=['青队','橙队'];
const allControls=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyQ','KeyE','ShiftLeft','ShiftRight'];
function button(label,action,symbol){
  const node=document.createElement('button');
  if(symbol)node.innerHTML=icon(symbol,15);
  node.append(document.createTextNode(label));
  node.onclick=action;return node;
}
function bindHold(button,callback){
  button.onpointerdown=e=>{e.stopPropagation();button.setPointerCapture(e.pointerId);callback(true);};
  button.onpointerup=button.onpointercancel=()=>callback(false);
}
class AudioFeedback {
  muted=false;
  start(){
    if(!window.AudioContext||navigator.userActivation?.hasBeenActive===false)return;
    this.ctx??=new AudioContext();
    this.ctx.resume().catch(()=>{});
  }
  texture(ms,level,frequency,pan=0){
    const ctx=this.ctx;
    if(!ctx||this.muted||document.hidden||ctx.state!=='running')return;
    if(!this.noise){
      this.noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
      const raw=this.noise.getChannelData(0);
      for(let i=0;i<raw.length;i++)raw[i]=Math.random()*2-1;
    }
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),panner=ctx.createStereoPanner();
    const t=ctx.currentTime,end=t+ms*.001;
    src.buffer=this.noise;
    panner.pan.value=clamp(pan,-1,1);
    filter.type='lowpass';filter.frequency.setValueAtTime(frequency,t);filter.frequency.exponentialRampToValueAtTime(frequency*.26,end);
    gain.gain.setValueAtTime(.0001,t);
    gain.gain.linearRampToValueAtTime(level,t+.009);gain.gain.exponentialRampToValueAtTime(.0001,end);
    src.connect(filter).connect(gain).connect(panner).connect(ctx.destination);
    src.start(t,Math.random()*.5);src.stop(end);
  }
  tone(hz=585,length=.092,level=.045,end=315){
    if(!this.ctx||this.muted||document.hidden||this.ctx.state!=='running')return;
    const ctx=this.ctx,t=ctx.currentTime;
    const osc=ctx.createOscillator(),amp=ctx.createGain();
    osc.type='triangle';osc.frequency.setValueAtTime(hz,t);
    osc.frequency.exponentialRampToValueAtTime(end,t+length);
    amp.gain.setValueAtTime(level,t);amp.gain.exponentialRampToValueAtTime(.0001,t+length);
    osc.connect(amp).connect(ctx.destination);osc.start(t);osc.stop(t+length);
  }
}
export class Battle{
  constructor(ui){
    this.ui=ui;this.canvas=$('battle-map');this.keys=new Set();
    this.open=false;this.selected=new Set();this.audio=new AudioFeedback();
    this.bind();
  }
  begin(site,match=null,global=false){
    if(this.open)this.end(false);
    this.global=false;
    this.field=makeField(site);this.sea=this.field.site.naval;
    this.kinds=roster(this.sea);this.names=this.field.biome?(this.sea?['北海标','中海标','南海标']:['北站','中站','南站']):this.sea?seaNames:pointNames;
    this.label=type=>unitName(type,this.sea);
    this.lens=null;this.pendingLens=null;
    $('battle').classList.remove('watching');$('camera-strip').hidden=true;
    this.powerBar=new PowerBar(this);
    this.remote=!!match;this.site=site;this.team=match?.team??0;
    this.local=match?null:newMatch(site);
    this.state=match?.state??snapshot(this.local,this.team);
    this.open=true;this.selected.clear();this.keys.clear();
    this.preview=this.pending=this.hover=this.pointer=this.drag=null;
    this.lastPilot=this.elapsed=this.lastHud=this.hurtUntil=this.hitUntil=0;
    this.reported=this.paused=false;this.summary=null;this.orderMarker=null;
    this.mode=this.sea?'train':'build';this.carrierId=null;this.factoryId=null;this.groups=new Map();this.pulseIds=new Set();
    this.logs=[];this.lastState=null;this.pilotId=null;this.clearInput();
    $('battle').classList.toggle('naval',this.sea);
    document.body.classList.add('war');
    $('atlas').hidden=true;$('timebar').hidden=true;$('battle').hidden=false;
    $('match-result').hidden=true;$('pilot-ui').hidden=true;
    $('battle').style.setProperty('--ally',FACTIONS[this.team]);
    $('battle').style.setProperty('--foe',FACTIONS[1-this.team]);
    $('battle-mode').textContent=(match?'联机 · '+match.code:'AI 对战')+'  /  '+teams[this.team];
    const terrainName={ocean:'群岛海战',temperate:'丘陵河谷',desert:'赤沙峡谷',tundra:'雪松山口',pelagic:'离岸群岛'};
    $('battle-name').textContent=site.name+' · '+(this.field.biome?this.field.biome+(this.sea?'海战':'战场'):terrainName[this.field.climate]);
    $('terrain-credit').hidden=!site.source?.startsWith('s2');
    $('scene-source').textContent=(this.field.adjusted?'模拟水位 · ':'')+(site.source?.startsWith('s2')?'EOX · ':'')+originLabel(site)+' ↗';
    $('battle-pause').hidden=this.remote;
    $('battle-pause').innerHTML=icon('pause');
    $('battle-sound').innerHTML=icon(this.audio.muted?'mute':'sound');
    $('battle-map').style.cursor='default';
    try{
      this.view=new FieldView($('terrain-view'),this.field,this.team,this.state);
    }catch(error){
      console.error(error);this.end();this.ui.error('当前浏览器无法创建 3D 战场，请启用 WebGL 2 后重试。');return;
    }
    this.overlay=new Overlay(this.canvas,$('mini-map'),this.field);
    $('capture-tabs').replaceChildren(...this.state.points.map((p,i)=>{
      const control=button(markerLetter(p.id),()=>{if(this.global)this.switchView(false);this.endWatch();this.view.go(p);});
      control.title='定位'+this.names[i];return control;
    }));
    for(let i=0;i<this.kinds.length;i++)this.groups.set(i+1,this.own().filter(e=>e.type===this.kinds[i]).map(e=>e.id));
    this.select(this.groups.get(1));
    this.note(this.sea?'舰船驻守 4 秒夺点，控制两处开始计分':'地面部队驻守 4 秒夺点，控制两处开始计分',5);
    this.audio.start();this.audio.tone(315,.28,.065,840);
    this.localName=$('battle-name').textContent;
    this.hud();this.canvas.focus({preventScroll:true});
    if(global)this.switchView(true);
  }
  switchView(global){
    if(!this.open||this.paused||this.reported||this.global===global)return;
    if(global&&!this.ui.globe.renderer){this.note('地球渲染不可用');return;}
    this.endWatch();this.releasePilot();this.powerBar.closeChoice();this.clearInput();
    this.preview=this.pending=this.pendingLens=this.drag=null;
    if(!this.send({kind:'view',mode:global?'global':'local'}))return;
    this.global=global;this.noteUntil=0;this.summary=null;
    $('battle').classList.toggle('world-mode',global);
    $('battle-name').textContent=global?'全球战略 · 地球视角':this.localName;
    if(global){
      this.strategy??=new Strategy(this);
      this.strategy.enter();
    }else{
      this.strategy.leave();
      this.canvas.style.cursor='default';
      this.canvas.focus({preventScroll:true});
    }
    this.audio.tone(global?310:620,.22,.05,global?620:310);
    this.hud();
  }
  end(sendLeave=true){
    if(!this.open)return;
    if(this.global){
      this.strategy.leave();this.global=false;
      $('battle').classList.remove('world-mode');
    }
    this.endWatch();this.releasePilot();this.view?.dispose();this.view=null;
    if(sendLeave&&this.remote)this.ui.leaveRoom();
    this.open=false;$('battle').hidden=true;$('atlas').hidden=false;$('timebar').hidden=false;
    document.body.classList.remove('war');this.clearInput();this.ui.globe.size();
  }
  own(){return this.state.entities.filter(u=>u.team===this.team);}
  current(){return this.own().filter(u=>this.selected.has(u.id));}
  apply(state){if(this.open&&this.remote)this.state=state;}
  note(text,seconds=2.4){
    if(this.global){this.strategy.notice(text);return;}
    this.noteUntil=performance.now()+seconds*1000;
    $('battle-notice').textContent=text;$('battle-notice').hidden=false;
  }
  event(text,color){
    this.logs.push({text,color,until:performance.now()+4150});
    if(this.logs.length>3)this.logs.shift();
  }
  send(data,silent=false){
    if(this.state.winner!==null||this.paused)return false;
    if(this.remote)this.ui.sendRoom({kind:'command',command:data});
    else if(!command(this.local,this.team,data)){
      if(!silent)this.note('当前指令不可用，请检查位置和资源');
      return false;
    }
    return true;
  }
  select(ids,focus=false){

    this.selected=new Set(ids);
    const units=this.current();
    if(focus&&units.length)this.view.go(units[0]);
    this.pending=this.preview=null;
    this.canvas.style.cursor='default';
    if(units.length===1&&units[0].type==='carrier'){
      this.carrierId=units[0].id;this.mode='train';
    }
    if(units.length===1&&['factory','outpost'].includes(units[0].type)){
      this.factoryId=units[0].id;this.mode='train';
    }
    this.summary=null;
    this.hud();
  }
  group(index,save){
    const ids=this.current().filter(mobile).map(e=>e.id);
    if(save&&ids.length){
      this.groups.set(index,ids);this.note('已保存编队 '+index);this.summary=null;
    }else{
      const members=this.own().filter(e=>this.groups.get(index)?.includes(e.id));
      if(!members.length){this.note('选中部队后，按 Ctrl + '+index+' 保存编队');return;}
      this.select(members.map(e=>e.id),true);
    }
    this.audio.tone();
  }
  changeGroupHud(){
    const buttons=[];
    for(let index=1;index<=4;index++){
      const ids=this.groups.get(index)||[];
      const own=this.own().filter(u=>ids.includes(u.id));
      if(!own.length&&index===4)continue;
      const type=own[0]?.type;
      const label=own.every(u=>u.type===type)&&type?{destroyer:'驱逐舰',carrier:'航母',cutter:'巡逻艇',ranger:'步兵组',crawler:'装甲组',wing:'飞行组'}[type]:'编队';
      const key=button('',()=>this.group(index,false));
      key.innerHTML='<kbd>'+index+'</kbd>'+icon(icons[type]||'users')+'<span>'+label+'</span><b>'+own.length+'</b>';
      key.title='选择编队 '+index+' · Ctrl + '+index+' 重新编组';
      key.disabled=!own.length;
      key.classList.toggle('active',own.length===this.selected.size&&own.every(e=>this.selected.has(e.id)));
      buttons.push(key);
    }
    const all=this.own().filter(mobile);
    const selectAll=button('全选',()=>this.select(all.map(e=>e.id),true),'scan');
    buttons.push(selectAll);
    $('squads').replaceChildren(...buttons);
  }
  factory(type){
    const air=this.sea&&type==='wing';
    const factories=this.own().filter(e=>!e.build&&(air?e.type==='carrier':['factory','outpost'].includes(e.type)));
    return factories.find(e=>e.id===(air?this.carrierId:this.factoryId))||factories[0];
  }
  selectionHud(){
    this.changeGroupHud();
    const units=this.current(),single=units[0],count=units.length;
    const type=single?.type||'hq',name=count>1?(units.every(u=>u.type===type)?(type==='ranger'?'步兵小队':this.label(type)+'编队'):'混合编队'):single?this.label(type):'战术指挥';
    const selected=$('selection'),orders=$('orders'),build=$('build-menu');
    selected.innerHTML='<img alt=""><div><small></small><strong></strong><i></i><span></span></div>';
    selected.querySelector('img').src=this.view.portraits[type];
    selected.querySelector('strong').textContent=name;
    orders.replaceChildren();build.replaceChildren();
    if(units.some(mobile)){
      for(const [label,kind,symbol] of [['移动','move','navigation'],['推进','advance','advance'],['停驻','stop','stop'],['撤回','recall','cross']]){
        const key=button(label,()=>{
          this.preview=null;
          if(kind==='stop'||kind==='recall'){
            this.send({kind,ids:[...this.selected]});this.pending=null;
            this.note(kind==='recall'?'返回基地恢复状态':'已停止行进，原地警戒');
          }else{
            this.pending=this.pending===kind?null:kind;
            if(this.pending)this.note(kind==='advance'?'点选推进位置，遇敌时停下交战':'点选移动位置');
          }
          this.canvas.style.cursor=this.pending?'crosshair':'default';
          this.audio.tone();this.summary=null;this.hud();
        },symbol);
        key.classList.toggle('active',this.pending===kind);
        orders.append(key);
      }
      const pilot=button('第一视角 ',()=>this.pilotStart(),'target');
      const code=document.createElement('kbd');code.textContent='F';pilot.append(code);
      pilot.className='takeover';orders.append(pilot);
    }else{
      orders.append(button('选择部队',()=>this.select(this.own().filter(mobile).map(u=>u.id),true),'users'),
        button('定位基地',()=>{const hq=this.own().find(e=>e.type==='hq');if(hq)this.select([hq.id],true);},'flag'));
    }
    const tabs=$('build-tabs');
    tabs.replaceChildren(...[['建造','build'],['生产','train']].map(([label,mode])=>{
      const tab=button(label,()=>{
        this.mode=mode;this.pending=this.preview=null;this.summary=null;
        this.canvas.style.cursor='default';this.hud();
      });
      tab.classList.toggle('active',this.mode===mode);return tab;
    }),document.createElement('span'));
    for(const type of this.mode==='build'?['outpost','reactor','factory','relay']:this.kinds){
      const def=TYPES[type],key=button(this.label(type),()=>{
        if(def.building){
          this.preview=this.preview===type?null:type;this.pending=null;
          this.canvas.style.cursor=this.preview?'crosshair':'default';
          this.note(this.preview?'在基地或补给中继附近放置 · 绿色可建 · 右键取消':'已取消建造');
        }else{
          const factory=this.factory(type);
          if(!factory){this.note(this.sea&&type==='wing'?'请先生产航母':'请先建造'+this.label('factory'));return;}
          if(this.send({kind:'train',type,id:factory.id}))this.note(this.label(type)+' 已加入生产队列',1.4);
        }
        this.audio.tone();this.summary=null;this.hud();
      });
      key.dataset.type=type;key.classList.toggle('active',this.preview===type);
      const img=document.createElement('img');img.alt='';img.src=this.view.portraits[type];key.prepend(img);
      const price=document.createElement('b');price.textContent=def.cost;key.append(price);
      key.title=this.label(type)+(this.sea&&type==='wing'?' · 航母生产':'')+' · '+def.cost+' 物资 · '+def.build+' 秒';build.append(key);
    }
  }
  hud(){
    const {players,points,now}=this.state,player=players[this.team],own=this.own();
    $('resources').innerHTML=[['cube','物资',Math.floor(player.credits)],['bolt','可用电力',player.power],['users','部队',own.filter(mobile).length]].map(([symbol,title,n])=>
      '<span title="'+title+'">'+icon(symbol,15)+n+'</span>').join('');
    $('friendly-score').textContent=Math.min(100,Math.floor(player.score));
    $('hostile-score').textContent=Math.min(100,Math.floor(players[1-this.team].score));
    $('battle-time').textContent=clock(now);
    points.forEach((point,i)=>{
      const tab=$('capture-tabs').children[i];
      tab.style.setProperty('--owner',FACTIONS[point.owner]||'#fff3ce');
      tab.classList.toggle('contested',point.contested||point.charge>0);
    });
    const ids=new Set(own.map(u=>u.id));
    for(const id of this.selected)if(!ids.has(id))this.selected.delete(id);
    const units=this.current();
    const summary=[[...ids].join(','),[...this.selected].join(','),this.mode,this.preview,this.pending].join('|');
    if(this.summary!==summary){this.summary=summary;this.selectionHud();}
    const hp=units.reduce((s,u)=>s+u.hp,0),max=units.reduce((s,u)=>s+TYPES[u.type].hp,0);
    const desc=units[0],status={follow:'跟随中',advance:'推进中',move:'行进中',recall:'撤回补给',attack:'交战中'};
    let action=status[desc?.order]||(desc?.build?'建造中':'待命');
    if(units.some(u=>u.cover))action='掩护中';
    if(units.some(u=>u.suppressed))action='受压制';
    $('selection').querySelector('small').textContent=units.length?units.length+' 单位 · '+action:'未选中单位';
    $('selection').querySelector('i').style.setProperty('--hp',(max?hp/max*100:0)+'%');
    $('selection').querySelector('span').textContent=max?Math.ceil(hp)+' / '+max:'框选部队';
    const factory=this.factory(),train=this.mode==='train';
    const queue=f=>f?f.queue.length?f.queue.length+' · '+Math.ceil(f.queue[0].time)+'s':'0 / 5':'无';
    const carrier=this.sea&&this.factory('wing');
    const label=player.power<0?'电力不足':this.sea?'船厂 '+queue(factory)+'  航母 '+queue(carrier):!factory?'需要装配站':'队列 '+queue(factory);
    $('build-tabs').querySelector('span').textContent=train?label:'物资 +'+income(this.state,this.team).toFixed(1)+'/s';
    for(const b of $('build-menu').children){
      const producer=this.factory(b.dataset.type);
      b.disabled=player.credits<TYPES[b.dataset.type].cost||train&&(!producer||player.power<0||producer.queue.length>=5);
    }
    this.powerBar.update();
    $('flight-watch').hidden=!this.state.pulses.length;
    const unit=own.find(u=>u.id===this.pilotId);
    if(unit){
      const follow=$('follow-pilot');
      follow.hidden=!units.some(u=>u.id!==unit.id&&mobile(u));
      follow.classList.toggle('active',this.following);
      follow.setAttribute('aria-pressed',String(this.following));
      follow.querySelector('span').textContent=this.following?'停止跟随':'小队跟随';
      const info=$('pilot-info');
      info.innerHTML='<span>'+this.label(unit.type)+'</span><strong>'+Math.ceil(unit.hp)+'</strong><i></i><small></small>';
      info.style.setProperty('--hp',unit.hp/TYPES[unit.type].hp*100+'%');
      info.querySelector('small').textContent=unit.alt?'高度 '+unit.alt.toFixed(1)+'  ·  Q / E 升降':unit.type==='ranger'?({low:'蹲伏',run:'冲刺',walk:'步行'})[unit.stance]+'  ·  右键聚焦':TYPES[unit.type].ship?'舰桥视野  ·  右键聚焦':'装甲视野  ·  右键聚焦';
    }
    this.logs=this.logs.filter(row=>row.until>performance.now());
    $('combat-events').replaceChildren(...this.logs.map(row=>{
      const div=document.createElement('div');div.style.setProperty('--event',row.color);div.textContent=row.text;return div;
    }));
  }
  watch(info){
    if(this.paused||this.reported)return;
    if(this.pilotId)this.releasePilot();
    this.clearInput();this.pending=this.preview=null;
    this.lens={...info,distance:8,tilt:.38,turn:0,side:false,until:Infinity};
    $('camera-strip').hidden=false;$('battle').classList.add('watching');
    this.canvas.style.cursor='grab';this.summary=null;
    this.note('拖动环视 · 滚轮缩放 · Esc 返回指挥',2.3);
  }
  watchBase(){
    if(this.lens?.base){this.endWatch();return;}
    const buildings=this.own().filter(e=>TYPES[e.type].building);
    const focus=this.current().find(e=>TYPES[e.type].building)||buildings.findLast(e=>e.build)||buildings.find(e=>e.type==='hq');
    if(focus)this.watch({base:focus.id});
  }
  watchEvent(id){
    const m=this.state.pulses.find(e=>e.id===id)||this.state.pulses.at(-1);
    if(!m){this.note('当前没有可跟拍的投送');return;}
    if(this.lens?.event===m.id)this.endWatch();
    else this.watch({event:m.id});
  }
  endWatch(){
    if(!this.lens)return;
    this.lens=null;this.drag=null;this.noteUntil=0;
    $('camera-strip').hidden=true;$('battle').classList.remove('watching');this.canvas.style.cursor='default';
    this.clearInput();
  }
  pilotStart(unit=this.current().find(mobile)){
    if(this.lens||this.pilotId||!unit||!mobile(unit)||unit.team!==this.team||this.paused||this.state.winner!==null)return;
    this.following=false;this.stepAt=0;
    this.pilotId=unit.id;this.yaw=unit.yaw;this.pitch=unit.alt?-.39:TYPES[unit.type].ship?-.098:-.057;
    this.pending=this.preview=null;this.clearInput();
    $('battle').classList.add('piloting');$('pilot-ui').hidden=false;
    this.canvas.style.cursor='crosshair';
    const keys=[['KeyA','←'],['KeyW','↑'],['KeyS','↓'],['KeyD','→']];
    if(unit.alt)keys.push(['KeyQ','升'],['KeyE','降']);
    keys.push(['Fire','攻击']);
    $('pilot-touch').replaceChildren(...keys.map(([code,text])=>{
      const key=button(text,()=>{});key.dataset.key=code;
      bindHold(key,held=>held?this.keys.add(code):this.keys.delete(code));
      return key;
    }));

    this.note(matchMedia('(pointer:coarse)').matches?'拖动画面转向，按住方向键移动':'移动鼠标转向 · 左键攻击 · F 返回指挥',3.1);
    this.audio.tone(790,.19,.05,325);
    this.sendPilot();this.hud();
    this.canvas.focus({preventScroll:true});
  }
  toggleFollow(){
    if(!this.pilotId||this.paused)return;
    const ids=this.current().filter(u=>u.id!==this.pilotId&&mobile(u)).map(u=>u.id);
    if(!ids.length){this.note('在指挥视角选中多名队员后可启用跟随');return;}
    if(this.send({kind:this.following?'stop':'follow',ids,id:this.pilotId})){
      this.following=!this.following;
      this.note(this.following?ids.length+' 名队友正在跟随':'已停止跟随',1.8);
      this.audio.tone(510,.13,.05,this.following?820:270);
      this.hud();
    }
  }
  releasePilot(){
    if(!this.pilotId)return;
    this.send({kind:'release',id:this.pilotId},true);
    const unit=this.own().find(e=>e.id===this.pilotId);
    if(unit)this.view.go(unit);
    this.pilotId=null;
    this.clearInput();
    if(document.pointerLockElement===this.canvas)document.exitPointerLock?.();
    $('battle').classList.remove('piloting');$('pilot-ui').hidden=true;
    this.canvas.style.cursor='default';this.noteUntil=0;this.summary=null;this.hud();
  }
  sendPilot(){
    const held=(...keys)=>Number(keys.some(key=>this.keys.has(key)));
    this.send({kind:'pilot',id:this.pilotId,yaw:this.yaw,pitch:this.pitch,
      forward:held('KeyW','ArrowUp')-held('KeyS','ArrowDown'),strafe:held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),
      lift:held('KeyQ')-held('KeyE'),low:this.low,run:!!held('ShiftLeft','ShiftRight')&&!this.aiming,
      fire:this.firing||performance.now()<this.fireUntil||!!held('Space','Fire')},true);
  }
  clearInput(){
    this.keys.clear();this.fireUntil=0;this.firing=this.low=this.aiming=false;
    this.drag=this.lookTouch=null;
  }
  issue(p,enemy){
    if(!this.current().some(mobile)){this.note('先选择一支部队');return;}
    const kind=enemy?'attack':this.pending||'move';
    const ids=this.current().filter(mobile).map(u=>u.id);
    if(this.send({kind,x:p.x,y:p.y,ids,target:enemy?.id})){
      this.orderMarker={x:p.x,y:p.y,until:performance.now()+860,attack:kind!=='move'};
      this.audio.tone(kind==='move'?490:285);
    }
    this.pending=null;this.canvas.style.cursor='default';this.summary=null;
  }
  localPoint(e){
    const b=this.canvas.getBoundingClientRect();
    return {x:e.clientX-b.left,y:e.clientY-b.top};
  }
  world(p){return this.view.groundAt(p.x,p.y);}
  canPlace(){
    const p=this.world(this.pointer);
    return buildable({...this.state,site:this.field.site,terrain:this.field.terrain},this.team,this.preview,p.x,p.y);
  }
  down(e){
    if(!this.open||this.paused||this.reported)return;
    const pos=this.localPoint(e);
    if(this.lens){
      this.canvas.setPointerCapture(e.pointerId);this.drag={b:pos};return;
    }
    if(this.pilotId){
      if(e.pointerType==='touch'){
        this.canvas.setPointerCapture(e.pointerId);this.lookTouch=pos;
      }else if(e.button===0){
        this.firing=true;this.fireUntil=performance.now()+125;this.sendPilot();
        if(!document.pointerLockElement)this.canvas.requestPointerLock?.()?.catch?.(()=>{});
      }else if(e.button===2)this.aiming=true;
      return;
    }
    this.canvas.setPointerCapture(e.pointerId);
    this.pointer=pos;
    this.drag={a:pos,b:pos,button:e.button,pan:e.button===1||e.altKey||e.pointerType==='touch',active:false};
  }
  motion(e){
    if(!this.open||this.paused)return;
    const p=this.localPoint(e);
    if(this.lens){
      if(this.drag){
        this.lens.turn+=(this.drag.b.x-p.x)*.007;
        this.lens.tilt=clamp(this.lens.tilt+(p.y-this.drag.b.y)*.006,.05,1.29);
        this.drag.b=p;
      }
      return;
    }
    if(this.pilotId){
      if(e.pointerType==='touch'&&!this.lookTouch)return;
      const dx=this.lookTouch?p.x-this.lookTouch.x:e.movementX;
      const dy=this.lookTouch?p.y-this.lookTouch.y:e.movementY;
      if(this.lookTouch)this.lookTouch=p;
      const sens=this.aiming?.00185:this.lookTouch?.005:.0031;
      this.yaw=(this.yaw+dx*sens)%(2*Math.PI);this.pitch=clamp(this.pitch-dy*sens,-1.4,1.2);
      return;
    }
    if(this.drag){
      const {a,b}=this.drag;
      if(Math.hypot(p.x-a.x,p.y-a.y)>5)this.drag.active=true;
      if(this.drag.pan&&this.drag.active){
        const before=this.world(b),after=this.world(p);
        this.view.go({x:this.view.cx+before.x-after.x,y:this.view.cz+before.y-after.y});
      }
      this.drag.b=p;
    }
    this.pointer=p;this.hover=this.overlay.hit(p)?.unit?.id;
  }
  up(e){
    if(this.lens){this.drag=null;return;}
    if(!this.open||this.paused)return;
    if(this.pilotId){
      this.lookTouch=null;
      if(e.button===0)this.firing=false;
      if(e.button===2)this.aiming=false;
      return;
    }
    const drag=this.drag;this.drag=null;
    if(!drag||drag.pan&&drag.active||drag.button===1)return;
    const pos=this.localPoint(e);this.pointer=pos;
    const hit=this.overlay.hit(pos),target=hit?.unit,p=hit?.point||this.world(pos);
    if(this.preview){
      if(e.button===2)this.preview=null;
      else if(this.canPlace()&&this.send({kind:'build',type:this.preview,...this.world(pos)})){
        this.note(this.label(this.preview)+' 已开工 · B 查看施工');this.preview=null;
      }else this.note('此处无法放置 · 请选择绿色区域');
      this.canvas.style.cursor=this.preview?'crosshair':'default';
      this.hud();return;
    }
    if(this.pending||e.button===2){
      this.issue(p,target&&target.team!==this.team?target:null);return;
    }
    const ids=e.shiftKey?new Set(this.selected):new Set();
    if(drag.active){
      const {a,b}=drag;
      for(const u of this.own().filter(mobile)){
        const foot=this.view.project(u.x,u.y,u.alt+this.view.floor(u.x,u.y));
        if((foot.x-a.x)*(foot.x-b.x)<=0&&(foot.y-a.y)*(foot.y-b.y)<=0)ids.add(u.id);
      }
    }else if(target?.team===this.team){
      if(ids.has(target.id))ids.delete(target.id);else ids.add(target.id);
    }else if(target||hit?.point){
      this.issue(p,target);return;
    }
    this.audio.tone();this.select([...ids]);
  }
  bind(){
    $('base-watch').onclick=()=>this.watchBase();
    $('flight-watch').onclick=()=>this.watchEvent();
    $('side-watch').onclick=()=>{if(this.lens)this.lens.side=!this.lens.side;};
    $('exit-watch').onclick=()=>this.endWatch();
    $('leave-battle').onclick=()=>this.end();
    $('battle-help').onclick=()=>{this.clearInput();this.ui.help();};
    $('battle-pause').onclick=()=>this.togglePause();
    $('battle-sound').onclick=()=>{
      this.audio.muted=!this.audio.muted;this.audio.start();this.audio.tone();
      $('battle-sound').innerHTML=icon(this.audio.muted?'mute':'sound');
    };
    $('follow-pilot').onclick=()=>this.toggleFollow();
    $('exit-pilot').onclick=()=>this.releasePilot();
    const canvas=this.canvas;
    canvas.oncontextmenu=e=>e.preventDefault();
    canvas.onpointerdown=e=>this.down(e);
    canvas.onpointermove=e=>this.motion(e);
    canvas.onpointerup=e=>this.up(e);
    canvas.onpointercancel=()=>this.clearInput();
    canvas.ondblclick=e=>{
      if(!this.pilotId)this.pilotStart(this.overlay.hit(this.localPoint(e))?.unit);
    };
    canvas.addEventListener('wheel',e=>{
      e.preventDefault();
      if(this.lens){this.lens.distance=clamp(this.lens.distance*Math.exp(Math.sign(e.deltaY)*.13),4,24);return;}
      if(!this.pilotId&&!this.paused){
        const p=this.localPoint(e);
        this.view.zoomAt(Math.exp(-Math.sign(e.deltaY)*.16),p.x,p.y);
      }
    },{passive:false});
    const mini=$('mini-map');
    mini.oncontextmenu=e=>e.preventDefault();
    mini.onpointerdown=e=>{
      if(!this.open||this.paused||this.pilotId||this.lens)return;
      const r=mini.getBoundingClientRect(),p={x:(e.clientX-r.left)/r.width*FIELD.width,y:(e.clientY-r.top)/r.height*FIELD.height};
      if(e.button===2||this.pending)this.issue(p);
      else {this.view.go(p);}
    };
    document.addEventListener('keydown',e=>this.keyDown(e));
    document.addEventListener('keyup',e=>this.keys.delete(e.code));
    document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement)this.firing=this.aiming=false;});
    window.addEventListener('pointerup',e=>{if(e.button===0)this.firing=false;if(e.button===2)this.aiming=false;});
    window.addEventListener('blur',()=>this.clearInput());
    document.addEventListener('pointerdown',()=>{
      if(this.open&&this.audio.ctx?.state!=='running')this.audio.start();
    });
  }
  keyDown(e){
    if(!this.open||document.querySelector('dialog[open]')||this.reported)return;
    if(this.audio.ctx?.state!=='running')this.audio.start();
    if(!this.global&&allControls.includes(e.code)){e.preventDefault();this.keys.add(e.code);}
    if(e.repeat)return;
    if(e.code==='KeyP'){this.togglePause();return;}
    if(this.paused)return;
    if(e.code==='KeyM'){this.switchView(!this.global);e.preventDefault();return;}
    if(this.global){
      if(this.strategy.press(e.code))e.preventDefault();
      return;
    }
    if(this.powerBar.press(e.code)){e.preventDefault();return;}
    if(e.code==='KeyB'){this.watchBase();return;}
    if(e.code==='KeyT'){this.watchEvent();return;}
    if(this.lens){
      if(e.code==='Escape'||e.code==='KeyF')this.endWatch();
      else if(e.code==='KeyC')this.lens.side=!this.lens.side;
      return;
    }
    if(this.pilotId){
      if(e.code==='Escape'||e.code==='KeyF')this.releasePilot();
      if(e.code==='KeyC')this.low=!this.low;
      if(e.code==='KeyG')this.toggleFollow();
      if(e.code==='Space'){this.fireUntil=performance.now()+125;this.sendPilot();}
    }else if(e.code==='KeyF')this.pilotStart();
    else if(e.code==='Escape'){this.pending=this.preview=null;this.canvas.style.cursor='default';this.hud();}
    else if(e.code==='Space'){
      const unit=this.current()[0]||this.own()[0];if(unit)this.view.go(unit);
    }else if(/^Digit[1-4]$/.test(e.code)){
      e.preventDefault();this.group(Number(e.code.at(-1)),e.ctrlKey||e.metaKey);
    }
  }
  togglePause(){
    if(this.remote||this.reported)return;
    this.paused=!this.paused;this.clearInput();
    if(document.pointerLockElement===this.canvas)document.exitPointerLock();
    $('battle-pause').innerHTML=icon(this.paused?'play':'pause');
    this.resultPanel();
  }
  resultPanel(){
    const panel=$('match-result');panel.hidden=!this.paused&&!this.reported;
    if(panel.hidden)return;
    const title=document.createElement('h2'),actions=document.createElement('div');
    const win=this.state.winner;
    title.textContent=this.paused?'战局暂停':win===2?'平局':win===this.team?'我方胜利':'对方胜利';
    const home=button('退出对局',()=>this.end());home.className='secondary';
    if(!this.remote){
      const play=button(this.paused?'继续对战':'再来一局',()=>this.paused?this.togglePause():this.begin(this.site,null,this.global));
      play.className='primary';actions.append(play);
    }
    actions.append(home);panel.replaceChildren(title,actions);
    const cores=this.state.orbit.cores;
    if(!this.paused&&cores.includes(0)){
      const detail=document.createElement('div');
      detail.textContent=cores[0]===cores[1]?'双方轨道核心同时耗尽':(cores[this.team]===0?'我方':'对方')+'轨道核心已摧毁';
      title.after(detail);
    }
  }
  feedback(now){
    const state=this.state;
    if(state.ticks===this.lastState?.ticks)return;
    const listener=state.entities.find(e=>e.id===this.pilotId);
    for(const effect of state.effects){
      if(this.pulseIds.has(effect.id))continue;
      if(listener){
        const dx=effect.a[0]-listener.x,dy=effect.a[1]-listener.y,d=Math.hypot(dx,dy);
        const pan=(dy*Math.cos(this.yaw)-dx*Math.sin(this.yaw))/Math.max(1,d);
        if(d<15)this.audio.texture(240,.18/(1+d*.45),2100/(1+d*.1),pan);
      }
      if(effect.source===this.pilotId){
        this.view.flash=1;this.audio.tone(155,.22,.14,44);
        if(effect.hit){this.hitUntil=now+160;this.audio.tone(940,.05,.039,780);}
      }else if(effect.hit===this.pilotId){
        this.hurtUntil=now+360;this.audio.tone(96,.34,.12,31);
      }else if(!this.pilotId&&!this.global)this.audio.tone(116,.16,.018,45);
    }
    this.pulseIds=new Set(state.effects.map(e=>e.id));
    if(this.lastState){
      const pilot=listener;
      if(pilot){
        const prev=this.lastState.entities.find(u=>u.id===pilot.id);
        if(prev&&Math.hypot(prev.x-pilot.x,prev.y-pilot.y)>.012&&now>=this.stepAt){
          const step=pilot.type==='ranger',running=pilot.stance==='run',low=pilot.stance==='low';
          this.stepAt=now+(step?(running?270:low?560:400):175);
          this.audio.texture(step?125:245,step?(low?.038:.082):.044,step?375:170);
        }
      }
      for(const u of this.lastState.entities){
        if(state.entities.some(e=>e.id===u.id))continue;
        if(u.team!==this.team&&!state.lost.includes(u.id)&&!state.effects.some(e=>e.hit===u.id))continue;
        this.overlay.bursts.push({...u,start:now});
        this.audio.tone(82,.48,.12,28);
        if(u.team===this.team)this.event(this.label(u.type)+' 已损失',FACTIONS[1-this.team]);
      }
      for(const e of state.entities){
        if(e.team!==this.team||this.lastState.entities.some(old=>old.id===e.id))continue;
        const index=this.kinds.indexOf(e.type)+1;
        if(index&&this.groups.get(index)?.every(id=>!this.own().some(u=>u.id===id&&u.type!==e.type)))this.groups.get(index).push(e.id);
        if(index)this.event(this.label(e.type)+' 已就绪',FACTIONS[e.team]);
      }
      for(const [i,point] of state.points.entries()){
        if(this.lastState.owners[i]===point.owner)continue;
        this.event((point.owner===this.team?'我方占领 ':'对方占领 ')+markerLetter(point.id)+' · '+this.names[i],FACTIONS[point.owner]);
        this.audio.tone(435,.4,.07,775);
      }
    }
    this.lastState={ticks:state.ticks,entities:state.entities,owners:state.points.map(p=>p.owner)};
  }
  update(delta,now){
    if(!this.open||this.paused||this.reported)return;
    const held=(...keys)=>Number(keys.some(k=>this.keys.has(k)));
    if(this.pilotId){
      if(now-this.lastPilot>60){this.lastPilot=now;this.sendPilot();}
    }else if(!this.global&&!this.lens){
      const step=delta*14/this.view.zoom;
      this.view.angle+=(held('KeyE')-held('KeyQ'))*delta*1.42;
      this.view.pan((held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'))*step,
        (held('KeyS','ArrowDown')-held('KeyW','ArrowUp'))*step);
    }
    if(!this.remote){
      this.elapsed+=delta;
      while(this.elapsed>=STEP){
        tick(this.local,STEP);this.elapsed-=STEP;
        this.state=snapshot(this.local,this.team);
      }
    }
    if(this.pendingLens!==null){
      const flight=this.state.pulses.find(m=>m.power==='lift'&&m.team===this.team);
      if(flight){this.pendingLens=null;this.watch({event:flight.id});}
      else if(this.pendingLens<this.state.now)this.pendingLens=null;
    }
    this.powerBar.frame(delta);
    this.feedback(now);
    const player=this.state.entities.find(e=>e.id===this.pilotId);
    if(this.pilotId&&(!player||this.state.winner!==null))this.releasePilot();
    if(this.state.winner!==null)this.endWatch();
    if(this.global)this.strategy.frame(delta);
    else{
      this.view.draw(this.state,delta,this,now);
      this.overlay.draw(this,this.pilotId?player:null,now);
    }
    if(now>this.noteUntil)$('battle-notice').hidden=true;
    if(now-this.lastHud>130){this.lastHud=now;this.hud();}
    if(this.state.winner!==null&&!this.reported){
      this.reported=true;this.hud();this.resultPanel();
    }
  }
}
