import {tracks,trackById} from './tracks.js'
import {carById} from './garage.js'
import {weatherChoices,weatherLabel} from './weather.js'

const endpoint='/api/lan/'
const escapes={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}
export const htmlText=value=>String(value).replace(/[&<>"']/g,character=>escapes[character])

async function request(path,data,keepalive=false){
 const options=data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),keepalive}:{cache:'no-store'}
 const res=await fetch(endpoint+path,options)
 const result=await res.json()
 if(!res.ok)throw Error(result.error||'连接失败。')
 return result
}
export async function lanHost(){
 if(!['http:','https:'].includes(location.protocol))return null
 const health=await request('health').catch(()=>null)
 if(health?.game!=='coast-gt'||health.version!==1)return null
 const url=new URL(location.origin)
 if(['localhost','127.0.0.1','[::1]'].includes(url.hostname)&&health.addresses?.[0])url.hostname=health.addresses[0]
 return url.origin+'/'
}

export async function openRoom(mode,payload,events){
 const {state,...identity}=await request(mode,payload)
 const stream=new EventSource(endpoint+'events?'+new URLSearchParams(identity))
 let closed=false,disconnectTimer,inputAt=0,inFlight=false,lastInput=''
 stream.addEventListener('room',event=>{
  if(closed)return
  clearTimeout(disconnectTimer);disconnectTimer=null
  events.room(JSON.parse(event.data))
 })
 stream.addEventListener('snapshot',event=>{if(!closed)events.snapshot(JSON.parse(event.data))})
 stream.onerror=()=>{
  if(closed||disconnectTimer)return
  events.status('正在重连房间…')
  disconnectTimer=setTimeout(()=>events.disconnect(),12500)
 }
 const send=(action,data,keepalive=false)=>request('action',{...identity,action,...data},keepalive)
 function input(controls,now){
  const key=JSON.stringify(controls)
  if(closed||inFlight||now-inputAt<45||(lastInput===key&&now-inputAt<190))return
  inputAt=now;lastInput=key;inFlight=true
  send('input',controls).catch(()=>{}).finally(()=>{inFlight=false})
 }
 function close(){
  if(closed)return
  closed=true;clearTimeout(disconnectTimer);stream.close()
  send('leave',{},true).catch(()=>{})
 }
 return {id:identity.player,state,send,input,close}
}

export function entryMarkup(car,inviteCode){
 return `<p>让同一 Wi‑Fi 或有线局域网的玩家打开房主的游戏地址。车辆使用你当前在车库选择的 ${car.name}。</p>
 <form id="lan-entry" class="lan-form">
  <label>车手昵称<input id="lan-name" maxlength="16" placeholder="车手"></label>
  <label>房间码<input id="lan-code" maxlength="5" value="${htmlText(inviteCode)}" spellcheck="false" autocapitalize="characters" placeholder="加入时填写"></label>
  <div class="lan-actions"><button type="submit" class="primary" value="create">创建房间</button><button type="submit" class="action" value="join">加入房间</button></div>
 </form><p class="lan-status" id="lan-status" role="status"></p>`
}
export function roomMarkup(room,id,invite){
 const host=room.host===id,me=room.players.find(p=>p.id===id),grid=room.players
 const options=tracks.map(t=>`<option value="${t.id}" ${t.id===room.track?'selected':''}>${t.name}</option>`).join('')
 const weather=weatherChoices.map(([id,label])=>`<option value="${id}" ${id===room.weather?'selected':''}>${label}</option>`).join('')
 const laps=[1,2,3].map(l=>`<option value="${l}" ${l===room.laps?'selected':''}>${l} 圈</option>`).join('')
 return `<div class="room-invite"><div><span>房间码</span><strong>${room.code}</strong></div>
 <div><label for="lan-invite">邀请链接</label><input id="lan-invite" value="${htmlText(invite+'?room='+room.code)}" readonly></div></div>
 <div class="lan-config">${host?
  `<label>赛道<select id="lan-track">${options}</select></label><label>圈数<select id="lan-laps">${laps}</select></label><label class="lan-weather">比赛天气<select id="lan-weather">${weather}</select></label>`:
  `<span>${trackById(room.track).name}</span><span>${room.laps} 圈</span><span class="lan-weather">${weatherLabel(room.weather)}</span>`}</div>
 <ul class="room-players" aria-label="房间玩家">
 ${grid.map(p=>`<li><b>${htmlText(p.name)}${p.id===id?' · 你':''}</b><span>${carById(p.model).name}</span><small>${!p.connected?'连接中':p.id===room.host?'房主':p.ready?'已准备':'未准备'}</small></li>`).join('')}
 </ul>
 <div class="lan-actions">
 ${host?`<button class="primary" id="lan-start" ${grid.length<2||grid.some(p=>!p.connected||(!p.ready&&p.id!==id))?'disabled':''}>开始比赛</button>`:
 `<button class="primary" id="lan-ready">${me?.ready?'取消准备':'准备'}</button>`}
 <button class="action" id="lan-exit">退出房间</button>
 </div><p class="lan-status" id="lan-status" role="status"></p>`
}
