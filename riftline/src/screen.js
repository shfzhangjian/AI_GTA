// Keep the canvas, HUD and dialogs in the same visible rectangle when a mobile
// browser animates its toolbar, rotates, or enters/leaves native fullscreen.
export function setupScreen(icon,toast){
  const root=document.documentElement
  const viewport=window.visualViewport
  let frame=0,changing=false
  function fit(){
    frame=0
    const width=Math.round(viewport?.width||innerWidth)
    const height=Math.round(viewport?.height||innerHeight)
    if(width<1||height<1)return
    const style=document.body.style
    // Safari's toolbar can consume a third of the landscape viewport.
    // Size the touch zones against the actual visible window, not screen pixels.
    style.setProperty('--play-width',width+'px')
    style.setProperty('--play-height',height+'px')
    const values={width,height,top:Math.round(viewport?.offsetTop||0),left:Math.round(viewport?.offsetLeft||0)}
    for(const [key,value] of Object.entries(values)){
      if(style[key]!==value+'px')style[key]=value+'px'
    }
  }
  function requestFit(){if(!frame)frame=requestAnimationFrame(fit)}
  fit()
  for(const event of ['resize','pageshow','orientationchange'])window.addEventListener(event,requestFit)
  viewport?.addEventListener('resize',requestFit)
  viewport?.addEventListener('scroll',requestFit)
  // Some embedded WebKit views still pan on multi-finger gestures. Keep form
  // fields and the scrollable settings panels out of this handler.
  for(const id of ['viewport','hud']){
    document.getElementById(id).addEventListener('touchmove',e=>{
      if(e.cancelable)e.preventDefault()
    },{passive:false})
  }
  const active=()=>!!(document.fullscreenElement||document.webkitFullscreenElement)
  function sync(){
    const full=active()
    const title=full?'退出全屏':'全屏'
    for(const button of document.querySelectorAll('[data-fullscreen]')){
      button.title=title
      button.setAttribute('aria-label',title)
      button.setAttribute('aria-pressed',String(full))
      button.innerHTML=icon(full?'minimize':'maximize')+(button.hasAttribute('data-label')?'<span>'+title+'</span>':'')
    }
    requestFit()
  }
  async function toggle(){
    if(changing)return
    changing=true
    try{
      if(active()){
        const exit=document.exitFullscreen||document.webkitExitFullscreen
        await exit.call(document)
      }else if(document.fullscreenEnabled!==false&&root.requestFullscreen){
        await root.requestFullscreen({navigationUI:'hide'})
      }else if(root.webkitRequestFullscreen&&document.webkitFullscreenEnabled!==false){
        await root.webkitRequestFullscreen()
      }else if(navigator.standalone||matchMedia('(display-mode: standalone)').matches){
        toast('已在独立窗口中运行')
      }else{
        toast('浏览器不支持网页全屏，画面已固定。可尝试添加到主屏幕后打开。')
      }
    }catch{
      toast('浏览器未允许切换全屏，画面仍会固定在可见区域。')
    }finally{
      changing=false
      sync()
    }
  }
  document.addEventListener('fullscreenchange',sync)
  document.addEventListener('webkitfullscreenchange',sync)
  document.addEventListener('webkitfullscreenerror',()=>toast('浏览器未允许全屏，画面已固定。'))
  sync()
  return {sync,toggle}
}
