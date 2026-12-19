import {setup} from './renderer.js'
import clips from '../Motion/clips.json'
const $=id=>document.getElementById(id)
const bytes=Uint8Array.from(atob(WASM_DATA),c=>c.charCodeAt(0))
const game=new WebAssembly.Instance(new WebAssembly.Module(bytes),{env:{sinf:Math.sin,cosf:Math.cos,sqrtf:Math.sqrt,atan2f:Math.atan2}}).exports
game.__wasm_call_ctors()
let scene
try{scene=setup($('screen'),game);scene.load(3);scene.resize()}catch(e){$('error').hidden=false;throw e}
game.act(0)
const v=new Float32Array(game.memory.buffer,game.frame(0,1),48)
const boxes=new Float32Array(game.memory.buffer,game.layout(),game.count()*7)
const pressed=new Set(),down=k=>+pressed.has(k)
let joyX=0,joyY=0,drag,turn=0,tilt=0,last=performance.now(),beat=0,paused=false,review=false,sound=true,audio
function unlock(){
 if(sound&&window.AudioContext){audio??=new AudioContext();if(audio.state==='suspended')audio.resume()}
}
function tone(start,end,len=.1,vol=.06){
 if(!audio||!sound)return
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
 o.frequency.value=start;o.frequency.exponentialRampToValueAtTime(end,t+len)
 g.gain.value=vol;g.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.connect(g).connect(audio.destination);o.start(t);o.stop(t+len)
}
const cancel=()=>{pressed.clear();turn=tilt=joyX=joyY=0;drag=null;$('stick').firstChild.style.transform='';document.querySelectorAll('#pad button').forEach(b=>b.classList.remove('on'))}
function pause(show,title='已暂停'){
 if(review||show===paused)return
 cancel();paused=show;game.act(show?1:0)
 if(show){$('title').textContent=title;$('how').showModal()}else $('how').close()
 last=performance.now()
}
$('how').oncancel=e=>{e.preventDefault();pause(false)}
$('pause').onclick=()=>pause(true)
$('help').onclick=()=>pause(true,'操作说明')
$('resume').onclick=()=>pause(false)
$('reset').onclick=()=>{pause(false);game.act(3)}
$('audio').onclick=()=>{sound=!sound;unlock();$('audio').textContent=sound?'音效开':'音效关';tone(520,860)}
const actions={Space:4,KeyE:5,KeyC:6,KeyF:7}
function key(k){
 if(pressed.has(k))return
 unlock();pressed.add(k)
 if(actions[k])game.act(actions[k])
 if(k==='KeyR'){cancel();game.act(3);beat=0}
}
addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey)return
 if(review){
   if(e.code==='Escape')studio(false)
   if(e.code==='Space'){e.preventDefault();toggle()}
   if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();choose((clip+clips.length+(e.code==='ArrowRight'?1:-1))%clips.length)}
   return
 }
 if(!e.repeat&&['KeyP','Escape'].includes(e.code)){e.preventDefault();pause(!paused);return}
 if(paused)return
 if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()
 if(!e.repeat)key(e.code)
})
addEventListener('keyup',e=>pressed.delete(e.code))
addEventListener('blur',()=>{cancel();if(!review)pause(true)})
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancel();pause(true)}})
addEventListener('resize',()=>scene.resize())
const canvas=$('screen')
canvas.onpointerdown=e=>{
 if(paused||review)return
 unlock();drag=[e.pointerId,e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
 if(drag?.[0]!==e.pointerId)return
 turn+=(e.clientX-drag[1])*.006;tilt+=(e.clientY-drag[2])*.004
 drag=[e.pointerId,e.clientX,e.clientY]
}
canvas.onlostpointercapture=()=>drag=null
const stick=$('stick')
function stickMove(e){
 if(!stick.hasPointerCapture(e.pointerId))return
 const b=stick.getBoundingClientRect(),radius=b.width*.38
 let x=(e.clientX-b.x-b.width/2)/radius,y=(e.clientY-b.y-b.height/2)/radius
 const n=Math.max(1,Math.hypot(x,y))
 joyX=x/n;joyY=-y/n
 stick.firstChild.style.transform='translate('+joyX*radius+'px,'+(-joyY*radius)+'px)'
}
stick.onpointerdown=e=>{unlock();stick.setPointerCapture(e.pointerId);stickMove(e)}
stick.onpointermove=stickMove
stick.onlostpointercapture=()=>{joyX=joyY=0;stick.firstChild.style.transform=''}
for(const b of document.querySelectorAll('#pad button')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);key(b.dataset.key);b.classList.add('on')}
 b.onlostpointercapture=()=>{pressed.delete(b.dataset.key);b.classList.remove('on')}
}
const map=$('map').getContext('2d')
function minimap(){
 map.setTransform(1,0,0,1,0,0);map.clearRect(0,0,320,320)
 map.setTransform(7,0,0,-7,160-v[10]*7,160+v[11]*7)
 for(let j=0;j<boxes.length;j+=7){
  const [x,d,w,l,h]=boxes.subarray(j,j+5)
  if(h< -2)continue
  map.fillStyle=h>1.35?'#82f1e3':Math.min(w,l)<.9&&h<.4?'#ffdc51':h>.3?'#ff8750':'#7096aa'
  map.fillRect(x-w/2,d-l/2,w,l)
 }
 map.setTransform(1,0,0,1,160,160)
 map.rotate(v[13]);map.beginPath();map.moveTo(0,0);map.arc(0,0,90,-2.1,-1.04);map.fillStyle='#ffffff38';map.fill()
 map.rotate(v[14]-v[13]);map.beginPath();map.moveTo(0,-16);map.lineTo(12,11);map.lineTo(0,6);map.lineTo(-12,11);map.closePath()
 map.strokeStyle='#132f44';map.lineWidth=5;map.stroke();map.fillStyle='#c0ff39';map.fill()
}
const touch=matchMedia('(pointer:coarse)').matches
const label=i=>clips[i].label
function hud(){
 minimap()
 const m=v[15],near=v[23],active=v[32]>.23
 const action=m>=0?m:!v[18]?4:v[31]?6:!active?0:v[33]?3:v[17]<2.33?1:2
 $('action').textContent=label(action)
 $('combo').textContent=v[20]>=2?'连贯  × '+v[20]:''
 $('hint').textContent=m===17?'松开借力落地　·　跳跃脱杠':m>=0||!v[18]?'':near>=0?(touch?'按住借力':'按住 E')+'　·　'+label(near):v[12]<-2?'从场地边缘的矮台返回屋顶':''
 if(v[19]&1)tone(170,350)
 if(v[19]&2)tone(126,33,.15,.12)
 if(v[19]&4)tone(186,52,.085)
 const b=Math.floor(v[30]*2)
 if(beat!==b&&v[18]&&active)tone(110,38,.065,.058)
 beat=b
}
let clip=9,rate=.5,head=0,playing=true,wire=false,angle=0
clips.forEach((c,i)=>$('technique').add(new Option(String(i+1).padStart(2,'0')+'　'+c.label,i)))
function choose(i){
 clip=i;head=0;playing=true;$('playTake').textContent='Ⅱ';$('technique').value=i
 const c=clips[i]
 $('credit').textContent=(c.source.includes('-')?'hhtools':'CMU')+'　/　'+c.source+'　·　'+c.start+' – '+c.end
}
function studio(show){
 cancel();review=show;$('studio').hidden=!show;document.body.classList.toggle('review',show)
 if(show)choose(clip)
 else{scene.exitReview();if(location.hash==='#motion')location.hash=''}
 last=performance.now()
}
function toggle(){playing=!playing;$('playTake').textContent=playing?'Ⅱ':'▶'}
$('playTake').onclick=toggle
$('library').onclick=()=>studio(true)
$('exitStudio').onclick=()=>studio(false)
$('technique').onchange=()=>{choose(+$('technique').value);$('technique').blur()}
$('slow').onclick=()=>{rate=rate===1?.25:rate*2;$('slow').textContent=rate+'×'}
$('angle').onclick=()=>{angle=(angle+1)%3;$('angle').textContent=['侧面','后方','斜前'][angle]}
$('bones').onclick=()=>{wire=!wire;$('bones').classList.toggle('on',wire)}
$('scrub').oninput=()=>{if(playing)toggle();head=+$('scrub').value/1000}
function loop(now){
 const dt=Math.max(0,Math.min(.12,(now-last)/1000));last=now
 if(review){
  if(playing)head=(head+dt*rate/game.duration(clip))%1
  $('scrub').value=head*1000
  scene.review(game.review(clip,head),clip,angle,wire,head)
 }else{
  game.control(joyX+down('KeyD')-down('KeyA'),joyY+down('KeyW')-down('KeyS'),
   down('KeyQ')?-1:+(down('ShiftLeft')||down('ShiftRight')||Math.hypot(joyX,joyY)>.93),down('KeyE'),down('KeyC'),
   turn+dt*2.44*(down('ArrowRight')-down('ArrowLeft')),tilt+dt*(down('ArrowDown')-down('ArrowUp')))
  turn=tilt=0;game.frame(dt,innerWidth/innerHeight);scene.draw(v);hud()
 }
 requestAnimationFrame(loop)
}
if(location.hash==='#motion')studio(true)
loop(performance.now())
