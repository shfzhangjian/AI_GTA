// Decode locally. Never follow URLs from the camera or an imported image.
import jsQR from 'jsqr'
import {validCode} from './network.js'

export function invitation(value,kind='room'){
  try{
    const u=new URL(value)
    const code=new URLSearchParams(u.hash.slice(1)).get(kind)||u.searchParams.get(kind)
    const dir=url=>url.pathname.replace(/index\.html$/,'')
    if(u.origin===location.origin&&dir(u)===dir(location)&&code&&validCode(code))return code
  }catch{}
  return ''
}

export function scanInvitation(onCode){
  if(document.getElementById('scanner'))return
  const modal=document.createElement('dialog')
  modal.id='scanner'
  modal.setAttribute('aria-label','扫码加入房间')
  modal.innerHTML=`
    <style>
      #scanner{width:min(410px,94vw);max-height:93dvh;overflow:auto;overscroll-behavior:contain;background:#11283b;color:#eaf7ff;
        border:1px solid #496982;border-radius:15px;padding:18px;text-align:center;margin:auto;box-shadow:0 16px 80px #0009}
      #scanner::backdrop{background:#06121fcb}
      #scanner h2{font-size:20px;margin:0 0 14px}
      #scanner p{font-size:13px;line-height:1.65;color:#c4d8e8;margin:10px 0}
      #scanner button,#scanner label{display:inline-flex;position:relative;align-items:center;justify-content:center;min-height:42px;padding:0 12px;
        background:#213f57;border:1px solid #52718a;color:white;border-radius:8px;font-size:14px;cursor:pointer}
      #scanner label:focus-within{outline:2px solid white}
      #scanner input{opacity:0;position:absolute;inset:0;width:100%;height:100%;cursor:pointer}
      #scanner #scan-camera{background:#74e3fb;color:#102638;font-weight:700}
      #scanner #scan-cancel{background:none;border:0;color:#a4c6db}
      #scanner video{width:100%;height:min(38dvh,320px);object-fit:contain;background:#071722;border-radius:10px}
      #scanner #scan-status{color:#83e9ff}
    </style>
    <h2>扫码加入房间</h2>
    <video muted playsinline hidden></video>
    <p>对准房主的邀请二维码，或从相册读取截图。<br>识别在本机完成，照片和画面不会上传。</p>
    <div><button id="scan-camera">打开摄像头</button>
      <label>选择图片<input type="file" accept="image/*" id="scan-file" aria-label="选择二维码图片"></label></div>
    <p id="scan-status" role="status"></p>
    <button id="scan-cancel">返回联机大厅</button>`
  document.body.append(modal)
  const video=modal.querySelector('video'),status=modal.querySelector('#scan-status'),open=modal.querySelector('#scan-camera')
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true})
  let stream,timer,rev=0
  function stop(){
    ++rev;clearTimeout(timer)
    stream?.getTracks().forEach(track=>track.stop())
    stream=null;video.srcObject=null;video.hidden=true;open.disabled=false
  }
  function close(){
    stop();window.removeEventListener('pagehide',close)
    window.removeEventListener('keydown',escape,true)
    modal.close();modal.remove()
  }
  function escape(e){
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close()}
  }
  function read(src,w,h,limit){
    if(!w||!h)return false
    const s=Math.min(1,limit/Math.max(w,h))
    canvas.width=Math.max(1,Math.round(w*s));canvas.height=Math.max(1,Math.round(h*s))
    ctx.drawImage(src,0,0,canvas.width,canvas.height)
    const image=ctx.getImageData(0,0,canvas.width,canvas.height)
    const result=jsQR(image.data,image.width,image.height,{inversionAttempts:'dontInvert'})
    if(!result)return false
    const watch=invitation(result.data,'watch')
    const code=watch||invitation(result.data)
    if(!code){status.textContent='请使用本游戏的房间邀请二维码';return true}
    close();onCode(code,!!watch);return true
  }
  function poll(){
    if(!stream)return
    if(video.readyState>=2)read(video,video.videoWidth,video.videoHeight,800)
    if(stream)timer=setTimeout(poll,175)
  }
  open.onclick=async()=>{
    stop();const now=rev
    open.disabled=true;status.textContent='请允许使用摄像头'
    try{
      const next=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false})
      if(rev!==now)return next.getTracks().forEach(t=>t.stop())
      stream=next;video.srcObject=stream;video.hidden=false
      await video.play()
      if(rev===now){status.textContent='请将二维码完整放入画面';poll()}
    }catch{
      if(rev===now){stop();status.textContent='无法访问摄像头，请检查权限或选择二维码图片'}
    }
  }
  modal.querySelector('#scan-file').onchange=async e=>{
    const file=e.target.files[0]
    if(!file)return
    stop();const now=rev
    const url=URL.createObjectURL(file),image=new Image()
    status.textContent='正在识别…'
    try{
      image.src=url;await image.decode()
      if(now===rev&&!read(image,image.naturalWidth,image.naturalHeight,2048))status.textContent='没有识别到二维码，请裁剪到二维码周围再试'
    }catch{status.textContent='图片无法读取，请换一张截图'}
    finally{URL.revokeObjectURL(url);e.target.value=''}
  }
  modal.querySelector('#scan-cancel').onclick=close
  modal.oncancel=e=>{e.preventDefault();close()}
  window.addEventListener('pagehide',close)
  window.addEventListener('keydown',escape,true)
  modal.showModal()
}
