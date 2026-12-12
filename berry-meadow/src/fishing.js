import css from './fishing.css'
export const fishList=[
 {id:'peach',map:'meadow',name:'桃桃锦鲤',coins:18,xp:4,color:'#ff9380',fin:'#ff5c61',mark:'#fff3ca'},
 {id:'mint',map:'meadow',name:'薄荷小鲫',coins:24,xp:6,color:'#63e6c2',fin:'#27afa7',mark:'#fff6b3'},
 {id:'berry',map:'meadow',name:'草莓皇冠鱼',coins:46,xp:10,color:'#ff7ba3',fin:'#e84d8b',mark:'#ffefac'},
 {id:'lemon',map:'beach',name:'柠檬小丑鱼',coins:20,xp:4,color:'#ffac4d',fin:'#ff773b',mark:'#fff8e6'},
 {id:'bubble',map:'beach',name:'泡泡河豚',coins:28,xp:6,color:'#ffe262',fin:'#f69241',mark:'#dc854a'},
 {id:'star',map:'beach',name:'蓝星神仙鱼',coins:48,xp:10,color:'#71c7ff',fin:'#5879d9',mark:'#fff187'},
 {id:'snow',map:'snow',name:'雪花银鱼',coins:22,xp:4,color:'#b6eaff',fin:'#65b5ec',mark:'#ffffff'},
 {id:'plum',map:'snow',name:'紫莓鳟鱼',coins:30,xp:6,color:'#cda0ff',fin:'#9965ce',mark:'#fce6fe'},
 {id:'aurora',map:'snow',name:'极光冰晶鱼',coins:50,xp:10,color:'#73dfdb',fin:'#8c73df',mark:'#ffffd4'}
]
export function fishIcon(id){
 const {color:c,fin:f,mark:v}=fishList.find(o=>o.id===id)
 const round=id==='bubble',royal=['berry','star','aurora'].includes(id)
 const stripe=['mint','lemon','snow'].includes(id)
 const motif=royal?'<path fill="'+v+'" d="m64 29 4 8 9 1-7 6 1 9-8-5-8 4 2-9-6-7 9-1Z"/><circle cx="45" cy="34" r="3" fill="white"/>':stripe?'<path d="M70 25Q61 39 69 56M52 24Q43 38 50 53" fill="none" stroke="'+v+'" stroke-width="8" stroke-linecap="round"/>':'<g fill="'+v+'"><ellipse cx="67" cy="34" rx="6" ry="5"/><circle cx="54" cy="39" r="3"/><circle cx="45" cy="32" r="3.5"/><circle cx="58" cy="27" r="2.6"/></g>'
 return '<svg viewBox="0 0 120 86" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g transform="rotate(-9 61 44)" stroke="#793e4b" stroke-width="3.4" stroke-linejoin="round" fill="'+f+'"><path d="M44 39Q8 8 10 29L15 43Q5 70 18 66Q30 63 44 48Z"/><path d="M42 25Q43 1 73 18L79 30Z"/><path d="M50 56Q40 81 71 65L77 55Z"/><g transform="'+(round?'translate(15 -5) scale(.81 1.12)':'')+'"><path d="M31 43Q39 17 73 19C110 20 122 55 95 65Q55 80 31 43Z" fill="'+c+'"/><path d="M41 51Q77 67 105 49Q104 67 76 67Q54 67 41 51Z" stroke="none" fill="#fff6d9"/>'+motif+'<path d="M65 46Q41 39 49 50Q54 59 64 53" stroke-width="2.3"/><path d="M75 26Q90 26 94 32" stroke="#fff" stroke-linecap="round" stroke-width="4" fill="none" opacity=".68"/><ellipse cx="80" cy="52" rx="6" ry="3.6" stroke="none" fill="#ff8797"/><ellipse cx="87" cy="43" rx="5.4" ry="6.5" fill="#512733" stroke="none"/><circle cx="89" cy="41" r="2.2" fill="#fff" stroke="none"/><path d="M94 51q3 5 7-1" fill="none" stroke-linecap="round" stroke-width="2.4"/></g>'+(royal?'<path d="m68 21-4-15 11 7 6-10 6 11 10-3-6 13Z" fill="#ffdf58" stroke-width="2.7"/>':'')+'</g></svg>'
}
const palettes={
 meadow:['#87dbff','#fffae0','#a3d998','#65c582','#75e9dc','#239eb5','#8ddb62','#448e61','莓莓溪谷'],
 beach:['#ffb29e','#fff3bd','#ef9b9c','#aa899e','#7ae3e9','#478ed0','#ffdd8b','#4dac8a','椰椰海湾'],
 snow:['#9caffa','#fff1f6','#c4bff6','#8d9ed7','#9eeaff','#548ecd','#eefbff','#8eacd9','雪糖小镇']
}
const TAU=Math.PI*2
const clamp=(x,l,h)=>Math.max(l,Math.min(x,h))
function pond(ctx,w,h,map,t,phase,age,cx,cy){
 const c=ctx,p=palettes[map],snow=map==='snow',sea=map==='beach'
 const u=Math.min(Math.max(w/735,Math.min(1,h/885)*.76),h/535),line=h*.369
 const grad=(y,e,a,b)=>{const g=c.createLinearGradient(0,y,0,e);g.addColorStop(0,a);g.addColorStop(1,b);return g}
 const oval=(x,y,a,b,color,rot=0)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,rot,0,TAU);c.fill()}
 const stroke=(color,width,...pts)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.stroke()}
 const poly=(color,...pts)=>{c.fillStyle=color;c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.fill()}
 c.fillStyle=grad(0,line,p[0],p[1]);c.fillRect(0,0,w,h)
 const sunX=w*(sea?.69:.78)
 oval(sunX,line*.56,u*51,u*51,'#fffedc55');oval(sunX,line*.56,u*39,u*39,'#fffedc')
 c.lineCap='round';c.lineJoin='round'
 for(let i=0;i<6;i++){
  let x=((i*.227*w+t*5*u)%(w*1.31))-.14*w,y=(.16+(i*31%7)*.081)*line
  oval(x,y,53*u,13*u,'#fff7ed');oval(x+6*u,y-12*u,23*u,22*u,'#fff7ed');oval(x-23*u,y-7*u,16*u,15*u,'#fff7ed')
 }
 for(let i=-1;i<=10;i++){
  let x=w*i*.108,y=line+(sea?.11:0)*h
  oval(x,y,w*.156,h*(.122+.057*Math.sin(i*7.1)),p[2])
  if(!sea)oval(x+.07*w,y+.037*h,w*.143,h*(.1+.034*Math.sin(i*9)),p[3])
 }
 function pine(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s)
  stroke('#98605a',7,[0,0],[0,-45])
  for(let i=0;i<3;i++){
   let a=33-i*6,b=-12-i*19
   poly('#539bad',[-a,b],[0,b-47],[a,b]);poly('#e6faff',[-a*.92,b-4],[0,b-49],[a*.92,b-4],[6,b-10],[-8,b-5])
  }
  c.restore()
 }
 for(let i=0;i<29;i++){
  let x=w*i/28,y=line,s=(.55+.45*Math.sin(31.97*i)**2)*u
  if(snow)pine(x,y,s)
  else if(!sea){oval(x,y-8*s,27*s,32*s,'#409d77');oval(x,y-11*s,26*s,30*s,i%5?'#7fca62':'#ffa7ba')}
 }
 if(sea){
  for(let j=0;j<2;j++){
   let x=(j?.934:.08)*w
   oval(x,line,w*.19,24*u,'#ffda94')
   for(let i=0;i<2;i++){
    c.save();c.translate(x+i*46*u,line-8*u);c.scale((j?-1:1)*u,u*(i?.81:1))
    stroke('#ad7051',11,[0,0],[6,-41],[26,-86])
    for(let a=-3;a<=2;a++)oval(26+30*Math.cos(a*1.12),-86+17*Math.sin(a*1.12),37,9,a%2?'#3b9b7f':'#5ed28c',a*1.12)
    c.restore()
   }
  }
 }else{
  c.save();c.translate(w*.193,line-3*u);c.scale(u,u)
  c.fillStyle='#ffe5ac';c.fillRect(-31,-46,62,46)
  c.fillStyle='#965357';c.fillRect(-10,-24,20,24);c.fillRect(13,-69,11,26)
  poly(snow?'#7d74cd':'#ea5773',[-45,-37],[-36,-53],[0,-80],[36,-53],[45,-37])
  stroke(snow?'#f6fcff':'#ff9baa',8,[-41,-44],[0,-78],[41,-44])
  oval(0,-51,8,8,'#88435a');oval(0,-51,5,5,'#fff397')
  for(let i=0;i<3;i++)oval(19+(t*7+9*i)%30,-74-(t*11+12*i)%36,6+i,6+i,'#fff9f5a6')
  c.restore()
 }
 c.fillStyle=grad(line,h,p[4],p[5]);c.fillRect(0,line,w,h-line)
 // Broken reflections below the near bank and setting sun.
 for(let i=0;i<58;i++){
  const x=(i*51.71)%w,y=line+(3+i%6*3.2)*u
  if(!sea||x<w*.2||x>w*.8)oval(x+u*6*Math.sin(t*2+i),y,(29-i%11)*u,2.3*u,i%3?'#29988830':'#fffce955')
 }
 if(sea)for(let i=0;i<22;i++)oval(sunX+u*20*Math.sin(1.3*t+i*2),line+u*(i*4+3),u*(48-i*1.52),u*1.6,'#fff4b66b')
 if(!snow&&!sea)for(let i=0;i<8;i++){
  let x=w*(i<5?.13:.85)+Math.sin(i*2.6)*u*59,y=h*(i<5?.674:.54)+Math.sin(i*7.3)*u*27+2*Math.sin(t+i)
  oval(x,y+5*u,28*u,11*u,'#298d9877');oval(x,y,28*u,10*u,'#78bb61');oval(x,y-2*u,28*u,9*u,'#b1e775')
  if(i%3===0)for(let j=-2;j<=2;j++)oval(x+7*j*u,y-10*u,6*u,(14-Math.abs(j)*2)*u,j%2?'#ff9dbe':'#ffd0dd',.5*j)
 }
 for(let i=0;i<149;i++){
  let x=((i*97.117)%347)/347*w+Math.cos(t+i)*u*9,y=line+((i*13.237)%99)/99*(h-line)
  oval(x,y,(4+12*Math.sin(i*.13)**2)*u,1.5*u,'rgba(255,255,245,'+(.21+.18*Math.cos(i+2.3*t))+')')
 }
 for(let i=0;i<6;i++){
  c.save();let x=(i*201+t*(12+i*2)*u)%(w+160*u)-80*u
  if(i%2)x=w-x
  c.translate(x,line+(h-line)*(.123+i*.125)+8*Math.sin(t+i));c.scale(i%2?-u:u,u)
  c.rotate(.14*Math.sin(t*2+i))
  oval(0,0,25,9,'#16679831');poly('#16679831',[-21,0],[-34,-10],[-34,10]);c.restore()
 }
 if(snow)for(let i=0;i<42;i++)oval(w*((i*31.19)%99)/99+13*Math.sin(t+i),((i*117+28*t)%h),2.6*u,2.6*u,'#ffffffc2')
 // Wooden dock, shaded bank and little five-petal flowers.
 for(let i=0;i<6;i++){
  const x=w-.428*w+i*w*.082
  c.fillStyle='#9c614a';c.fillRect(x,h*.857+7*u,w*.081,h*.2)
  c.fillStyle=i%2?'#f5c489':'#f2b77c';c.fillRect(x,h*.857,w*.079,h*.172)
  stroke('#ffe1a4',5*u,[x,h*.857],[x+w*.076,h*.857])
  oval(x+.022*w,h*.883,3*u,3*u,'#a3654f')
 }
 for(let j=0;j<2;j++){
  const x=j?w:0
  oval(x,h*1.06,w*.351,h*.227,p[7]);oval(x,h*1.05,w*.349,h*.226,p[6])
  for(let i=0;i<11;i++){
   let a=x+(j?-1:1)*i*w*.022,y=h*(.807+i*.009+.017*Math.sin(i*3))
   oval(a,y,24*u,28*u,p[7]);oval(a,y-8*u,23*u,24*u,snow?'#c6e3ff':i%2?'#6ac871':'#8dda68')
   for(let j=0;j<3;j++)oval(a+(j*10-9)*u,y-14*u,3*u,7*u,'#ffffd94a',j-.6)
   if(i%2)continue
   for(let b=0;b<5;b++)oval(a+9*u*Math.cos(b*TAU/5),y-13*u+9*u*Math.sin(b*TAU/5),7.5*u,7.5*u,i%4?'#ff9baf':'#fff9da')
   oval(a,y-13*u,6*u,6*u,'#ffca51')
  }
 }
 const hooked=phase==='bite',cast=phase==='cast',idle=phase==='ready'
 const a=cast?clamp(age/.6,0,1):1
 const bx=cx+w*.255*(1-a),by=cy+Math.sin(t*3.1)*u*3-Math.sin(a*Math.PI)*h*.255+(hooked?u*(7+6*Math.sin(24*t)):0)
 const topX=w*.675,topY=h*(.279+(hooked?.036*Math.sin(t*15):0)),endX=w*.92,endY=h*.91
 const rod=[topX,topY],bend=[w*.789,h*.391],hand=[endX,endY]
 stroke('#783c3f',11*u,rod,bend,hand);stroke('#ffca72',6*u,rod,bend,hand)
 for(const q of [.17,.41,.71]){
  const x=bend[0]+(endX-bend[0])*q,y=bend[1]+(endY-bend[1])*q
  oval(x,y,6*u,5*u,'#803d49');oval(x,y,4*u,3*u,'#ff88a4')
 }
 stroke('#873953',21*u,[w*.884,h*.763],hand);stroke('#ff7891',14*u,[w*.884,h*.763],hand)
 oval(w*.86,h*.758,19*u,19*u,'#803d49');oval(w*.86,h*.758,14*u,14*u,'#ffd473');oval(w*.86,h*.758,7*u,7*u,'#ea765e')
 if(!['catch','miss'].includes(phase)){
  c.strokeStyle='#fffef4';c.lineWidth=Math.max(1.6,2.4*u)
  c.beginPath();c.moveTo(topX,topY);c.quadraticCurveTo(bx,topY+25*u,bx,by);c.stroke()
  if(a===1){
   for(let j=0;j<3;j++){
    const r=(t*.63+j/3)%1
    c.strokeStyle='rgba(246,255,255,'+(1-r)+')';c.lineWidth=3*u;c.beginPath();c.ellipse(bx,cy+14*u,(18+r*64)*u,(9+r*22)*u,0,0,TAU);c.stroke()
   }
  }
  if(!idle){
   const s=hooked?1:clamp(age/2.3,0,1)
   oval(bx+(1-s)*u*116,cy+13*u,33*u,12*u,'#16679855')
  }
  stroke('#813849',6*u,[bx,by],[bx,by-25*u]);oval(bx,by-25*u,5*u,5*u,'#ffea77')
  oval(bx,by,19*u,19*u,'#853855');oval(bx,by,16*u,16*u,'#fffbe3')
  c.fillStyle='#ff506b';c.beginPath();c.arc(bx,by,16*u,Math.PI,TAU);c.fill()
  oval(bx-6*u,by-8*u,5*u,3*u,'#ffcfbc',-.57)
  if(hooked){
   for(let i=0;i<10;i++)oval(bx+(25+8*Math.sin(i+t*18))*u*Math.cos(i*.63),cy+(i%3*7-4)*u,4*u,7*u,'#e5ffff',Math.sin(i))
   c.font='900 '+48*u+'px sans-serif';c.textAlign='center';c.lineWidth=8*u;c.strokeText('!',bx,by-43*u);c.fillStyle='#ff3859';c.fillText('!',bx,by-43*u)
  }
 }
}
export function startFishing(host,map,{onExit,onCatch,sfx}){
 const fish=fishList.filter(f=>f.map===map),title=palettes[map][8]
 host.innerHTML='<style>'+css+'</style><div class="fishing"><canvas></canvas><header><button class="secondary leave">‹ 回图鉴</button><b>'+title+' · 钓鱼</b><span>本次 <em>0</em> 条</span></header><div class="fish-result" hidden></div><div class="angler"><div class="bait-hint" role="status"></div><button class="primary cast"></button></div></div>'
 const $=s=>host.querySelector(s),canvas=$('canvas'),c=canvas.getContext('2d'),hint=$('.bait-hint'),action=$('.cast'),card=$('.fish-result')
 let w,h,frame,phase,time=0,age=0,prev=performance.now(),caught=0,delay=0,busy=false
 const ctl=new AbortController(),on=(el,name,fn)=>el.addEventListener(name,fn,{signal:ctl.signal})
 function resize(){
  w=host.clientWidth;h=host.clientHeight
  const d=Math.min(2,devicePixelRatio)
  canvas.width=w*d;canvas.height=h*d;c.setTransform(d,0,0,d,0,0)
 }
 const labels={
  ready:['看好浮漂，等它下沉再收竿','抛竿'],
  cast:['鱼饵飞出去啦','抛竿中'],
  wait:['小鱼正在靠近，等浮漂下沉…','等待咬钩'],
  bite:['咬钩啦！快收竿！','收竿'],
  miss:['小鱼溜走了，再试一次吧','再抛一次'],
  catch:['','再钓一条']
 }
 function set(k){
  phase=k;age=0;host.dataset.phase=k
  hint.textContent=labels[k][0];hint.hidden=!hint.textContent
  action.textContent=labels[k][1];action.disabled=k==='cast'||k==='wait'
  card.hidden=k!=='catch'
  if(k==='cast'){delay=1.15+Math.random()*2.23;sfx('water')}
  if(k==='bite')sfx('jump')
  if(k==='miss')sfx('bad')
 }
 function act(){
  if(busy)return
  if(phase==='bite'){
   const r=Math.random(),f=fish[r<.47?0:r<.82?1:2]
   $('em').textContent=++caught
   card.innerHTML='<small>钓到啦！</small>'+fishIcon(f.id)+'<strong>'+f.name+'</strong><span>金币 +'+f.coins+'　经验 +'+f.xp+'</span>'
   set('catch');sfx('win');onCatch(f.id)
  }else if(phase==='ready'||(age>.34&&['miss','catch'].includes(phase)))set('cast')
 }
 function draw(now){
  const dt=document.hidden?0:Math.min(.1,(now-prev)*.001)
  prev=now;time+=dt;age+=dt
  if(phase==='cast'&&age>.61)set('wait')
  if(phase==='wait'&&age>delay)set('bite')
  if(phase==='bite'&&age>2.8)set('miss')
  pond(c,w,h,map,time,phase,age,w*.475,h*.555)
  frame=requestAnimationFrame(draw)
 }
 function exit(){if(!busy){busy=true;onExit()}}
 resize();set('ready');draw(prev)
 on(window,'resize',resize)
 on($('.leave'),'click',exit)
 on(action,'click',act);on(canvas,'click',act)
 on(window,'keydown',e=>{
  if(e.code==='Escape'){e.preventDefault();exit()}
  if(e.code==='Space'||e.code==='Enter'&&!e.target.matches('.leave')){
   e.preventDefault();if(!e.repeat)act()
  }
 })
 return ()=>{cancelAnimationFrame(frame);ctl.abort();host.replaceChildren();delete host.dataset.phase}
}
