import {WEAPONS,statsFor} from './sim.js'
import {signals} from './workshop.js'
import {MAPS} from './maps.js'
import {audio} from './sound.js'
import {ROLES,SLIDE_TIME,SLIDE_CD,DASH_TIME} from './roles.js'
const $=id=>document.getElementById(id)
const el=Object.fromEntries([...document.querySelectorAll('#hud [id]')].map(n=>[n.id,n]))
const hp=document.querySelector('#health strong'),hpbar=document.querySelector('#health i'),bomb=document.querySelector('#grenade b')
const pad=x=>String(x).padStart(2,'0')
function text(n,v){if(n.textContent!==String(v))n.textContent=v}
const hud=$('hud')
const padSkill=document.querySelector('#touch [data-key=skill]'),padSlide=document.querySelector('#touch [data-key=slide]')
const marks=[
  'M12 2 21 6v6c0 4-4.5 8-9 10-4.5-2-9-6-9-10V6z M8 9h8m-4 0v7',
  'm3 18 7-6-7-6 8 3m0-5 10 8-10 8 5-8Z',
  'M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z',
  'M7 5a8.6 8.6 0 0 0 0 14m10-14a8.6 8.6 0 0 1 0 14M2 12h6l3-5 2 10 3-5h6'
]
const svg=path=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>'
el.health.insertAdjacentHTML('beforeend',
  '<span class="armorIcon">'+svg('M12 2 21 6v6c0 4-4.5 8-9 10-4.5-2-9-6-9-10V6Z M12 6v11')+'</span>'+
  '<output class="armorValue" aria-label="护盾"></output><span class="armorRail"><i></i></span>')
const armor=el.health.querySelector('.armorValue'),armorBar=el.health.querySelector('.armorRail i')
el.roleHud.innerHTML='<div class="shieldRim"></div><div class="roleAlert"></div>'+
  '<div class="roleDisplay"><div class="operatorMark"><span></span><b></b></div>'+
  '<div class="ability"><kbd>Q</kbd><b></b><span></span></div>'+
  '<div class="ability"><kbd>C</kbd><b>滑铲</b><span></span></div></div>'
const rim=el.roleHud.querySelector('.shieldRim'),status=el.roleHud.querySelector('.roleAlert')
const operator=el.roleHud.querySelector('.operatorMark')
const [skill,slide]=[...el.roleHud.querySelectorAll('.ability')].map((root,i)=>({
  root,pad:i?padSlide:padSkill,label:root.querySelector('b'),value:root.querySelector('span')
}))
const seconds=t=>(t>=10?Math.ceil(t):Math.max(.1,Math.ceil(t*10-1e-6)/10).toFixed(1))+'s'
function ability({root,pad,value},active,duration,cooldown,period){
  const state=active>0?'active':cooldown>0?'cooling':'ready'
  const amount=active>0?active/duration:1-(cooldown||0)/period
  const fill=Math.round(100*Math.min(1,Math.max(0,amount)))+'%'
  const count=active>0?seconds(active):cooldown>0?seconds(cooldown):''
  text(value,active>0?'持续 '+count:count||'就绪')
  if(pad.dataset.remaining!==count)pad.dataset.remaining=count
  for(const node of [root,pad]){
    if(node.dataset.phase!==state)node.dataset.phase=state
    if(node.style.getPropertyValue('--charge')!==fill)node.style.setProperty('--charge',fill)
  }
}

export class HUD{
  constructor(id,room){
    this.map=MAPS[id]
    this.room=room
    el.room.textContent=room?'房间 '+room:'单人'
    el.location.textContent=this.map.name
    el.feed.replaceChildren()
    el.frag.textContent=el.notice.textContent=''
    el.death.hidden=true
    this.frag=this.mark=this.hurt=0
    this.role=undefined
    this.impact=this.broken=this.pulse=0
    this.radar=el.minimap.getContext('2d')
    this.pings=new Map()
    this.t0=null
  }
  event(e,me,s){
    const own=e.id===me.id
    if(e.type==='shot')this.pings.set(e.id,s.time)
    if(own&&e.type==='skill')this.pulse=.85
    if(e.type==='hit'){
      if(own&&e.target!==me.id){this.mark=.19;el.marker.style.color=e.head?'#ff9240':'white';audio.hit(false)}
      if(e.target===me.id){
        if(e.absorbed>0||e.broken)this.impact=e.broken ? .66 : .39
        if(e.broken)this.broken=1.18
        if(e.damage>0||!e.absorbed)this.hurt=.78
        audio.damage()
      }
    }
    if(e.type==='kill'){
      const src=s.players.find(p=>p.id===e.id),target=s.players.find(p=>p.id===e.target)
      if(!src||!target)return
      if(e.target===me.id)this.killer=src.name
      if(own&&e.target!==me.id){
        el.frag.textContent=(e.head?'爆头  ·  ':'击败  ·  ')+target.name
        this.mark=.32;el.marker.style.color='#ff5730';this.frag=2.2;audio.hit(true)
      }
      const line=document.createElement('div')
      const a=document.createElement('b'),b=document.createElement('b')
      a.textContent=src.name;b.textContent=target.name
      a.className=src.team===me.team?'ally':'enemy'
      b.className=target.team===me.team?'ally':'enemy'
      line.append(a,(e.head?'◎ ':'')+(WEAPONS[e.weapon]?.name||'手雷'),b)
      line.dataset.due=s.time+4.1
      el.feed.prepend(line)
      if(el.feed.children.length>5)el.feed.lastChild.remove()
    }
  }
  updateRole(dt,p){
    const role=Number.isInteger(p.role)?ROLES[p.role]??null:null
    if(this.role!==role){
      this.role=role
      hud.classList.toggle('withRoles',!!role)
      if(!role)return // Older rooms only report HP and spawn protection.
      hud.style.setProperty('--hero',role.color)
      operator.firstChild.innerHTML=svg(marks[p.role])
      text(operator.lastChild,role.name)
      text(skill.label,role.skill)
      padSkill.dataset.label=role.skill
      padSlide.dataset.label='滑铲'
    }
    if(!role)return
    const current=Math.max(0,Math.ceil(p.armor||0)),max=p.maxArmor||role.armor
    if(armor.textContent!==String(current)||this.armorMax!==max){
      this.armorMax=max
      text(armor,current)
      armor.setAttribute('aria-label','护盾 '+current+' / '+max)
      armorBar.style.width=Math.min(100,current/max*100)+'%'
      el.health.classList.toggle('emptyArmor',!current)
    }
    this.impact=Math.max(0,this.impact-dt)
    this.broken=Math.max(0,this.broken-dt)
    this.pulse=Math.max(0,this.pulse-dt)
    rim.classList.toggle('cracked',this.broken>.6)
    rim.style.opacity=Math.min(.93,this.impact*1.75)+(p.guard>0 ? .09 : 0)
    const warning=this.broken?'broken':p.slow?'slow':''
    if(status.dataset.tone!==warning)status.dataset.tone=warning
    const message=this.broken?'护盾破裂':p.slow?'震荡减速  '+seconds(p.slow):
      p.guard?'铁壁减伤  '+seconds(p.guard):this.pulse?role.skill+'已释放':''
    text(status,p.hp?message:'')
    ability(skill,p.guard||p.dash,p.guard?4:DASH_TIME,p.skillCD,role.cd)
    ability(slide,p.slide,SLIDE_TIME,p.slideCD,SLIDE_CD)
    el.roleHud.classList.toggle('down',!p.hp)
  }
  update(dt,s,p,yaw,hand,locked){
    this.t0??=s.time
    this.updateRole(dt,p)
    this.mark=Math.max(0,this.mark-dt);this.frag=Math.max(0,this.frag-dt);this.hurt=Math.max(0,this.hurt-dt*1.42)
    el.marker.style.opacity=Math.min(1,this.mark*10)
    el.frag.style.opacity=Math.min(1,this.frag*2)
    el.hurt.style.opacity=this.hurt+(p.hp<30&&p.hp>0?.18:0)
    while(el.feed.lastChild&&+el.feed.lastChild.dataset.due<s.time)el.feed.lastChild.remove()
    text(el.blue,pad(s.score[p.team]));text(el.red,pad(s.score[1-p.team]))
    const secs=Math.ceil(s.remaining)
    text(el.timer,pad(Math.floor(secs/60))+':'+pad(secs%60))
    text(hp,p.hp);hpbar.style.width=p.hp+'%';hpbar.style.backgroundColor=p.hp<=30?'#ff5744':''
    if(this.weapon!==p.weapon){
      this.weapon=p.weapon
      this.stats=statsFor(p.weapon,p.mods)
      el.activeMods.innerHTML=signals(p.mods)
      text(el.held,this.stats.name);text(el.mode,this.stats.mode)
      text(el.reserve,'/  '+pad(this.stats.mag))
    }
    text(el.rounds,pad(p.ammo))
    el.rounds.style.color=p.ammo<this.stats.mag*.25?'#ff9558':''
    text(bomb,p.grenade?Math.ceil(p.grenade)+'s':'1')
    el.grenade.style.opacity=p.grenade?.55:1
    el.cross.classList.toggle('ads',hand.zoom>.58)
    el.cross.style.setProperty('--gap',(6+hand.kick*9+(p.sprint?8:0))+'px')
    el.cross.hidden=!p.hp;el.scope.style.display=p.hp&&hand.zoom>.74&&WEAPONS[p.weapon].scope?'block':'none'
    el.scope.classList.toggle('falcon',WEAPONS[p.weapon].key==='awm')
    text(el.notice,!p.hp?'':p.reload?'换弹中　'+p.reload.toFixed(1)+' s':p.shield>.05?'重生保护':p.ammo<4?'R　换弹':'')
    if(!p.hp){
      el.death.hidden=false
      const timer=document.createElement('b')
      timer.textContent='重新部署　'+Math.ceil(p.respawn)
      el.death.replaceChildren(timer,'被 '+(this.killer||'对方')+' 击败')
    }else el.death.hidden=true
    text(el.hint,!locked?'点击画面控制视角　·　Esc 菜单':s.time-this.t0<7?(this.room?'房间 '+this.room+'　 Esc 复制邀请':'WASD 移动　 右键瞄准　 G 手雷　 Esc 菜单'):'')
    this.drawMap(s,p,yaw)
  }
  drawMap(s,me,yaw){
    const ctx=this.radar,{width:w,depth:d,boxes}=this.map
    ctx.resetTransform();ctx.clearRect(0,0,410,324);ctx.translate(205,162)
    const scale=Math.min(398/w,312/d);ctx.scale(scale,scale)
    ctx.lineWidth=.12
    ctx.strokeStyle='#bdd4dc24'
    for(let x=-w/2;x<w/2;x+=6)for(let z=-d/2;z<d/2;z+=6)ctx.strokeRect(x,z,6,6)
    for(const b of boxes){
      ctx.fillStyle=b.h>2?'#c2d6e06b':'#95a7af40'
      ctx.fillRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d)
      ctx.strokeStyle='#cee5f085';ctx.strokeRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d)
    }
    for(const p of s.players){
      if(!p.hp||me.id===p.id)continue
      const friend=p.team===me.team
      if(!friend&&!(this.pings.get(p.id)>s.time-1.3))continue
      ctx.fillStyle=friend?'#46deff':'#ff5548'
      ctx.beginPath();ctx.arc(p.x,p.z,1.03,0,Math.PI*2);ctx.fill()
    }
    for(const g of s.grenades){ctx.strokeStyle='#ff9922';ctx.lineWidth=.5;ctx.beginPath();ctx.arc(g.x,g.z,1.7,0,Math.PI*2);ctx.stroke()}
    ctx.translate(me.x,me.z);ctx.rotate(-yaw)
    ctx.fillStyle='#ffffff22';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,13,-2.32,-.82);ctx.fill()
    ctx.fillStyle='#fff';ctx.strokeStyle='#081419';ctx.lineWidth=.3
    ctx.beginPath();ctx.moveTo(0,-2.48);ctx.lineTo(1.85,1.8);ctx.lineTo(0,1);ctx.lineTo(-1.85,1.8);ctx.closePath();ctx.fill();ctx.stroke()
  }
}
