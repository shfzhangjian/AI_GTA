export function rainEffects(canvas,low){
 const ctx=canvas.getContext('2d')
 const drops=Array.from({length:low?112:218},()=>({x:Math.random(),y:Math.random(),size:.27+Math.random()*.73}))
 let w=1,h=1
 function resize(width,height){
  canvas.width=w=Math.max(1,Math.round(width*(low?.83:1)))
  canvas.height=h=Math.max(1,Math.round(height*(low?.83:1)))
 }
 function draw(dt,intensity,speed){
  canvas.hidden=intensity<.018
  if(canvas.hidden)return
  ctx.clearRect(0,0,w,h)
  const speedFactor=Math.min(speed/54,1.5),wind=.078+speedFactor*.12
  const count=Math.ceil(drops.length*(.24+.76*intensity))
  for(let layer=0;layer<3;layer++){
   ctx.beginPath()
   for(let i=layer;i<count;i+=3){
    const drop=drops[i],flow=.74+drop.size*.74
    drop.x+=dt*wind*flow
    drop.y+=dt*flow*(.78+speedFactor*.75)
    if(drop.y>1.08||drop.x>1.09){
     drop.x=Math.random()*1.1-.08
     drop.y=-.02-Math.random()*.11
    }
    const x=drop.x*w,y=drop.y*h,length=(.012+drop.size*.034)*(1+speedFactor*.22)*h
    ctx.moveTo(x,y);ctx.lineTo(x+length*(.13+speedFactor*.10),y+length)
   }
   ctx.strokeStyle='rgba(190,219,242,'+intensity*(.20+.085*layer)+')'
   ctx.lineWidth=.65+layer*.22
   ctx.stroke()
  }
 }
 return {resize,draw}
}
