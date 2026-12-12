import {icon} from './icons.js';
import {FACTIONS,markerLetter} from './simulation.js';
import {POWERS,incoming,RELAYS} from './support.js';

const $=id=>document.getElementById(id);
export class PowerBar {
  constructor(game){
    this.game=game;this.seen=new Set();this.cards=new Map();
    const bar=$('power-bar'),choice=$('choose-point');
    choice.replaceChildren();choice.hidden=true;
    $('card-events').replaceChildren();
    bar.innerHTML='<button data-power="lift" title="运输机投送一座可生产单位的基地">'+icon('plane',21)+'<span>基地空投<small></small></span><kbd>Y</kbd></button>'+
      '<button id="open-global" title="进入本局的地球视角">'+icon('globe',21)+'<span>全球战略<small></small></span><kbd>M</kbd></button>';
    this.lift=bar.firstElementChild;
    this.lift.onclick=()=>this.use('lift');
    $('open-global').onclick=()=>game.switchView(true);
    for(let i=0;i<3;i++){
      const b=document.createElement('button');
      b.textContent=String.fromCharCode(65+i)+' · '+game.names[i];
      b.onclick=()=>this.use('lift','P'+(i+1));
      choice.append(b);
    }
  }
  closeChoice(){
    $('choose-point').hidden=true;this.lift.classList.remove('active');
  }
  use(power,point){
    const g=this.game,s=g.state;
    if(g.paused||g.reported||g.global||power!=='lift')return;
    const choice=$('choose-point'),opened=!choice.hidden;
    this.closeChoice();
    if(opened&&!point)return;
    if(s.ready.lift>s.now){g.note('技能冷却中',1);return;}
    if(POWERS.lift.price>s.players[g.team].credits){g.note('物资不足',1);return;}
    if(!point){
      choice.hidden=false;this.lift.classList.add('active');
      g.note('选择投送区域 · 运输机将自动进入跟拍',2.2);
      g.audio.tone();return;
    }
    if(g.send({kind:'power',power,point})){
      g.pendingLens=s.now+2.5;
      g.audio.tone(346,.35,.08,815);
      g.noteUntil=0;
    }
  }
  press(code){
    if(!$('choose-point').hidden){
      if(/^Digit[1-3]$/.test(code)){this.use('lift','P'+code.at(-1));return true;}
      if(code==='Escape'){this.closeChoice();return true;}
    }
    if(code!=='KeyY')return false;
    this.use('lift');return true;
  }
  update(){
    const g=this.game,s=g.state,threat=incoming(s,g.team);
    const b=this.lift,left=Math.max(0,s.ready.lift-s.now),p=POWERS.lift;
    b.disabled=left>0||s.players[g.team].credits<p.price;
    b.style.setProperty('--remain',left/p.cool*100+'%');
    b.querySelector('small').textContent=left?Math.ceil(left)+'s 冷却':p.price+' 物资';
    const globe=$('open-global');
    globe.classList.toggle('incoming',!!threat);
    globe.querySelector('small').textContent=threat?'来袭 · '+Math.ceil(threat.ends-s.now)+'s':'地球视角';
    for(const [id,b] of this.cards)if(!s.pulses.some(m=>m.id===id)){b.remove();this.cards.delete(id);}
    for(const m of s.pulses){
      let b=this.cards.get(m.id);
      if(!b){
        b=document.createElement('button');
        b.style.setProperty('--color',FACTIONS[m.team]);
        b.innerHTML=icon('locate',15)+'<span>'+(m.team!==g.team?'对方':'我方')+'基地空投 → '+markerLetter(m.point)+' 点 · 跟拍</span><b></b>';
        b.title='点击跟拍或返回指挥';
        b.onclick=()=>g.watchEvent(m.id);
        this.cards.set(m.id,b);
        $('card-events').append(b);
      }
      b.classList.toggle('active',g.lens?.event===m.id);
      const left=m.ends-s.now;
      b.querySelector('b').textContent=Math.max(0,left).toFixed(1)+'s';
      b.style.setProperty('--left',Math.max(0,left)/POWERS.lift.duration*100+'%');
    }
  }
  frame(dt){
    const g=this.game,s=g.state;
    if(this.lastTick!==s.ticks){this.lastTick=s.ticks;this.drift=0;}
    else this.drift=Math.min(.099,this.drift+dt);
    this.visualTime=s.now+this.drift;
    const threat=incoming(s,g.team);
    if(threat&&threat.id!==this.warned){
      this.warned=threat.id;g.audio.tone(388,.37,.12,928);
      if(!g.global)g.event('全球来袭 · 按 M 返回地球',FACTIONS[threat.team]);
    }
    for(const f of [...s.sparks,...s.orbit.bursts]){
      if(this.seen.has(f.id))continue;
      this.seen.add(f.id);
      if(f.power==='lift'){
        if(f.team===g.team){
          g.event(f.building?'基地投送完成 · 施工中':'落点受阻 · 物资已退回',FACTIONS[g.team]);
          g.audio.tone(313,.34,.09,715);
        }
        continue;
      }
      const owner=f.canceled?1-f.team:f.team;
      const side=owner===g.team?'我方':'对方';
      const detail=f.canceled?'拦截了'+POWERS[f.power].name:f.relay?'占领「'+RELAYS[f.relay]+'」': '命中核心 · −100';
      const message=side+detail;
      g.event(message,FACTIONS[owner]);
      if(g.global)g.strategy.notice(message,FACTIONS[owner]);
      g.audio.texture(438,.21,f.canceled?1830:757);
      g.audio.tone(f.canceled?390:145,.41,.14,f.canceled?770:35);
    }
  }
}
