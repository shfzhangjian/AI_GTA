import * as T from 'three';
import {createWorld} from './world.js';
import {createHud,$} from './hud.js';
import {createCity} from './city.js';
import {createAudio} from './audio.js';
import {createGame} from './game.js';

function start(){
  const canvas=$('#world'),menu=$('#menu'),keys=new Set(),audio=createAudio();
  const world=createWorld(canvas),city=createCity(world.scene),hud=createHud(city);
  const game=createGame(world,city,hud,audio,keys,show);
  const {g}=game;
  const timer=new T.Timer();timer.connect(document);
  function clear(){keys.clear();g.drag=false}
  function show(type='pause'){
    if(menu.open)return;
    clear();g.paused=true;
    const details={
      pause:['PAUSED','战术暂停','继续游戏'],
      win:['COMPLETED','战区已清空','自由探索'],
      lose:['OFFLINE','机体损毁','再次出击']
    }[type];
    $('#tag').textContent='RIFT DRIVE   //   '+details[0];$('#menu h1').textContent=details[1];
    $('#result').textContent=type==='pause'?'':('行动用时 '+Math.floor(g.elapsed/60)+' 分 '+Math.floor(g.elapsed%60)+' 秒　击破 '+g.kills+'　建筑破坏 '+g.cityHits);
    $('#resume').textContent=details[2];$('#restart').hidden=type==='lose';
    menu.showModal();$('#resume').focus();audio.update(g);
  }
  function resume(reset=false){
    if(!menu.open)return;
    menu.close();if(reset||g.end==='lose')game.reset();
    g.end=null;g.paused=false;g.finish=0;
    timer.reset();audio.update(g);audio.event('ui');
  }
  function toggle(){
    if(menu.open)resume();else if(!g.end)show();
  }
  function mute(){
    const el=$('#audio');audio.mute(!el.checked);
    $('#sound use').setAttribute('href',el.checked?'#audioOn':'#audioOff');
    $('#sound').setAttribute('aria-pressed',String(!el.checked));
  }
  async function full(){
    try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
    catch{hud.notify('当前浏览器不支持全屏')}
  }
  $('#marker').addEventListener('click',()=>{if(g.progress===2)game.returnToRoute()});
  function press(code){
    if(g.paused||g.end)return;
    keys.add(code);
    if(['Digit1','Digit2','Digit3'].includes(code))game.transform(+code[5]-1);
    if(code==='KeyF')game.transform((g.form+1)%3);
    if(code==='KeyE')game.pulse();
    if(code==='KeyR')game.returnToRoute();
  }
  $('#pause').onclick=toggle;
  $('#resume').onclick=()=>resume();$('#restart').onclick=()=>resume(true);
  $('#full').onclick=full;
  $('#sound').onclick=()=>{$('#audio').checked=!$('#audio').checked;mute()};
  $('#audio').onchange=mute;
  $('#lean').checked=world.low;$('#lean').onchange=e=>world.quality(e.target.checked);
  $('#calm').checked=g.calm;$('#calm').onchange=e=>{g.calm=e.target.checked};
  menu.addEventListener('cancel',e=>{e.preventDefault();resume()});
  for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{game.transform(+b.dataset.mode);b.blur()};
  for(const b of document.querySelectorAll('[data-key]')){
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(b.dataset.key)};
    b.onlostpointercapture=()=>keys.delete(b.dataset.key);
  }
  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.repeat){if(e.code==='Space')e.preventDefault();return}
    audio.unlock();
    if(e.code==='KeyM'){$('#sound').click();return}
    if(e.code==='KeyV'){full();return}
    if(e.code==='KeyP'||e.code==='Escape'){e.preventDefault();toggle();return}
    if(g.paused)return;
    if(e.code==='Space'&&document.activeElement.matches('button:focus-visible'))return;
    if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
    press(e.code);
  });
  addEventListener('keyup',e=>keys.delete(e.code));
  addEventListener('pointerdown',()=>audio.unlock(),true);
  canvas.oncontextmenu=e=>e.preventDefault();
  let last=0;
  canvas.onpointerdown=e=>{
    if(g.paused)return;
    canvas.setPointerCapture(e.pointerId);
    if(e.button===2||e.pointerType==='touch'){
      if(e.timeStamp-last<330){g.orbit=g.orbitY=g.orbitHold=0}
      else g.drag=true;
      last=e.timeStamp;
    }else if(e.button===0)press('Space');
  };
  canvas.onpointermove=e=>{
    if(!g.drag)return;
    g.orbit+=e.movementX*.006;g.orbitY=T.MathUtils.clamp(g.orbitY-e.movementY*.004,-.85,.21);g.orbitHold=1.4;
  };
  canvas.onpointerup=canvas.onpointercancel=()=>{keys.delete('Space');g.drag=false};
  addEventListener('blur',clear);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){clear();if(g.started&&!g.paused&&!g.end)show()}
  });
  let refresh=true;
  addEventListener('resize',()=>{refresh=true});
  const test=new URLSearchParams(location.search).has('test');
  function advance(seconds) {
    const n=Math.max(1,Math.ceil(seconds*60));
    for(let i=0;i<n;i++){
      game.step(seconds/n);
      if(i%2===0&&i<n-1&&!g.paused)game.render(seconds/n*2,false);
    }
    game.render(Math.min(.016,seconds));audio.update(g);
  }
  if(test)window.sim={...game,advance,world,city,keys};
  let started=false;
  function loop(){
    if(test&&started){if(refresh){game.render(0);refresh=false}return}
    timer.update();
    const dt=Math.min(.085,Math.max(0,timer.getDelta()));
    if(g.paused&&!refresh)return;
    if(!g.paused){
      const n=Math.max(1,Math.ceil(dt*60));
      for(let i=0;i<n;i++)game.step(dt/n);
    }
    game.render(dt);audio.update(g);refresh=false;
    if(!started){$('#loading').hidden=true;started=true}
  }
  world.renderer.setAnimationLoop(loop);
}
try{start()}catch(e){
  console.error(e);$('#loading span').textContent='无法启动游戏，请在支持 WebGL 2 的浏览器中打开并启用硬件加速。';
}
