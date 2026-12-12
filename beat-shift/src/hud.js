import {clamp,raceTime} from './course.js'
import {controls} from './controls.js'
const $=id=>document.getElementById(id)
const text=(id,v)=>{const el=$(id);if(el.textContent!==String(v))el.textContent=v}
const cells=Array.from({length:4},()=>{
  const cell=document.createElement('div')
  const key=document.createElement('b'),label=document.createElement('span')
  cell.append(key,label);$('sequence').append(cell)
  return {cell,key,label}
})
export function relayFrame(round,beat,split=false){
  const bar=clamp(Math.floor(beat/8),0,15)
  const slot=beat<0?-1:Math.floor(beat%4)
  const reply=beat%8>=4
  $('relay').classList.toggle('reply',reply)
  text('phrase',String(bar+1).padStart(2,'0')+' / 16')
  text('leader',reply?'轮到你':'先看示范')
  cells.forEach(({cell,key,label},i)=>{
    const n=round.phrases[bar][i]
    const lane=controls.street[n?.lane]
    cell.classList.toggle('live',i===slot)
    cell.classList.toggle('done',n?.grade==='perfect'||n?.grade==='good')
    cell.classList.toggle('missed',n?.grade==='miss')
    if(lane)cell.style.setProperty('--color',lane.color)
    else cell.style.removeProperty('--color')
    const k=n?.grade?(n.grade==='miss'?'×':'✓'):lane?lane.key+(split?' '+['←','↑','↓','→'][n.lane]:''):'·',l=lane?.name||'休'
    if(key.textContent!==k)key.textContent=k
    if(label.textContent!==l)label.textContent=l
  })
}
const meter=[...$('meter').children]
export function raceFrame(c,beat,buttons){
  const hint=c.hint
  const active=hint&&(hint.seconds<.69||hint.object.type==='wall')
  const controlsNow=controls[c.kind]
  const toBeat=Math.abs(beat-Math.round(beat))
  text('dashTitle',c.race?'当前名次':'跑酷得分')
  text('dashMetric',c.race?'时速 KM/H':'连续成功')
  text('raceScore',c.race?c.place+' / 3':String(c.points).padStart(6,'0'))
  text('raceNumber',c.race?Math.round(c.speed*3.6):c.combo)
  text('raceDetail',c.race?raceTime(1000*c.t):'音晶 × '+c.collected)
  text('raceExtra',c.race?'动力 '+Math.round(100*c.power)+'%':'翻越 / 滑铲 × '+c.clears)
  text('timeLeft',Math.floor(c.distance)+' / '+c.length+' M')
  $('progress').firstElementChild.style.transform='scaleX('+c.progress+')'
  const pump=toBeat<[.32,.26,.215][c.level]
  meter.forEach((el,i)=>el.classList.toggle('lit',i===2?pump:Math.abs(i-2)===Math.ceil(toBeat*4)))
  const cue=$('cue')
  let content='',color='#91e4ff'
  if(beat<0)content=c.race?'踩准鼓点按 J 加速':'左右换道，收集蓝色音晶'
  else if(hint&&hint.seconds<1.42){
    const ctrl=controlsNow[hint.lane]
    content=ctrl.key+'  '+ctrl.name
    if(hint.object.type==='gap')content+=' · 缺口'
    else if(hint.object.type==='wall')content+=' · 避让'
    color=ctrl.color
  }else if(beat<6&&c.race){content='踩准鼓点按 J 加速';color='#ff87c4'}
  if(cue.textContent!==content)cue.textContent=content
  cue.style.setProperty('--cue',color)
  cue.classList.toggle('urgent',!!active&&beat>=0)
  buttons.forEach((b,i)=>b.classList.toggle('suggest',beat>=0&&(active?hint.lane===i:c.race&&pump&&i===2)))
}
