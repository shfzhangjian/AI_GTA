import {createRenderer} from './renderer.js';
import {createCamera,clamp} from './camera.js';
import {createSeaAudio} from './audio.js';

const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const canvas=$('#ocean'), hud=$('#hud'), loading=$('#loading');
const audio=createSeaAudio();
let stopped=false;
function fail(e) {
  if(stopped) return;
  stopped=true;
  audio.setEnabled(false);
  console.error(e);
  loading.classList.remove('done');
  loading.hidden=false;
  $('.progress').hidden=true;
  $('#loading p').textContent=(e.message||String(e)).slice(0,900);
  const watch=$('#watch');
  if(location.protocol==='file:') watch.href='https://shfzhangjian.github.io/AI_GTA/pelagos/previews/dive.mp4';
  watch.hidden=false;
  $('#retry').hidden=false;
}
$('#retry').onclick=()=>location.reload();
function icon(button,name,label,key) {
  button.querySelector('use').setAttribute('href','#'+name);
  button.setAttribute('aria-label',label);
  button.title=label+' ('+key+')';
}
let noticeTimeout;
function notify(message) {
  clearTimeout(noticeTimeout);
  $('#notice').hidden=false;
  $('#notice').textContent=message;
  noticeTimeout=setTimeout(()=>$('#notice').hidden=true,2350);
}

async function main() {
  const renderer=await createRenderer(canvas,fail);
  if(stopped) return;
  const reefStart=new URLSearchParams(location.search).get('view')==='reef';
  const camera=createCamera(renderer.floatAt,reefStart?17.4:0);
  const state=camera.state;
  const modes=$$('[data-mode]');
  let quality=1, needsResize=true, dirty=true, lastMode;
  let lastStamp=0, count=0, sum=0, spare=0;
  function resize() {
    const selection=$('#quality').value;
    const width=canvas.clientWidth, height=canvas.clientHeight;
    const factor={auto:quality*1.22,low:.69,high:1,ultra:1.55}[selection];
    const maxArea={auto:3.7,low:1.16,high:4.2,ultra:8.3}[selection]*1e6;
    const scale=Math.min(factor*devicePixelRatio,Math.sqrt(maxArea/(width*height)),7680/Math.max(width,height));
    const w=Math.max(2,Math.round(width*scale)), h=Math.max(2,Math.round(height*scale));
    renderer.resize(w,h);
    needsResize=false;dirty=true;
    count=sum=0;
  }
  window.addEventListener('resize',()=>{needsResize=true;});
  // Hysteresis avoids quality changes during isolated loading or focus stalls.
  function budget(dt) {
    if($('#quality').value!=='auto'||document.hidden||state.paused||dt<=0||dt>.115) return;
    sum+=dt;count++;
    if(sum<2.5) return;
    const fps=count/sum;
    if(fps<26 && quality>.56) {
      quality=Math.max(.56,quality*.83);needsResize=true;spare=0;
    } else if(fps>44 && quality<1) {
      if(++spare>=3){quality=Math.min(1,quality+.09);needsResize=true;spare=0;}
    } else spare=0;
    sum=count=0;
  }
  const config=$('#config'), guide=$('#guide');
  function panel(p) {
    for(const [section,button] of [[config,$('#settings')],[guide,$('#help')]]) {
      section.hidden=section!==p;
      button.setAttribute('aria-expanded',String(!section.hidden));
    }
  }
  $('#settings').onclick=()=>panel(config.hidden?config:null);
  $('#help').onclick=()=>panel(guide.hidden?guide:null);
  $$('.close').forEach(b=>b.onclick=()=>panel(null));
  function immersive(hide) {
    panel(null);
    hud.classList.toggle('invisible',hide);
    document.body.classList.toggle('immersive',hide);
    hud.inert=hide;
    if(hide) notify('轻触画面或按 H 恢复界面');
    else $('#notice').hidden=true;
  }
  $('#hideUI').onclick=()=>immersive(true);
  function pause(to) {
    state.paused=to;
    icon($('#toggle'),to?'play':'pause',to?'继续':'暂停','空格');
    dirty=true;
  }
  $('#toggle').onclick=()=>pause(!state.paused);
  function setMode(mode) {
    panel(null);pause(false);
    camera.change(mode);
  }
  modes.forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
  let sound=false;
  $('#sound').onclick=async()=>{
    try{
      sound=!sound;
      await audio.setEnabled(sound);
    }catch(e){sound=false;notify('环境声暂时不可用');console.warn(e);}
    $('#sound').setAttribute('aria-pressed',String(sound));
    icon($('#sound'),sound?'volume-on':'volume-off',sound?'关闭环境声':'开启环境声','M');
  };
  $('#fullscreen').onclick=async()=>{
    try {
      if(document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { notify('浏览器未允许全屏，可使用 F11'); }
  };
  document.addEventListener('fullscreenchange',()=>{
    const on=!!document.fullscreenElement;
    icon($('#fullscreen'),on?'shrink':'expand',on?'退出全屏':'全屏','F');
  });
  const settings=['swell','speed','exposure'];
  function apply(name) {
    const v=+$('#'+name).value;
    state[name]=v;dirty=true;
    $('#'+name+'Value').value=(name==='exposure'?Math.round(v*100)+'%':String(+v.toFixed(2))+'×');
  }
  for(const name of settings) {
    apply(name);
    $('#'+name).oninput=()=>apply(name);
  }
  $('#quality').onchange=()=>{needsResize=true;quality=1;};
  $('#reset').onclick=()=>{
    for(const name of settings) {$('#'+name).value='1';apply(name);}
    $('#quality').value='auto';needsResize=true;quality=1;camera.center();
  };

  let totalDrag=0;
  const pointers=new Map();
  canvas.onpointerdown=e=>{
    if(e.button!==0) return;
    if(!config.hidden||!guide.hidden) {panel(null);return;}
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,[e.clientX,e.clientY]);totalDrag=0;
  };
  function adjust(delta){
    pause(false);camera.scroll(delta);
  }
  canvas.onpointermove=e=>{
    const pos=pointers.get(e.pointerId);
    if(!pos) return;
    const dx=e.clientX-pos[0],dy=e.clientY-pos[1];
    pointers.set(e.pointerId,[e.clientX,e.clientY]);
    totalDrag+=Math.abs(dx)+Math.abs(dy);
    if(pointers.size===1) {
      const scale=1.84/Math.min(940,Math.max(400,innerHeight));
      camera.look(-dx*scale,dy*scale);
    } else adjust(dy*5/innerHeight);
  };
  canvas.onpointerup=e=>{
    pointers.delete(e.pointerId);
    if(hud.inert && totalDrag<6) immersive(false);
  };
  canvas.onlostpointercapture=canvas.onpointercancel=e=>pointers.delete(e.pointerId);
  canvas.ondblclick=()=>camera.center();
  canvas.addEventListener('wheel',e=>{
    if(e.ctrlKey) return;
    e.preventDefault();
    adjust(clamp(e.deltaY*(e.deltaMode===1?.135:.0042),-1,1));
  },{passive:false});
  const keys=new Set();
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey) return;
    if(e.code==='Escape') {panel(null);if(hud.inert) immersive(false);return;}
    if(e.target.matches('select,input') && !config.hidden) return;
    if(e.code.startsWith('Arrow')) {keys.add(e.code);e.preventDefault();return;}
    if(e.repeat) return;
    switch(e.code) {
      case 'Digit1': setMode('auto');break;
      case 'Digit2': setMode('float');break;
      case 'Digit3': setMode('dive');break;
      case 'Space': pause(!state.paused);break;
      case 'KeyF': $('#fullscreen').click();break;
      case 'KeyM': $('#sound').click();break;
      case 'KeyR': camera.center();break;
      case 'KeyH': immersive(!hud.inert);break;
      case 'Slash': if(!hud.inert) $('#help').click();break;
      default:return;
    }
    e.preventDefault();
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',()=>keys.clear());
  document.addEventListener('visibilitychange',()=>{
    audio.update(state.t,state.depth,document.hidden||state.paused,state.amp);
    lastStamp=0;dirty=true;
  });
  function loop(stamp) {
    if(stopped)return;
    try{
      const elapsed=lastStamp ? Math.max(0,(stamp-lastStamp)/1000) : 0;
      lastStamp=stamp;
      budget(elapsed);
      if(needsResize) resize();
      const dt=Math.min(.085,elapsed);
      if(keys.size) {
        const axis=(a,b)=>Number(keys.has('Arrow'+a))-Number(keys.has('Arrow'+b));
        camera.look(axis('Right','Left')*dt,axis('Up','Down')*dt);
      }
      const moving=Math.abs(state.tilt-state.lookY)+Math.abs(state.pan-state.lookX)+Math.abs(state.swell-state.amp)>.0001;
      const cam=camera.step(dt);
      if(!state.paused||moving||dirty){
        renderer.draw(cam);dirty=false;
      }
      audio.update(cam.t,cam.depth,state.paused||document.hidden,cam.amp);
      if(lastMode!==state.mode){
        for(const b of modes) b.setAttribute('aria-pressed',String(b.dataset.mode===state.mode));
        lastMode=state.mode;
      }
      const depth=Math.max(0,cam.depth).toFixed(1);
      if($('#meters').value!==depth) $('#meters').value=depth;
      requestAnimationFrame(loop);
    }catch(e){fail(e);}
  }
  hud.hidden=false;
  loop(performance.now());
  if(!stopped){
    loading.classList.add('done');
    setTimeout(()=>{if(!stopped)loading.hidden=true;},540);
  }
}
main().catch(fail);
