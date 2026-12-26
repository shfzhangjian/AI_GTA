// LAN-only side competition. The ride and its camera continue to use sports.js.
// A common time line gives every seat the same ten targets without network jitter.
const marks=[.5,.63,.38,.55,.44,.65,.4,.57,.36,.52]
const directions=[1,-1,-1,1,-1,1,1,-1,1,-1]
const ink=['#ffbcaf','#a3daff','#80f9ec','#ffe198']
const points=[0,40,70,100]
const clamp=x=>Math.min(1,Math.max(0,x))

function captureStrip(parent) {
  const tray=document.createElement('div')
  tray.className='ride-contest'
  tray.style.cssText='position:absolute;bottom:max(14%,5.2em);left:50%;transform:translateX(-50%);width:min(354px,88%);pointer-events:none;color:#eafaff;background:linear-gradient(130deg,#091c40ec,#071932dc);border:1px solid #a1dcff6b;box-shadow:0 5px 24px #00163e40;border-radius:16px;padding:10px 14px 5px;font:600 13px "Microsoft YaHei",sans-serif;'
  tray.innerHTML='<div style="display:flex;gap:10px;align-items:center;height:18px"><span style="white-space:nowrap">星光抓拍</span><div style="display:flex;flex:1;gap:3px"></div><strong style="text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums;min-width:65px"></strong></div><canvas width="648" height="94" style="display:block;width:100%;height:auto"></canvas>'
  const [line,canvas]=tray.children
  const ctx=canvas.getContext('2d'), caption=line.lastElementChild
  const pips=marks.map(()=>{
    const pip=document.createElement('i')
    pip.style.cssText='flex:1;border-radius:4px;height:5px;background:#55749675'
    line.children[1].append(pip)
    return pip
  })
  parent.append(tray)
  ctx.scale(2,2)
  const star=new Path2D('M 0 -13 L 3.3 -3.3 L 12 0 L 3.3 3.3 L 0 13 L -3.3 3.3 L -12 0 L -3.3 -3.3 Z')
  const track=ctx.createLinearGradient(8,0,316,0)
  track.addColorStop(0,'#7edcf300')
  track.addColorStop(.15,'#7edcf3a0')
  track.addColorStop(.85,'#7edcf3a0')
  track.addColorStop(1,'#7edcf300')
  function draw(i,goal,x,grades,feedback,dir){
    const grade=grades[i]
    const tint=grade==null?'#94edff':ink[grade]
    const text=grade==null?(i+1)+' / '+marks.length:grade===0?feedback:grade===3?'完美 +100':'命中 +'+points[grade]
    if(caption.textContent!==text){
      caption.textContent=text
      caption.style.color=tint
      pips.forEach((pip,j)=>pip.style.background=grades[j]!=null?ink[grades[j]]:j===i?'#fff':'#55749675')
    }
    ctx.clearRect(0,0,324,47)
    ctx.fillStyle=track
    ctx.fillRect(8,23,308,2)
    ctx.fillStyle='#b4d8ff82'
    for(let a=22;a<315;a+=14)ctx.fillRect(a,21.5,1,5)
    ctx.save()
    ctx.translate(goal,24)
    ctx.fillStyle='#97ecff22'
    ctx.fillRect(-27,-15,54,30)
    ctx.fillStyle='#9de6ff50'
    ctx.fillRect(-17,-15,34,30)
    ctx.fillStyle='#ffe490ab'
    ctx.fillRect(-8,-15,16,30)
    ctx.strokeStyle=tint;ctx.lineWidth=2;ctx.lineCap='round'
    for(const a of [-1,1])for(const b of [-1,1]){
      ctx.beginPath();ctx.moveTo(a*27,b*8);ctx.lineTo(a*27,b*15);ctx.lineTo(a*20,b*15);ctx.stroke()
    }
    ctx.restore()
    ctx.save()
    ctx.translate(x,24)
    const c=grade==null?'#ffdb62':ink[grade]
    if(grade==null){
      const tail=ctx.createLinearGradient(-dir*39,0,0,0)
      tail.addColorStop(0,'#ffd96700');tail.addColorStop(1,'#ffd967ed')
      ctx.fillStyle=tail
      ctx.beginPath();ctx.moveTo(0,-4);ctx.lineTo(-dir*39,0);ctx.lineTo(0,4);ctx.fill()
    }
    ctx.shadowBlur=14;ctx.shadowColor=c;ctx.fillStyle=c;ctx.fill(star)
    ctx.scale(.45,.45);ctx.fillStyle='white';ctx.fill(star)
    ctx.restore()
  }
  return {tray,draw}
}

export function rideContest(id,el){
  const duration=id===4?50:30,cycle=duration/marks.length
  const strip=captureStrip(el)
  const grades=[]
  let score=0,latest=-1,still=0,feedback='',lastFrame=-1
  function update(elapsed,input,state){
    const ended=elapsed>=duration||state.done
    strip.tray.hidden=ended||elapsed<0
    if(!strip.tray.hidden){
      const index=Math.min(marks.length-1,Math.floor(elapsed/cycle))
      const dir=directions[index],goal=marks[index]*280+22
      const u=clamp((elapsed/cycle-index-.05)/.9)
      const x=22+280*(dir===1?u:1-u)
      if(index>latest){
        for(let j=0;j<index;j++)grades[j]??=0
        latest=index
      }
      // Consume just the first press for this pass. Holding cannot trigger future shots.
      if(input.press&&grades[index]==null){
        const distance=Math.abs(x-goal)
        const grade=distance<=8?3:distance<=17?2:distance<=27?1:0
        feedback=(x-goal)*dir<0?'太早了':'太晚了'
        grades[index]=grade
        score+=points[grade]
        still=x
      }
      // Physics may run several substeps inside one frame. Avoid redrawing identical frames.
      const frame=Math.floor(elapsed*90)
      if(lastFrame!==frame||input.press){
        strip.draw(index,goal,grades[index]==null?x:still,grades,feedback,dir)
        lastFrame=frame
      }
    }
    state.score=score
    state.stat=score+' 分　·　'+Math.ceil(Math.max(0,duration-elapsed))+' s'
    state.hint='金星入框按动作键 · 每颗一次 · 左右环视'
  }
  return {update,destroy(){strip.tray.remove()}}
}
