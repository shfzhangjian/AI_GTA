import { makeRaceArt, curve } from './arcade-art.js'
import { raceScreen } from './arcade-ui.js'

const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const ease=(a,b,h)=>a+(b-a)*(1-Math.exp(-h))

function course(kart,length){
  const items=[]
  const add=(type,s,x)=>items.push({type,s,x,used:false})
  if(kart){
    for(let s=23,i=0;s<length-17;s+=37,i++){
      const x=i===0?0:Math.sign(curve(s+5,true))*4.2
      if(i%3===1)add('pad',s,x)
      for(let j=0;j<3;j++)add('star',s+j*4.37+(i%3===1?5:0),x)
    }
  }else{
    // Each row has a clear route. Short fences can be jumped on every lane.
    const rows=[
      '..|..','O...O','.|O|.','O|.|O','|||||','.O.O.','O.O|.',
      '||.|O','OO.OO','|||||','..O.O','O|OO.','.|.O|','OO|.O',
      '..|O.','.|O|O','||O||','OOO.|','|||||'
    ]
    const trails=[2,2,3,2,2,2,1,2,2,2,1,1,2,2,1,1,1,3,3,2]
    for(let i=0;i<rows.length;i++){
      const s=21+i*14
      for(let lane=0;lane<5;lane++){
        const cell=rows[i][lane]
        if(cell!=='.')add(cell==='|'?'bar':'gum',s,(lane-2)*2.7)
      }
      for(let j=0;j<3;j++)add('star',s-10+j*2.46,(trails[i]-2)*2.7)
    }
    for(let j=0;j<4;j++)add('star',length-10+j*2.42,0)
  }
  return items.sort((a,b)=>a.s-b.s)
}

export function startArcade(host,kind,{onExit,onFinish,sfx=()=>{}}) {
  const kart=kind==='kart', length=kart?745:292
  const racers=[0,-5.4,-2.7,2.7,5.4].map((x,i)=>({
    x,s:i?-(Math.abs(x)>4?3.4:5.5):0,home:x,speed:0,vx:0,vy:0,hit:0,jump:0,lean:0,goal:x
  }))
  const me=racers[0], items=course(kart,length)
  const element=document.createElement('div')
  element.style.cssText='position:absolute;inset:0;overflow:hidden;z-index:1;touch-action:none;'
  const root=element.attachShadow({mode:'open'})
  host.append(element)
  root.innerHTML=raceScreen(kart)
  const $=id=>root.getElementById(id)
  const view=$('view'), canvas=$('scene')
  let phase='ready', t=0,seconds=0,score=0,boost=0,charge=1,countdown=0,lastNumber=-1
  let messageUntil=0,repeat=0,nextHorn=0,finishClock=0,prePause='play'
  const art=makeRaceArt(canvas,kart,length,racers,items)
  const resize=()=>{
    const {clientWidth:w,clientHeight:h}=view
    if(w&&h){
      art.resize(w,h)
      if(phase==='pause')art.render(prePause,t,boost,me.hit)
    }
  }
  const ro=new ResizeObserver(resize)
  ro.observe(view)
  resize()
  let last=performance.now(),frame=0,disposed=false,lastTurn=0
  let jumpBuffer=0,crashTime=-1
  const keys=new Set(),touch=new Map()
  const stop=new AbortController()
  const listen=(node,type,handler)=>node.addEventListener(type,handler,{signal:stop.signal,capture:type==='keydown'||type==='keyup'})
  const setPhase=p=>{view.dataset.phase=phase=p}
  const pressed=code=>keys.has(code)||[...touch.values()].includes(code)
  const releaseAll=()=>{
    keys.clear();touch.clear()
    root.querySelectorAll('.pressed').forEach(el=>el.classList.remove('pressed'))
    repeat=0
  }
  function start(){
    if(phase!=='ready')return
    countdown=2.22
    for(const r of racers)r.s=0
    last=performance.now()
    setPhase('count')
    $('big').innerText='3'
    $('go').blur()
  }
  function pause(){
    if(phase!=='play'&&phase!=='count')return
    prePause=phase;setPhase('pause')
    releaseAll()
  }
  function resume(){
    if(phase!=='pause')return
    last=performance.now()
    setPhase(prePause)
  }
  function leave(){
    if(disposed)return
    dispose()
    onExit()
  }
  function message(text,ms=.88){
    $('note').textContent=text
    $('note').hidden=false
    messageUntil=t+ms
  }
  function steer(dir){
    if(kart||phase!=='play')return
    me.goal=clamp(me.goal+2.7*dir,-5.4,5.4)
    repeat=.28
  }
  function press(code){
    if(phase!=='play')return
    if(code==='left'||code==='right')steer(code==='left'?-1:1)
    if(code==='action'&&!kart)jumpBuffer=.18
  }
  const mapped=k=>({ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'action',ArrowUp:'action',KeyW:'action',ShiftLeft:'action',ShiftRight:'action'})[k]
  listen(window,'keydown',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey)return
    const code=mapped(e.code)
    if(!code&&!['Enter','Escape','KeyP'].includes(e.code))return
    if((e.code==='Enter'||e.code==='Space')&&root.activeElement?.tagName==='BUTTON'&&phase!=='play')return
    e.preventDefault()
    e.stopPropagation()
    if(e.repeat)return
    if(e.code==='Escape'||e.code==='KeyP'){
      if(phase==='ready'&&e.code==='Escape')leave()
      else if(phase==='pause')resume()
      else pause()
    }else if(phase==='ready'&&['Space','Enter'].includes(e.code))start()
    else if(phase==='pause'&&['Space','Enter'].includes(e.code))resume()
    else if(code){keys.add(code);press(code)}
  })
  listen(window,'keyup',e=>{
    const code=mapped(e.code)
    if(code){keys.delete(code);e.preventDefault();e.stopPropagation()}
  })
  listen(window,'blur',pause)
  listen(document,'visibilitychange',()=>{if(document.hidden)pause()})
  for(const [id,fn] of Object.entries({go:start,back:leave,pause,resume,exit:leave})){
    listen($(id),'click',()=>{sfx('tap');fn()})
  }
  for(const code of ['left','right','action']){
    const button=$(code)
    listen(button,'pointerdown',e=>{
      e.preventDefault()
      if(phase!=='play')return
      button.setPointerCapture(e.pointerId)
      touch.set(e.pointerId,code)
      button.classList.add('pressed')
      press(code)
    })
    const up=e=>{
      touch.delete(e.pointerId)
      if(!pressed(code))button.classList.remove('pressed')
    }
    for(const ev of ['pointerup','pointercancel','lostpointercapture'])listen(button,ev,up)
  }
  let drag
  listen(canvas,'pointerdown',e=>{
    if(kart||phase!=='play')return
    canvas.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY}
  })
  listen(canvas,'pointerup',e=>{
    if(!drag||drag.id!==e.pointerId||phase!=='play')return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(Math.abs(dx)>26&&Math.abs(dx)>Math.abs(dy))steer(Math.sign(dx))
    else if(dy<16)press('action')
    drag=null
  })

  function runner(dt){
    const direction=Number(pressed('right'))-Number(pressed('left'))
    repeat-=dt
    if(direction&&repeat<=0)steer(direction)
    if(jumpBuffer>0&&me.jump<=0){
      me.vy=8.82
      jumpBuffer=0
      sfx('jump')
    }
    jumpBuffer-=dt
    me.x=ease(me.x,me.goal,dt*13)
    me.lean=clamp((me.goal-me.x)*.6,-1,1)
    me.vy-=21.6*dt
    me.jump=Math.max(0,me.jump+me.vy*dt)
    if(me.jump===0)me.vy=0
    me.speed=ease(me.speed,me.hit>0?4.8:boost>0?11.9:9.65,dt*5.4)
  }
  function kartPhysics(dt){
    const input=Number(pressed('right'))-Number(pressed('left'))
    const bend=curve(me.s,true)
    const off=Math.abs(me.x)>6.4
    if(pressed('action')&&charge>.015&&!off){
      if(boost<=0&&t>nextHorn){sfx('jump');nextHorn=t+1.38}
      boost=.18;charge=Math.max(0,charge-dt*.31)
    }
    if(!pressed('action'))charge=Math.min(1,charge+dt*.063)
    const max=off?12.8:boost>0?29.6:21.3
    me.speed=ease(me.speed,max,dt*(off?5.4:2.53))
    const drift=clamp(-bend*me.speed*me.speed*.37,-6.8,6.8)*clamp((me.s-20)/29,0,1)-me.x*.17
    me.vx=ease(me.vx,input*11.2+drift,dt*7.16)
    me.x+=me.vx*dt
    if(Math.abs(me.x)>6.72){
      me.x=Math.sign(me.x)*6.71
      me.vx=-Math.sign(me.x)*2.42
      if(me.hit<=0){
        sfx('bad')
        me.hit=.47
        me.speed*=.69
        boost=0
        if(t-crashTime>2.6)message(me.x>0?'向左回到赛道':'向右回到赛道')
        crashTime=t
      }
    }
    me.lean=ease(me.lean,input,dt*6)
  }
  function bots(dt){
    for(let i=1;i<racers.length;i++){
      const r=racers[i]
      r.hit=Math.max(0,r.hit-dt)
      const top=kart ? [0,19.66,21.85,23.35,25.1][i] : [0,9.57,9.99,8.71,10.87][i]
      r.speed=ease(r.speed,(r.hit>0?.43:1)*(top+Math.sin(seconds*.93+i*2)*(kart?1.57:.55)),dt*4.77)
      if(kart){
        r.x=clamp(r.home+Math.sin(r.s*.084+i*2)*1.11*clamp(r.s/22,0,1),-6.1,6.1)
        r.lean=Math.cos(r.s*.084+i*2)*.41
      }else{
        r.vy-=21.6*dt
        r.jump=Math.max(0,r.jump+r.vy*dt)
        if(!r.jump)r.vy=0
        for(let j=0;j<items.length;j++){
          const item=items[j]
          if(item.s<r.s-1||item.type==='star')continue
          if(item.s>r.s+8.2)break
          if(item.type==='gum'&&item.x===r.goal&&item.s>r.s+4.48){
            const options=[-5.4,-2.7,0,2.7,5.4].filter(x=>!items.some(v=>v.type==='gum'&&v.s===item.s&&v.x===x))
            const cost=x=>Math.abs(x-r.home)+racers.reduce((n,bot)=>
              n+(bot!==r&&bot.goal===x&&Math.abs(bot.s-r.s)<5?9:0),0)
            options.sort((a,b)=>cost(a)-cost(b))
            r.goal=options[0]
          }
          if(item.type==='bar'&&Math.abs(item.x-r.goal)<.13&&item.s-r.s<3.84&&item.s-r.s>2.73&&r.jump<=0){
            if((i+j)%6===0)r.hit=.54
            else r.vy=8.57
          }
        }
        // Leave a different lane when space opens after a narrow gate.
        if(r.goal!==r.home&&Math.abs(r.x-r.goal)<.15&&
          !items.some(v=>v.type!=='star'&&v.s>r.s-2&&v.s<r.s+8.5)){
          const step=Math.sign(r.home-r.goal)*2.7
          const next=Number((r.goal+step).toFixed(1))
          if(!racers.some(bot=>bot!==r&&bot.goal===next&&Math.abs(bot.s-r.s)<3.7))r.goal=next
        }
        r.x=ease(r.x,r.goal,dt*8.4)
        r.lean=clamp((r.goal-r.x)*.48,-1,1)
      }
      r.s+=r.speed*dt
    }
  }
  function collect(){
    for(const it of items){
      if(it.used||it.s<me.s-1.5)continue
      if(it.s>me.s+1.73)break
      const ds=Math.abs(it.s-me.s), dx=Math.abs(it.x-me.x)
      if(it.type==='star'&&ds<(kart?1.41:.64)&&dx<(kart?1.51:.99)){
        it.used=true;score++;sfx('coin')
        $('score').animate([{transform:'scale(1.33)'},{transform:'scale(1)'}],{duration:220})
        if(kart)charge=Math.min(1,charge+.15)
        else if(score%3===0){boost=1.76;message('星星加速！',.64)}
      }else if(it.type==='pad'&&ds<1.7&&dx<2.12){
        it.used=true;boost=1.94;message('加速带！');sfx('jump')
      }else if((it.type==='gum'||it.type==='bar')&&ds<.69&&dx<1.29&&!(me.jump>1&&it.type==='bar')){
        it.used=true
        me.hit=.71;me.speed=2.96;boost=0
        sfx('bad')
        message(it.type==='gum'?'左右躲开布丁':'跳过糖果栏',.96)
      }
    }
  }
  function rank(){
    return 1+racers.slice(1).filter(r=>r.s>me.s).length
  }
  function label(id,value){
    const node=$(id)
    if(node.textContent!==String(value))node.textContent=value
  }
  function hud(){
    label('place',rank())
    label('score',score)
    label('clock',Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0'))
    $('meter').style.transform='scaleX('+clamp(me.s/length,0,1)+')'
    label('leftover',Math.max(0,Math.round(length-me.s))+' m')
    if(kart){
      $('power').style.transform='scaleX('+charge+')'
      const bend=curve(me.s+17,true)
      const turn=Math.abs(bend)>.013?Math.sign(bend):0
      if(lastTurn!==turn){
        lastTurn=turn
        $('turn').hidden=!turn
        $('turn').innerText=turn>0?'右弯 ↱':'↰ 左弯'
      }
    }
    $('note').hidden=t>messageUntil
    $('speed').classList.toggle('active',boost>0)
    for(const code of ['left','right','action'])$(code).classList.toggle('pressed',pressed(code))
  }
  function celebrate(){
    const colors=['#ff588b','#ffdf42','#49d9d0','#ffc29a','#9961fa','#fff9de']
    for(let i=0;i<58;i++){
      const x=(i%2?-1:1)*(5+(i*29)%57),y=-(19+(i*37)%73)
      const bit=document.createElement('i')
      bit.style.cssText='position:absolute;left:50%;top:67%;height:14px;width:8px;border-radius:4px;pointer-events:none;background:'+colors[i%colors.length]
      view.insertBefore(bit,$('big'))
      bit.animate([
        {transform:'translate(0,0)'},
        {transform:'translate('+x*.71+'vw,'+y+'vh) rotate(420deg)',offset:.66},
        {transform:'translate('+x+'vw,'+(y+16)+'vh) rotate(690deg)'}
      ],{duration:810,easing:'ease-out',fill:'both'})
    }
  }
  function advance(dt){
    seconds+=dt
    boost=Math.max(0,boost-dt)
    me.hit=Math.max(0,me.hit-dt)
    if(kart)kartPhysics(dt);else runner(dt)
    me.s+=me.speed*dt
    bots(dt)
    collect()
    if(me.s>=length){
      setPhase('done')
      $('big').textContent='冲线！'
      celebrate()
      releaseAll()
      sfx('win')
    }
  }
  function tick(now){
    if(disposed)return
    let dt=Math.min(.13,Math.max(0,(now-last)*.001))
    last=now
    if(phase!=='pause') {
      t+=dt
      if(phase==='count'){
        countdown-=dt
        const n=Math.ceil(countdown/.74)
        if(n!==lastNumber){
          lastNumber=n;sfx(n>0?'tap':'jump')
          $('big').textContent=n>0?n:'出发！'
          $('big').animate([{transform:'translate(-50%,-50%) scale(1.32)'},{transform:'translate(-50%,-50%) scale(1)'}],{duration:210})
        }
        if(n<=0)setPhase('play')
      }else if(phase==='play'){
        while(dt>0&&phase==='play'){
          const h=Math.min(1/90,dt)
          advance(h)
          dt-=h
        }
      }else if(phase==='done'){
        finishClock+=dt
        if(finishClock>.78){
          const result={rank:rank(),total:racers.length,time:Number(seconds.toFixed(2)),score}
          dispose()
          onFinish(result)
          return
        }
      }
      if(phase!=='ready')hud()
      art.render(phase,t,boost,me.hit)
    }
    frame=requestAnimationFrame(tick)
  }
  function dispose(){
    if(disposed)return
    disposed=true
    stop.abort()
    ro.disconnect()
    cancelAnimationFrame(frame)
    art.dispose()
    element.remove()
  }
  frame=requestAnimationFrame(tick)
  return dispose
}
