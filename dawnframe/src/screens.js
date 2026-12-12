import {logo,icon,models,stars} from './art.js'
import {missions,paints,difficulty,pad,getStars} from './campaign.js'
import {forms,formHint} from './battle.js'
export const cleared=data=>data.stars.filter(x=>x>0).length
export const total=data=>data.stars.reduce((a,b)=>a+b,0)
export const clock=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t)%60)
export const rating=m=>m.type==='hold'?'击毁 '+Math.floor(m.count/3)+' 台敌机':m.par+' 秒内完成'
const btn=(key,name,img,css='',side='')=>`<button class="btn ${css}" data-action="${key}">${icon(img)}<b>${name}</b>${side||icon('arrow')}</button>`
const mini=(action,img,name)=>`<button class="mini" data-action="${action}" title="${name}" aria-label="${name}">${icon(img)}</button>`
const stripes='<i class="stripes"></i>'
const header=(en,name,back=true)=>`<header><div><label>${en}</label><h2>${name}</h2></div>${stripes}${back?mini('back','close','返回'):''}</header>`
const modal=(inner,cls='')=>`<section class="shade"><article class="pane ${cls}">${inner}</article></section>`
const tag=(key,title)=>`<span><kbd>${key}</kbd> ${title}</span>`
const selectModes=i=>`<div class="modes">${forms.map((n,j)=>`<button data-action="form-${j}" aria-pressed="${i===j}">${icon(models[j])}${n}</button>`).join('')}</div>`
const formDock=i=>`<aside class="dock">${selectModes(i)}<button class="flip" data-action="transform" title="变形 (F)">${icon('switch')}<kbd>F</kbd> 变形</button></aside>`
const soundBtn=data=>mini('audio',data.sound||data.music?'sound':'mute',data.sound||data.music?'静音':'开启声音')
export function screen(app){
  const {data,mode,viewer,battle:b,level,touch}=app
  const m=missions[level],wins=cleared(data)
  switch(mode){
    case 'home':return `<div class="home">
      <section class="landing">${logo()}
      <nav>${btn('start',wins?'继续战役':'开始战役','play','primary',icon('chevrons'))}
      ${btn('map','战役地图','map')}${btn('garage','机库整备','hanger')}${btn('help','操作指南','book')}</nav></section>
      <div class="tools">${soundBtn(data)}${mini('settings','settings','游戏设置')}${mini('full','full','切换全屏')}</div>
      <div class="progress"><span>战役进度</span><strong>${pad(wins)} <em>/ 12</em></strong><i></i>${icon('star')}<strong>${pad(total(data))} <em>/ 36</em></strong></div>
      ${formDock(viewer.form)}</div>`
    case 'map':return modal(`${header('CAMPAIGN  /  12','战役地图')}
      <section class="map">${missions.map((m,i)=>`<button class="mission ${i===wins?'next':''}" data-action="mission-${i}" ${i>wins?'disabled':''}>
        <div><strong>${pad(i+1)}</strong><small>${m.label}</small></div>
        <b>${m.name}</b><div class="stars">${i>wins?icon('lock'):stars(data.stars[i])}</div></button>`).join('')}</section>
      <footer>${icon('star')} ${total(data)} / 36 <span>完成前一关即可解锁下一关</span></footer>`,'wide')
    case 'garage':
      return `<section class="garage"><article class="pane">
      ${header('HANGAR  /  07','机库整备')}<section class="details"><label>救援机体</label>
      <h3>隼 · 07 <small>${forms[viewer.form]}形态</small></h3>
      <p>${['装甲展开，双足稳定支撑。适合中距离精确连射，闪避时可撞击敌人。','四轮着地，喷口后移。前轮控制转向，冲刺中也能过弯。高速撞击可击穿轻型守卫。','尾梁伸展，旋翼升空。可飞越掩体，从高处攻击敌人，激活空中航标。'][viewer.form]}</p>
      <label>机体涂装</label>
      <div class="paints">${paints.map(([n,c,need],i)=>`<button style="--paint:${c}" data-action="paint-${i}" aria-pressed="${data.paint===i}"><i>${wins<need?icon('lock'):data.paint===i?icon('tick'):''}</i>${n}</button>`).join('')}</div>
      <p class="faint">${wins<12?'完成第 '+paints.find(a=>a[2]>wins)[2]+' 关，解锁下一款涂装':'全涂装已解锁'} · 拖动模型可旋转</p>
      ${btn('home','返回基地','back','primary')}</section></article></section>${formDock(viewer.form)}`
    case 'brief':return modal(`${header('MISSION   /   '+pad(level+1),'第 '+pad(level+1)+' 关　'+m.name)}
      <section class="details">
      <div class="radio"><label>塔台通讯　/　柚</label>${data.best[level]?'<span class="best">最佳用时　'+data.best[level].toFixed(1)+' s</span>':''}<p>${m.story}</p></div>
      <div class="goal">${icon('mark')}<div><label>${m.label}任务</label><b>${m.task}</b></div></div>
      <div class="criteria">${['完成任务','装甲 ≥ 50%',rating(m)].map((s,j)=>'<span class="'+(data.stars[level]>j?'lit':'')+'">'+icon('star')+s+'</span>').join('')}</div>
      <div class="row">${btn('map','战役地图','map')}${btn('launch','出击','play','primary',icon('chevrons'))}</div>
      </section>`,'brief')
    case 'settings':{
      const opt=(name,k,items=['关','开'])=>`<div class="option"><b>${name}</b><div>${items.map((n,i)=>`<button data-action="set-${k}-${i}" aria-pressed="${+data[k]===i}">${n}</button>`).join('')}</div></div>`
      return modal(header('SYSTEM','游戏设置')+`<section class="details">
      ${opt('战役难度','diff',difficulty)}
      ${opt('渲染质量','quality',['流畅','高清','超清'])}
      ${opt('辅助瞄准','assist')}${opt('镜头震动','shake')}
      <div class="option"><b>视角灵敏度</b><input type="range" aria-label="视角灵敏度" min="0.4" max="2.2" step=".1" value="${data.sens}"><strong>${data.sens.toFixed(1)}</strong></div>
      ${opt('音乐','music')}${opt('音效','sound')}
      ${btn('back','完成','tick','primary')}</section>`,'options')
    }
    case 'help':return modal(`${header('PILOT GUIDE','操作指南')}<section class="details">
      <div class="manual">${['机甲　精确连射','战车　加速冲撞','直升机　越过掩体'].map((s,i)=>`<div>${icon(models[i])}<b>${s}</b><kbd>${i+1}</kbd></div>`).join('')}</div>
      <div class="keys">${[['W A S D','移动'],['鼠标','瞄准'],['左键 / J','按住连射'],['Q / 右键','转向目标'],['F','循环变形'],['E','范围脉冲'],['空格','闪避 / 加速'],['R / C','直升机升降'],['Esc / P','暂停'],['1 / 2 / 3','直接变形']].map(a=>tag(...a)).join('')}</div>
      <p>战车可用 WASD 或方向键驾驶。W 加速，A / D 转向，S 刹车后倒车。鼠标独立瞄准。按 Q 可辅助转向当前航标，手动转向即接管。</p>
      <p class="faint">触屏时左摇杆驾驶，右侧滑动瞄准。脉冲能清除弹幕。绿色补给修复装甲，蓝色补给充满脉冲。</p>
      ${btn('back','知道了','tick','primary')}</section>`,'guide')
    case 'play':return `<div class="pauseBtn">${mini('pause','pause','暂停')}</div>${touch?`<div class="touch"><div id="stick"><i></i></div><div class="quickforms">${forms.map((f,i)=>`<button data-touch="form${i}">${icon(models[i])}${f}</button>`).join('')}</div>
      ${[['shoot','aim','射击'],['morph','switch','变形'],['burst','bolt','脉冲'],['dash','chevrons','冲刺'],['focus','mark','转向'],['rise','up','升'],['descend','down','降']].map(([a,i,t])=>`<button class="${a}" data-touch="${a}" aria-label="${t}">${icon(i)}<span>${t}</span></button>`).join('')}</div>`:''}`
    case 'pause':return modal(`${header('PAUSED   /   '+pad(level+1),'战斗暂停',false)}<section class="details"><p>${m.name}　/　${clock(b.time)}</p>
      <nav>${btn('resume','继续战斗','play','primary')}${btn('restart','重新挑战','switch')}${btn('help','操作指南','book')}${btn('settings','游戏设置','settings')}${btn('home','返回基地','back')}</nav></section>`,'pause')
    case 'result':{
      let won=b.result==='win',n=won?getStars(m,b.hp,b.time,b.kills):0
      return modal(`${header((won?'CLEARED':'RETRY')+'   /   '+pad(level+1)+'    '+m.name,won?'任务完成':'机体离线',false)}
        <section class="details">${won?'<div class="largeStars">'+stars(n)+'</div>':''}
        <div class="stats">${[['用时',clock(b.time)],['击毁',b.kills],['装甲',b.hp+'%']].map(([s,v])=>`<div><label>${s}</label><strong>${v}</strong></div>`).join('')}</div>
        <p>${won?m.after:'柚　/　信号还在。试试切换形态绕开敌人的火力，别忘了用脉冲清除弹幕。'}</p>
        ${app.unlock?'<p class="gold">新涂装已解锁　'+app.unlock+'</p>':''}
        <div class="row">${btn('home','基地','hanger')}${won?btn('restart','重玩','switch'):''}${btn(won?'next':'restart',won?level===11?'尾声':'下一关':'重新挑战','play','primary')}</div>
        </section>`,'results')
    }
    case 'end':return modal(`${header('DAWNFRAME   /   12','十二盏灯',false)}<section class="details">
      <p>风暴平息的清晨，守日者第一次收到了来自十二座岛的回信。没有一座岛掉队。</p>
      <p>柚把分流记录交给了每一座岛的孩子。她把隼停在老机库门口，换上新漆，等下一次救援呼叫。</p>
      <div class="goal">${icon('medal')}<div><label>战役完成</label><b>12 / 12 关　 ·　${total(data)} / 36 星</b></div></div>
      <div class="row">${btn('map','重温战役','map')}${btn('home','返回基地','hanger','primary')}</div></section>`,'brief')
  }
}
export function refreshDock(form){
  document.querySelectorAll('.dock .modes button').forEach((el,i)=>el.setAttribute('aria-pressed',i===form))
}
