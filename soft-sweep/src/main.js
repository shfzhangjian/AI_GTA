import {createTyre} from './tyres.js';
import {dragFraction} from './resistance.js';
import {waterImpact} from './water-impact.js';
import * as T from 'three';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {Runoff} from './runoff.js';
import {View} from './camera.js';
import {createSurface,keyboard,photo,loadImages,ids,names} from './surfaces.js';
import {Grains} from './grains.js';
import {Hand,tools} from './tools.js';
import {W,COLS,CELL,clamp} from './soil.js';

const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
const buttons=$$('#dock button'),items=$$('.choices button'),stage=$('#stage'),play=$('#play');
const filters=$$('.filters button'),groups=[1,1,1,1,1,1,2,2,3,3,4,4,4,4,5,5,5];
const tyreNames=['静音公路胎','全地形越野胎','冰雪防滑胎'],repairButtons=$$('#repair button');
const repairTools=['pull','patch','cut','soap','roll'];
const rig=new T.Group();
const levelCount=ids.length+tyreNames.length;
const forceBar=$('#pressure'),forceReadout=$('output[for="pressure"]');
let forceSet=.65,pen=null,heavy=false;
function filterItems(i){
  filters.forEach((el,k)=>el.setAttribute('aria-pressed',i===k));
  items.forEach((el,k)=>el.hidden=i!==0&&groups[k]!==i);
  $('#items').scrollTop=0;
}
const audio=new CleanAudio(),view=new View(),scene=new T.Scene();
const p={force:.65,shed:0,tool:'air',active:false,x:0,z:0,u:.5,v:.5,hover:false,speed:0,time:0,dirX:0,dirZ:0,zoom:0,camera:view.camera,range:1};
const scenes=[],contacts=new Map();
let render,images,model,s,hand,grains,runoff,volume=.74,lastVolume=.74;
let orbit=false,action='',openPanel=null,dirty=true,previous=0,lastMotion=0,guide=null;
let score=-1,changedAt=0,pressAt=0,light,desk,touchDelay=0;
const touchDevice=matchMedia('(pointer:coarse)').matches;
function setupScene(){
  render=new T.WebGLRenderer({canvas:play,antialias:true,powerPreference:'high-performance'});
  render.toneMapping=T.NeutralToneMapping;render.toneMappingExposure=1.04;
  render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap;
  render.shadowMap.autoUpdate=false;render.shadowMap.needsUpdate=true;
  scene.background=new T.Color(0xefd6b0);
  const hdr=new HDRLoader().parse(Uint8Array.from(atob(photos.studio),c=>c.charCodeAt(0)).buffer);
  const room=new T.DataTexture(hdr.data,hdr.width,hdr.height,T.RGBAFormat,hdr.type);
  room.flipY=true;room.colorSpace=T.LinearSRGBColorSpace;room.mapping=T.EquirectangularReflectionMapping;
  room.magFilter=room.minFilter=T.LinearFilter;room.needsUpdate=true;
  const pm=new T.PMREMGenerator(render);
  scene.environment=pm.fromEquirectangular(room).texture;
  scene.environmentIntensity=.84;scene.environmentRotation.y=-.65;
  scene.fog=new T.Fog(0xefd6b0,575,1220);
  room.dispose();pm.dispose();
  const sun=light=new T.DirectionalLight(0xfff0de,2.15);
  sun.position.set(-126,258,-146);
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-208,right:208,top:177,bottom:-177,near:9,far:650});
  sun.shadow.normalBias=.13;sun.shadow.bias=-.000085;sun.shadow.camera.updateProjectionMatrix();
  scene.add(sun,new T.HemisphereLight(0xfff8ee,0xffddbd,.63));
  const ground=photo(images.desk);
  ground.wrapT=ground.wrapS=T.MirroredRepeatWrapping;
  ground.repeat.set(2800/470,2800/265);ground.offset.set(.5-ground.repeat.x/2,.5-ground.repeat.y/2);
  const g=new T.MeshStandardMaterial({map:ground,roughness:.86});
  g.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 uvDesk = vMapUv;
      vec2 outer = abs(uvDesk-.5);
      float border = smoothstep(.437,.5,max(outer.x,outer.y));
      vec2 woodUV=vec2(.31,.23)+(.5-.5*abs(mod(uvDesk*3.8,2.)-1.))*vec2(.71,1.14);
      vec4 original=texture2D(map,uvDesk);
      vec4 extend=texture2D(map,woodUV);
      diffuseColor*=mix(original,extend,border);
    `);
  };
  desk=new T.Mesh(new T.PlaneGeometry(2800,2800),g);desk.rotation.x=-Math.PI/2;desk.position.y=-.05;
  desk.receiveShadow=true;scene.add(desk);
  const contact=new T.MeshBasicMaterial({transparent:true,depthWrite:false});
  const shade=new T.Mesh(new T.PlaneGeometry(1,1),contact);shade.rotation.x=-Math.PI/2;
  shade.position.y=.06;scene.add(shade);desk.userData.shade=shade;
  const grad=document.createElement('canvas');grad.width=512;grad.height=320;
  const ctx=grad.getContext('2d');
  ctx.filter='blur(10px)';ctx.fillStyle='#46180872';ctx.fillRect(24,25,464,270);
  contact.map=new T.CanvasTexture(grad);contact.map.colorSpace=T.SRGBColorSpace;
  scene.add(rig);
  hand=new Hand(rig);grains=new Grains(rig,audio);
  hand.impact=(...args)=>waterImpact(grains,...args);
  hand.runoff=grains.runoff=runoff=new Runoff(rig);
}
function layout(){
  render.setPixelRatio(Math.min(Math.max(devicePixelRatio||1,touchDevice?1:1.22),2.25,Math.sqrt(5600000/(innerWidth*innerHeight))));
  render.setSize(innerWidth,innerHeight,false);
  if(s){view.home(s);stop()}
  dirty=true;
}
function panel(id){
  stop();
  for(const el of $$('.panel')){
    el.hidden=id!==el.id;
    $('[aria-controls="'+el.id+'"]').setAttribute('aria-expanded',String(!el.hidden));
  }
  openPanel=id;
  if(id&&s?.tyre)audio.tyreLoop?.(0,0,0,0,0,0);
  if(id==='items')items.forEach((btn,i)=>{
    const level=scenes[i];
    btn.setAttribute('aria-current',String(s===level));
    btn.querySelector('small').textContent=level?.done?(i>=ids.length?'已修复':'已清洁'):level?.percent>0?(i>=ids.length?'修复度 ':'清洁度 ')+level.percent+'%':i>=ids.length?'拔钉补胎':'待清洁';
  });
}
function select(i,reset=false){
  panel();
  if(!reset&&s&&s===scenes[i])return;
  if(s){
    if(s.comparing)compare(false);
    if(s.tyre)audio.tyreLoop?.(0,0,0,0,0,0);
    scene.remove(s.root);
    if(!s.tyre)s.uni.swTool.value.set(0,0,0,0);
  }
  const newSeed=reset?(Math.random()*0xffffffff)>>>0:8137+i*41;
  const fresh=!scenes[i];
  if(fresh)scenes[i]=i>=ids.length?createTyre(i-ids.length,newSeed):createSurface(i,model,images,newSeed);
  else if(reset)scenes[i].reset(newSeed);
  s=scenes[i];
  rig.visible=!s.tyre;
  if(!s.tyre&&(reset||fresh))grains.scatter(s);
  if(light){
    const y=s.tyre?196:0;
    light.position.y=258+y;light.target.position.set(0,y,0);
    light.target.updateMatrixWorld();
    const span=s.tyre?345:208;
    Object.assign(light.shadow.camera,{left:-span,right:span,top:s.tyre?332:177,bottom:s.tyre?-332:-177,far:s.tyre?860:650});
    light.shadow.camera.updateProjectionMatrix();
  }
  grains.fx.length=0;
  hand.cloth.rinse();
  p.soiled=p.saturation=p.bladeLoad=0;
  p.waterImpact=0;
  runoff?.reset();
  render.shadowMap.needsUpdate=true;scene.add(s.root);
  const shade=desk.userData.shade;
  desk.visible=shade.visible=!(s.window||s.wall);
  if(s.tyre)shade.scale.set(s.patchLength*1.68+64,196+s.drop*.65,1);
  else shade.scale.set(s.width*1.114,s.depth*1.19,1);
  document.body.classList.toggle('tyre',!!s.tyre);
  const label=s.tyre?'修复度':'清洁度';
  $('#status span').textContent=label;$('#status').setAttribute('aria-label',label);
  $('#reset').title=s.tyre?'重新补胎':'重新清洁';$('#reset').setAttribute('aria-label',$('#reset').title);
  $('#confirm h2').textContent=s.tyre?'重新修补这条轮胎？':'重新清洁这件物品？';
  $('#stage').setAttribute('aria-label',s.tyre?'轮胎工坊，拔出钉子后补好钉孔':'清洁工作台，按住并拖动工具清理物品');
  $('#name').textContent=names[i]??tyreNames[i-ids.length];$('#loading').hidden=true;
  score=-1;guide=null;$('#guide').hidden=true;
  setOrbit(false);doneUI();view.home(s);
  choose(s.tyre?3:s.kind===0?2:s.kind===8||s.kind===9?5:s.wall||s.window?3:0);
  if(s.tyre)repairStatus();else updateStatus();
  dirty=true;
}
function doneUI(){
  $('#brushBar').hidden=$('#bristleCam').hidden=s.done||s.tyre||p.tool!=='brush';
  $('#rinsePad').hidden=s.done||p.tool!=='cloth';
  $('#dock').hidden=s.done||s.tyre;
  $('#reading').hidden=true;
  $('#tyreInfo').hidden=$('#repair').hidden=s.done||!s.tyre;$('#hint').hidden=s.done;
  $('.victory strong').textContent=s.tyre?'修补完成':'焕然一新';
  $('#finished').hidden=!s.done;
  $('#next span').textContent=items.every((el,i)=>scenes[i]?.done)?'再来一轮':'下一件';
}
function choose(n){
  if(!s||s.done)return;
  if(s.tyre&&n>=repairTools.length)return;
  if(view.side&&s.tyre&&n!==4)view.sideView(p.time,false);
  p.tool=s.tyre?repairTools[n]:tools[n];setOrbit(false);
  repairButtons.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.tool===p.tool)));
  $('#brushBar').hidden=$('#bristleCam').hidden=p.tool!=='brush';
  $('#rinsePad').hidden=p.tool!=='cloth';
  buttons.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===n)));
  pressAt=p.time;hint();dirty=true;
}
function setOrbit(v){
  orbit=v;$('#orbit').setAttribute('aria-pressed',String(v));
  $('#orbit span').textContent=v?(s.tyre?'返回补胎':'返回清洁'):'旋转视角';
  stop();hint();
}
function repairStatus(){
  const count=s.sites.length,working=s.selected;
  const verified=s.sites.filter(q=>q.verified).length;
  const progress=working?.trimmed?working.check:working?.[p.tool];
  const label=working?.trimmed&&!working.verified&&working.check>0?'复检中':
    s.working?({pull:'拔钉中',patch:'压实中',cut:'切边中'})[p.tool]:'已验 '+verified+' / '+count;
  const show=(id,v)=>{const el=$(id);if(el.textContent!==v)el.textContent=v};
  show('#siteCount span',label);
  $('#siteCount progress').value=(s.working||working?.check>0)?progress:verified/count;
  const onSide=view.side;
  if($('#sideCam').getAttribute('aria-pressed')!==String(onSide)){
    $('#sideCam').setAttribute('aria-pressed',String(onSide));show('#sideCam span',onSide?'看胎面':'看胎侧');
  }
  const nail=p.tool==='pull'&&working&&!working.pulled?working:null;
  $('#reading').hidden=s.done||(!nail&&!onSide);
  if(nail||onSide){
    const f=nail?.spec;
    show('#reading strong',nail?f.name:'接地形变');
    show('#reading span',nail?
      'Ø'+f.diameter.toFixed(1)+' × '+Math.round(f.length)+' mm · '+Math.round(f.angle*180/Math.PI)+'° · 入胎 '+(f.depth*(1-nail.pull)).toFixed(1)+' mm':
      '压缩 '+(s.drop-s.loss).toFixed(1)+' mm · 接地长度 '+Math.round(s.patchLength)+' mm');
    $('#reading').style.setProperty('--force',Math.round((nail?nail.force:(s.drop-s.loss)/36)*100)+'%');
  }
  const kpa=Math.round(s.pressure);
  if($('#psi').textContent!==String(kpa)||$('#airPump').dataset.pump!==String(s.pumping)){
    show('#psi',String(kpa));show('#pumpLabel',s.pumping?'补气中':s.pressure<40?'请补气':'补气');
    $('#airPump').classList.toggle('low',s.pressure<40);
    $('#airPump').dataset.pump=s.pumping;
    $('#dial').style.strokeDasharray=(100*kpa/s.nominal)+' 100';
  }
  if(score!==s.percent){
    score=s.percent;show('#score',score+'%');$('#fill').style.width=score+'%';
    $('#status').setAttribute('aria-valuenow',String(score));
  }
  const guide=$('#guide');
  guide.hidden=true;
  if(!s.done&&!orbit&&!p.active&&!openPanel&&!view.transition&&!working&&!s.grabbed&&Math.abs(s.omega)<.035&&
    p.time-pressAt>1.6&&p.tool!=='roll'){
    const targets=s.sites.filter(q=>q.visibleToUser&&s.eligible(q,p.tool));
    targets.sort((a,b)=>Math.abs(a.x)-Math.abs(b.x));
    for(const q of targets){
      const [x,y]=view.screen(q.x,q.y+1,q.z);
      if(x<14||x>innerWidth-14||y<40||y>innerHeight-80)continue;
      Object.assign(guide.style,{left:x+'px',top:y+'px'});guide.hidden=false;break;
    }
  }
  if(!s.done)hint();
}
function workshop(dt){
  if(s.done)return;
  if(p.active){
    const x=p.tx-p.x,z=p.tz-p.z,d=Math.hypot(x,z);
    p.speed=clamp(d/(dt*225));
    if(d>.01){p.dirX=x/d;p.dirZ=z/d}
    p.x=p.tx;p.z=p.tz;
  }
  const old=s.roll,axle=s.axle;
  const pan=(x,z)=>clamp(view.screen(x,s.floorAt(x,z),z)[0]/innerWidth*2-1,-1,1);
  s.step(p,dt,(type,strength,x,z,extra)=>audio.tyre?.(type,strength,pan(x,z),s.kind-ids.length,extra));
  if(old!==s.roll||s.working||Math.abs(axle-s.axle)>.0001)render.shadowMap.needsUpdate=true;
  const focus=s.selected;
  const lift=s.working&&p.tool==='pull'&&focus?.spec?
    (focus.spec.length-focus.spec.depth+focus.spec.depth*focus.pull)*.7:0;
  const track=s.focusLift||0;
  s.focusLift=track+(lift-track)*(1-Math.exp(-(lift?12:6)*dt));
  if(s.focusLift<.001)s.focusLift=0;
  if(Math.abs(axle-s.axle)>.00001||s.focusLift!==track){
    view.pose();
    desk.userData.shade.scale.set(s.patchLength*1.68+64,196+s.drop*.65,1);
  }
  const lead=s.panSite;
  if(s.started)audio.tyreLoop?.(Math.max(.0001,s.pressure),s.flow,lead?pan(lead.x,lead.z):0,s.kind-ids.length,Math.abs(s.omega),s.wet);
  if(s.done){
    stop();s.finish=p.time;audio.complete();doneUI();view.finish(p.time);
  }
  repairStatus();
}
function findSpot(direction){
  if(!s?.tyre||s.done)return;
  stop();view.home(s);setOrbit(false);pressAt=p.time;
  const q=s.nextSpot(direction);
  if(q)choose(q.trimmed?3:q.patched?2:q.pulled?1:3);
}
function pump(){
  if(!s?.tyre||s.done)return;
  s.started=true;s.pumping=s.pressure<s.nominal;
}
function repairHint(){
  if(orbit)return '拖动旋转视角，点返回补胎继续操作';
  if(s.finishing)return '全部复检通过，正在恢复胎压';
  if(view.side)return s.pumping?'补气中 · 观察轮轴抬升与胎侧恢复':'拖动滚胎观察接地 · 点气压表补气';
  if(s.pressure<40&&!s.pumping)return '胎压过低，点左上方气压表补气后再复检';
  if(s.grabbed||Math.abs(s.omega)>.3)return '松手后惯性滚动，按住胎面停下';
  if(s.noticeTime>0&&!s.working)return s.notice;
  if(s.sites.some(q=>q.trimmed&&!q.verified&&q.check>0))return '观察切口，检查还有没有气泡';
  if(p.tool==='roll')return '沿胎面拖动找钉子 · 点左右箭头定位';
  const left=s.sites.filter(q=>q.visibleToUser&&!q.verified);
  if(!left.length)return '拖动滚轮胎或点右上箭头找下一处';
  if(!left.some(q=>s.eligible(q,p.tool))){
    const q=left.sort((a,b)=>Math.abs(a.x)-Math.abs(b.x))[0];
    return q.trimmed?'切口喷肥皂水复检':q.patched?'选修边刀横切多余胶条':q.pulled?'换补胎锥封孔':'换拔钉钳，夹住钉头左右晃动';
  }
  if(p.tool==='soap'){
    if(left.some(q=>q.trimmed))return '朝切平的胶条喷水，松手观察是否漏气';
    if(left.some(q=>q.bubbles>0))return '冒泡处在漏气 · 用拔钉钳夹住钉头';
    return '按住喷肥皂水查漏 · 选滚轮胎拖动找钉';
  }
  return ({pull:'夹住钉头左右晃动，向上拖出',patch:'按住孔口，让补胎锥压入胶条',cut:'按住突出的胶条，向右划刀切平'})[p.tool];
}
function hint(){
  if(s.tyre){
    const str=repairHint();
    if($('#hint span').textContent!==str)$('#hint span').textContent=str;
    return;
  }
  const tips=['按住吹散浮尘','按住吸走碎屑','慢刷键缝，折返看毛尖回弹','先喷湿，再用软毛刷起泡',
    '沿泡沫边缘冲洗','喷一层细泡，稍等再刷','从上往下刮水，松开让水珠落下','按住擦拭，吸饱后洗净拧干'];
  let str=orbit?(touchDevice?'单指旋转 · 双指平移和缩放':'拖动旋转 · 滚轮缩放 · 中键平移'):
    tips[tools.indexOf(p.tool)]+(touchDevice?' · 双指缩放与移动':' · 右键旋转 · 滚轮缩放 · 中键平移');
  if(!orbit&&s&&p.tool==='brush'){
    if(s.kind===1||s.kind===2)str='顺毛轻，逆毛重 · 来回刷动感受阻力';
    else if(s.kind===9)str='沿炉架慢刷，感受毛尖滑过边缘';
    else if(s.kind===7)str='先干刷，再喷湿玻璃感受阻力变化';
    else if(s.kind)str='按住慢刷，换向看毛尖回弹';
    if(!touchDevice)str=(hand.brushWater.saturation>.12?'甩动刷头，抖落水珠':'按住时滚轮调力度 · 空格加压')+' · 右键旋转';
  }
  if(!orbit&&s&&p.time-pressAt>1.2){
    const wet=s.soil.leftStain/s.soil.totalStain;
    if(p.tool==='air'&&s.soil.leftDust/s.soil.totalDust<.15)str=s.left/s.mass>.1?'用吸尘器吸走缝隙中的碎屑':'喷湿污渍，再用软毛刷清洁';
    if(p.tool==='vacuum'&&s.left/s.mass<.12&&wet>.1)str='喷湿污渍，再用软毛刷清洁';
    if(p.tool==='spray'&&p.time-pressAt>4)str='趁湿润用软毛刷来回刷洗';
    if((p.tool==='spray'||p.tool==='brush')&&s.soil.suds>36)str=p.tool==='brush'?'换高压水枪冲走泡沫和浮油':s.wall||s.window?'沿泡沫上缘冲洗':'从泡沫中心向外冲洗';
    if(p.tool==='cloth'&&(p.saturation>.63||p.soiled>.66))str='抹布吸水变慢了，点「洗净拧干」继续擦';
    if((p.tool==='brush'||p.tool==='spray')&&wet<.11&&s.left/s.mass>.075)str='用吸尘器清理剩余的碎屑';
    if(guide)str=guide.hint;
  }
  if($('#hint span').textContent!==str)$('#hint span').textContent=str;
}
function updateStatus(){
  const soil=s.soil,dust=clamp(soil.leftDust/soil.totalDust),mark=clamp(soil.leftStain/soil.totalStain),bits=clamp(s.left/s.mass);
  const left=.41*bits+.30*dust+.29*mark;
  const rinse=left<.031&&bits<.056&&mark<.071;
  if(!s.done&&rinse&&soil.suds<soil.foam.length*.005){
    s.done=true;s.finish=p.time;guide=null;$('#guide').hidden=true;
    stop();audio.complete();doneUI();view.finish(p.time);dirty=true;
    $('#finished').animate([{transform:'translateY(15px)',opacity:0},{transform:'translateY(0)',opacity:1}],{duration:385});
  }
  const percent=s.done?100:Math.min(99,Math.floor(100*(1-left)+.0001));
  if(percent!==score){
    s.percent=score=percent;changedAt=p.time;
    $('#score').textContent=score+'%';$('#fill').style.width=score+'%';$('#status').setAttribute('aria-valuenow',String(score));
  }
  if(s.done)return;
  if(rinse){
    if(!guide?.rinse||p.time>guide.until){
      let k=0;
      for(let i=1;i<soil.foam.length;i++)if(soil.foam[i]>soil.foam[k])k=i;
      guide={...s.fromGrid((k%COLS+.5)*CELL,((k/COLS|0)+.5)*CELL),hint:'用喷雾瓶冲掉剩余泡沫，或等它自然消散',rinse:true,until:p.time+.45};
    }
    const [x,y]=view.screen(guide.x,s.floorAt(guide.x,guide.z),guide.z);
    $('#guide').hidden=orbit||p.active||x<10||x>innerWidth-10||y<10||y>innerHeight-10;
    Object.assign($('#guide').style,{left:x+'px',top:y+'px'});
    hint();return;
  }
  if(guide||score>=86&&p.time-changedAt>2.5){
    if(!guide||p.time>guide.until){
      const bit=s.parts.reduce((a,b)=>!b.mode&&(!a||a.r<b.r)?b:a,null);
      if(bit&&(bits>=.056||.41*bits>Math.max(.3*dust,.29*mark)))guide={x:bit.x,z:bit.z,hint:'用吸尘器收走光圈里的碎屑'};
      else guide={...s.fromGrid(...soil.worst(mark>dust)),hint:mark>dust?'用高压水枪冲掉光圈里的污渍':'吹走光圈里的浮尘'};
      guide.until=p.time+.4;
    }
    const [x,y]=view.screen(guide.x,!s.kind?23:s.floorAt(guide.x,guide.z),guide.z);
    const off=x<10||x>innerWidth-10||y<10||y>innerHeight-10;
    $('#guide').hidden=off||orbit;
    if(off)guide.hint='还有一处残留，按 0 或点复位查看全貌';
    else Object.assign($('#guide').style,{left:x+'px',top:y+'px'});
  }
  hint();
}
function soundLevel(v){
  volume=clamp(v);
  if(volume>0)lastVolume=volume;
  audio.setVolume(volume);
  const level=Math.round(volume*100);
  $('output[for="slider"]').value=level+"%";$("#slider").value=level;
  for(const el of $$("#sound use,#mute use"))el.setAttribute("href",volume?"#speaker":"#silent");
  $("#mute").setAttribute("aria-label",volume?"静音":"恢复声音");
  try{localStorage.setItem("soothing-volume",String(level))}catch{}
}
function setupMix(id){
  const input=$("#"+id), out=$('output[for="'+id+'"]'), key="soothing-"+id;
  try{input.value=localStorage.getItem(key)??"80"}catch{}
  input.oninput=()=>{
    audio.setMix(id,input.value/100);
    out.value=input.value+"%";
    try{localStorage.setItem(key,input.value)}catch{}
  };
  input.oninput();
}
function showForce(){
  const value=Math.round((heavy?1:pen??forceSet)*100);
  if(+forceBar.value!==value)forceBar.value=value;
  forceReadout.value=value+'%';
  forceBar.setAttribute('aria-valuetext',value+'%');
}
function setForce(v){
  forceSet=clamp(v,.01,1);
  if(!p.active)p.force=forceSet;
  showForce();
}
function samplePen(e){
  if(e.pointerType!=='pen'||p.tool!=='brush'||!e.pressure)return;
  pen=clamp(e.pressure,.01,1);showForce();
}
function stop(){
  if(s?.tyre){s.grabbed=false;p.rollDelta=0}
  pen=null;heavy=false;showForce();
  clearTimeout(touchDelay);
  for(const id of contacts.keys())if(stage.hasPointerCapture(id))stage.releasePointerCapture(id);
  contacts.clear();action='';p.active=p.hover=false;
  p.speed=p.dirX=p.dirZ=0;audio.release();
  stage.style.cursor=orbit?'grab':'';dirty=true;
}
function aim(x,y,first){
  const hit=view.hit(x,y);
  p.tyreHit=!!hit&&Math.abs(hit.z)<67;
  if(first&&!hit)return false;
  // Keep the ferrule on one drag plane even when the viewing ray falls
  // between keycaps or suddenly hits the far side of a stove support.
  if(!p.active||first)p.dragPlane=hit?.y??view.target.y;
  const v=p.active&&!first&&p.tool==='brush'&&s.collision
    ?view.at(x,y,p.dragPlane):hit||view.at(x,y);
  p.u=clamp(x/innerWidth);p.v=clamp(y/innerHeight);
  p.tx=clamp(v.x,-s.width/2+.6,s.width/2-.6);p.tz=clamp(v.z,-s.depth/2+.6,s.depth/2-.6);
  if(!p.active||first){p.x=p.tx;p.z=p.tz}
  p.hover=!!hit;
  if(!hit&&p.active&&Math.abs(v.x)<s.width*.5+15&&Math.abs(v.z)<s.depth*.5+15)p.hover=true;
  lastMotion=p.time;dirty=true;
  return p.hover;
}
function begin(e){
  if(openPanel||!s)return;
  if(s.tyre&&view.transition)view.glide(p.time+1);
  view.reveal=null;
  e.preventDefault();
  stage.setPointerCapture(e.pointerId);
  contacts.set(e.pointerId,[e.clientX,e.clientY]);
  if(contacts.size>1){if(s.tyre){s.grabbed=false;s.omega=0;p.rollDelta=0}clearTimeout(touchDelay);p.active=p.hover=false;action='pinch';audio.release();dirty=true;return}
  if(e.button===1||e.shiftKey)action='pan';
  else if(orbit||e.button===2||e.altKey||s.done)action='turn';
  else if(aim(e.clientX,e.clientY,true)){
    samplePen(e);
    if(e.pointerType==='touch'){
      action='pending';
      touchDelay=setTimeout(startWash,85);
    }else startWash();
  }else action='turn';
  stage.style.cursor=action==='wash'?(s.tyre?'crosshair':'none'):'grabbing';dirty=true;
}
function startWash(){
  clearTimeout(touchDelay);
  if(s.done||contacts.size!==1)return;
  if(s.tyre&&(p.tool==='roll'||p.tool!=='soap'&&!s.pick(p))){
    s.grabbed=true;s.started=true;s.omega=0;s.rollTarget=null;p.rollDelta=0;
    p.active=p.hover=false;action='roll';stage.style.cursor='grabbing';return;
  }
  action='wash';p.active=true;p.stroke=(p.stroke||0)+1;pressAt=p.time;
  if(s.tyre)workshop(.012);else advance(.012);
}
function move(e){
  if(!s||openPanel)return;
  const xy=contacts.get(e.pointerId),x=e.clientX,y=e.clientY;
  if(!xy){
    if(!contacts.size&&!orbit&&!s.done&&e.pointerType!=='touch'){
      aim(x,y,false);stage.style.cursor=s.tyre?(p.tool==='roll'?'grab':'crosshair'):p.hover?'none':'grab';
    }
    return;
  }
  samplePen(e);
  const old=[...contacts.values()];
  if(action==='pending'&&Math.hypot(x-xy[0],y-xy[1])>3)startWash();
  contacts.set(e.pointerId,[x,y]);
  if(contacts.size===2){
    const [a,b]=[...contacts.values()],mid=(k,l)=>[(k[0]+l[0])/2,(k[1]+l[1])/2];
    const m=mid(...old),n=mid(a,b),dist=(k,l)=>Math.hypot(k[0]-l[0],k[1]-l[1]);
    view.pan(...m,...n);view.magnify(dist(a,b)/Math.max(1,dist(...old)),...n);
  }else if(action==='turn')view.turn(x-xy[0],y-xy[1]);
  else if(action==='pan')view.pan(...xy,x,y);
  else if(action==='roll'){
    // Project an arc-length displacement onto the current screen tangent.
    const a=view.screen(-10,view.target.y,0),b=view.screen(10,view.target.y,0);
    const u=b[0]-a[0],v=b[1]-a[1];
    p.rollDelta+=20*((x-xy[0])*u+(y-xy[1])*v)/(Math.max(30,u*u+v*v)*s.radius);
  }else if(action==='wash')aim(x,y,false);
  dirty=true;
}
function end(e){
  if(!contacts.has(e.pointerId))return;
  if(action==='pending'&&e.type==='pointerup')startWash();
  contacts.delete(e.pointerId);
  if(!contacts.size){
    if(s.tyre&&action==='roll'&&p.rollDelta)workshop(.016);
    if(!s.tyre&&p.active&&(p.tx!==p.x||p.tz!==p.z))advance(.016);
    stop();
  }
}
function compare(value){
  if(!s.done)return;
  s.comparing=value;
  if(s.tyre)s.compare(value);else s.uni.swOriginal.value=+value;
  s.finish=p.time-4;dirty=true;
}
function changeView(fn){
  if(!s)return;
  stop();view.reveal=null;fn();dirty=true;
}
function wire(){
  forceBar.oninput=()=>setForce(+forceBar.value/100);
  $('#softer').onclick=()=>setForce(.12);
  $('#firmer').onclick=()=>setForce(1);
  window.addEventListener('keyup',e=>{
    if(e.code==='Space'&&heavy){heavy=false;showForce()}
  });
  repairButtons.forEach(button=>button.onclick=()=>choose(repairTools.indexOf(button.dataset.tool)));
  $('#rollBack').onclick=()=>findSpot(-1);
  $('#rollNext').onclick=()=>findSpot(1);
  $('#airPump').onclick=pump;
  let priorTool=3;
  $('#sideCam').onclick=()=>{
    if(!s?.tyre||s.done)return;
    if(view.side){
      view.sideView(p.time,false);choose(priorTool);
    }else{
      priorTool=repairTools.indexOf(p.tool);choose(4);
      view.sideView(p.time,true);
    }
    pressAt=p.time;dirty=true;
  };
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){stop();audio.tyreLoop?.(0,0,0,0,0,0)}
  });
  $('#bristleCam').onclick=()=>{
    if(!s||s.done||p.tool!=='brush')return;
    const close=view.zoom>=2.9;
    setOrbit(false);view.home(s);
    if(!close){
      view.pitch=s.window||s.wall?.92:.69;
      view.yaw=innerHeight>innerWidth?1.48:.17;
      view.target.y=s.kind===0?21:s.floorAt(0,0);
      if(s.kind===9)view.target.set(-50,17,21);
      view.zoom=Math.min(innerHeight>innerWidth?3.9:4.55,view.base/45);
      view.pose();
    }
    dirty=true;
  };
  $('#washcloth').onclick=()=>{
    if(p.tool!=='cloth'||s.done)return;
    stop();audio.rinse(p.saturation||0);hand.cloth.rinse();
    p.saturation=p.soiled=0;dirty=true;
    $('#washcloth').textContent='已洗净';
    setTimeout(()=>$('#washcloth').textContent='洗净拧干',820);
  };
  document.addEventListener('pointerdown',e=>{
    audio.unlock();
    if(openPanel&&!e.target.closest('.panel,[aria-controls]')){
      panel();if(stage.contains(e.target))e.stopPropagation();
    }
  },true);
  stage.onpointerdown=begin;stage.onpointermove=move;
  // Let pointer events handle flicks and two-finger navigation on the stage.
  stage.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
  stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=end;
  stage.onpointerleave=()=>{if(!contacts.size)stop()};
  stage.oncontextmenu=e=>e.preventDefault();
  stage.addEventListener('wheel',e=>{
    e.preventDefault();
    if(!s)return;
    if(p.active){
      if(p.tool==='brush')setForce(forceSet-Math.sign(e.deltaY)*.075);
      return;
    }
    changeView(()=>view.magnify(Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-250,250)*.00165),e.clientX,e.clientY));
  },{passive:false});
  window.addEventListener('resize',layout);
  window.addEventListener('blur',()=>{stop();compare(false);audio.tyreLoop?.(0,0,0,0,0,0)});
  $('#plus').onclick=()=>changeView(()=>view.magnify(1.45));
  $('#minus').onclick=()=>changeView(()=>view.magnify(1/1.45));
  $('#ratio').onclick=()=>changeView(()=>view.zoom<1.7?view.magnify(3):view.home(s));
  $('#home').onclick=()=>changeView(()=>view.home(s));
  $('#orbit').onclick=()=>setOrbit(!orbit);
  for(const btn of $$('[aria-controls]')){
    const id=btn.getAttribute('aria-controls');btn.onclick=()=>panel(openPanel===id?null:id);
  }
  buttons.forEach((btn,i)=>btn.onclick=()=>choose(i));
  items.forEach((btn,i)=>btn.onclick=()=>select(i));
  filters.forEach((btn,i)=>btn.onclick=()=>filterItems(i));filterItems(0);
  $('#next').onclick=()=>{
    for(let k=1;k<=levelCount;k++){
      const idx=(s.kind+k)%levelCount;
      if(!scenes[idx]?.done){select(idx);return}
    }
    for(const it of scenes){
      it.reset(Math.random()*0xffffffff>>>0);if(!it.tyre)grains.scatter(it);it.percent=0;
    }
    select(0,true);
  };
  $('#before').onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);compare(true)};
  $('#before').onlostpointercapture=()=>compare(false);
  $('#before').onkeydown=e=>{if(e.key===' '||e.key==='Enter')compare(true)};
  $('#before').onkeyup=$('#before').onblur=()=>compare(false);
  $('#ok').onclick=()=>select(s.kind,true);$('#cancel').onclick=()=>panel();
  $('#slider').oninput=e=>soundLevel(e.target.value/100);
  $('#mute').onclick=()=>soundLevel(volume?0:lastVolume);
  $('#full').hidden=!document.fullscreenEnabled;
  $('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}};
  document.onfullscreenchange=()=>$('#full use').setAttribute('href',document.fullscreenElement?'#shrink':'#expand');
  window.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||!s)return;
    const key=e.key.toLowerCase();
    if(key==='escape'){panel();setOrbit(false);return}
    if(e.target.tagName==='INPUT'&&e.target!==forceBar)return;
    if(p.tool==='brush'&&!s.done&&!openPanel){
      if(key==='['||key===']'){e.preventDefault();setForce(forceSet+(key==='['?-.08:.08));return}
      if(e.code==='Space'&&(p.active||e.target.tagName!=='BUTTON')){
        e.preventDefault();heavy=true;showForce();return;
      }
      if(e.target===forceBar&&key.startsWith('arrow'))return;
    }
    audio.unlock();
    if(s.tyre&&!openPanel&&key==='v'&&!e.repeat){$('#sideCam').click();return}
    if(s.tyre&&!openPanel&&['q','e','p'].includes(key)){
      if(key==='p')pump();else if(!e.repeat)findSpot(key==='q'?-1:1);return;
    }
    if(/^[1-8]$/.test(key)){panel();choose(+key-1)}
    else if(key==='b'&&p.tool==='brush')$('#bristleCam').click();
    else if(key==='x'&&p.tool==='cloth')$('#washcloth').click();
    else if(key==='m')soundLevel(volume?0:lastVolume);
    else if(key==='f')$('#full').click();
    else if(key==='c')setOrbit(!orbit);
    else if(key==='r')panel('confirm');
    else if(key==='0'||key==='home')$('#home').click();
    else if(key==='='||key==='+')$('#plus').click();
    else if(key==='-')$('#minus').click();
    else if(key.startsWith('arrow')){
      e.preventDefault();changeView(()=>view.turn(key==='arrowleft'?-13:key==='arrowright'?13:0,key==='arrowup'?13:key==='arrowdown'?-13:0));
    }
  };
}
function advance(dt){
  if(p.tool==='brush'){
    const target=heavy?1:pen??forceSet;
    p.force+=((target-p.force)*(1-Math.exp(-dt*32)));
    if(Math.abs(p.force-target)<.0004)p.force=target;
    p.shed=0;
  }
  const follow=dragFraction(s,p,dt);
  const dx=p.active?(p.tx-p.x)*follow:0,dz=p.active?(p.tz-p.z)*follow:0,dist=Math.hypot(dx,dz);
  const blade=p.tool==='squeegee',cloth=p.tool==='cloth',brush=p.tool==='brush';
  const water=p.tool==='jet'||p.tool==='spray';
  const passes=brush&&p.active?clamp(Math.ceil(dist/(5.8*p.range)),1,5):1;
  const steps=Math.ceil(Math.max(dt*128,dist/(blade?1.45*p.range:3.6),1)/passes);
  p.speed+=(clamp(dist/dt/225)-p.speed)*(1-Math.exp(-dt*21));
  if(dist>.006){p.dirX=dx/dist;p.dirZ=dz/dist}
  p.hits=0;
  const startWet=s.soil.water[s.cell(p.x,p.z)];
  let intensity=water?p.waterImpact||0:0;
  p.waterImpact=0;
  const X=p.x,Z=p.z,d=dt/(steps*passes);
  for(let chunk=0;chunk<passes;chunk++){
    if(brush&&p.active){
      p.x=X+dx*(chunk+1)/passes;p.z=Z+dz*(chunk+1)/passes;
      hand.update(s,p,view.camera,view.yaw,true);
      hand.brush.update(hand,s,p,dt/passes,true);
      hand.brushWater.step(hand,s,p,dt/passes,true);
      p.brush.shed=p.shed;
      hand.brush.solved=p.time;
      p.solve=(p.solve||0)+1;
      s.traces.update(s,p,dt/passes);
      intensity=Math.max(intensity,s.traces.intensity||0);
    }
    for(let j=1;j<=steps;j++){
      p.t0=(j-1)/steps;p.t1=j/steps;
      if(p.active&&!brush){
        p.x=X+dx*j/steps;p.z=Z+dz*j/steps;
        hand.update(s,p,view.camera,view.yaw,true);
        if(water)hand.streams.emit(hand,s,p,d);
        else{
          const x=cloth?p.clothX:blade?p.bladeX:p.x,z=cloth?p.clothZ:blade?p.bladeZ:p.z;
          const ax=blade?p.bladeXX:cloth?p.clothXX:hand.right.x;
          const az=blade?p.bladeXZ:cloth?p.clothXZ:hand.right.z;
          const half=blade?p.bladeHalf:cloth?p.clothHalf:0;
          const depth=blade?1.8*p.range+.38:cloth?p.clothDepth:0;
          intensity=Math.max(intensity,s.soil.contact(s,{x:(x/s.width+.5)*W,y:(z/s.depth+.5)*s.h,
            ax,az,half,depth,travel:dist/steps,pressure:1,pushX:p.pushX,pushZ:p.pushZ,
            saturation:p.saturation,soiled:p.soiled,dx:dx*4,dy:dz*4,tool:p.tool,speed:p.speed,
            dirX:p.dirX,dirZ:p.dirZ,range:p.range},d));
        }
      }
      if(p.active||s.awake)grains.step(s,p,hand,d*(1-p.zoom*.23));
    }
  }
  const k=s.cell(brush?p.brushX??p.x:p.x,brush?p.brushZ??p.z:p.z);
  const wet=clamp(s.soil.water[k]+.47*s.soil.foam[k]);
  s.soil.age(dt);
  grains.fog(s,p,hand,dt);
  audio.update({tool:p.tool,surface:s.id,active:p.active,x:p.u,y:p.v,speed:p.speed,intensity,hits:p.hits,zoom:p.zoom,brush:brush?p.brush:null,
    depth:clamp(view.camera.position.distanceTo(new T.Vector3(p.x,s.height,p.z))/view.base*.69),
    wet:blade||cloth?Math.max(startWet,wet):wet,load:blade?p.bladeLoad:cloth?p.saturation:brush?p.brushPressure:0,grime:p.soiled||0});
  dirty=true;
}
let lastDrip=0;
function washTrail(x,z,radius,amount){
  const soap=s.soil.foam[s.cell(x,z)];
  s.soil.trail(x,z,radius,amount);
  if(!audio.ctx||p.time<lastDrip||radius<1.2||amount<.36)return;
  const [sx,sy]=view.screen(x,s.floorAt(x,z),z);
  if(sx<0||sx>innerWidth||sy<0||sy>innerHeight)return;
  const pan=sx/innerWidth*2-1;
  if(soap>.085){
    audio.tap('fizz',.034,pan,.86+Math.random()*.61);
    audio.tap('bubble',.018,pan,1.37+Math.random()*.54,.027);
  }else if((s.wall||s.window)&&z>s.depth*.34){
    audio.tap('drop',.035*amount,pan,.55+.67/radius);
  }else return;
  lastDrip=p.time+.078+Math.random()*.17;
}
function tick(ms){
  const dt=clamp((ms-previous)*.001,.001,.065);previous=ms;p.time+=dt;
  p.zoom=clamp(Math.log2(view.zoom)/3);
  p.range=1-.55*p.zoom;
  if(p.hover&&!p.active&&p.time-lastMotion>2.15){p.hover=false;stage.style.cursor='';dirty=true}
  const show=(p.hover||p.active)&&!s.done&&!orbit&&(!action||action==='wash');
  if(s.tyre){
    if(!s.done&&!openPanel&&!document.hidden)workshop(dt);
    if(!s.done||p.time-s.finish<1)dirty=true;
  }else{
    hand.update(s,p,view.camera,view.yaw,show);
    if(!s.done&&(p.active||s.awake||s.soil.wet||grains.fx.length))advance(dt);
    if(!s.done)updateStatus();
    if(s.done&&p.time-s.finish<3.8){
      grains.fog(s,p,hand,dt);dirty=true;
    }
    if(hand.finish?.(s,p,dt,show&&!s.done&&!openPanel&&!orbit&&(!action||action==='wash')))dirty=true;
    if(s.traces.update(s,p,dt))dirty=true;
    if(dirty&&p.tool==='cloth'){
      $('#soaked').value=p.saturation||0;$('#grime').value=p.soiled||0;
    }
    if(runoff.update(s,p,dt,washTrail))dirty=true;
    if(dirty&&p.tool==='brush'){
      if(!p.active&&p.shed)audio.shed?.(p.shed,p.u*2-1,p.brush?.moist||0);
      $('#bristleCam span').textContent=view.zoom>=2.9?'返回全景':'刷毛特写';
      const moist=hand.brushWater.layer===s.soil?hand.brushWater.saturation:0;
      $('#hydration span').textContent=Math.round(moist*100)+'%';
      $('#hydration').style.setProperty('--water',String(.4+.6*moist));
    }
  }
  if(view.glide(p.time))dirty=true;
  if(s.tyre&&$('#sideCam').getAttribute('aria-busy')!==String(!!view.transition))
    $('#sideCam').setAttribute('aria-busy',String(!!view.transition));
  if(dirty){
    if(!s.tyre){
      s.uni.swClock.value=p.time;
      s.flush();
      const fade=s.done&&!s.comparing?clamp(1-(p.time-s.finish)*2):1;
      s.uni.swStrength.value=fade;
      grains.display(s,fade);
    }
    // Keep the whole object in focus when a portrait viewport pushes the camera back.
    scene.fog.near=Math.max(575,view.camera.position.distanceTo(view.target)+295);
    scene.fog.far=scene.fog.near+670;
    render.render(scene,view.camera);
    dirty=false;
  }
  requestAnimationFrame(tick);
}
async function start(){
  try{const saved=localStorage.getItem('soothing-volume');if(saved!==null)volume=+saved/100}catch{}
  soundLevel(volume);setupMix('tools');setupMix('details');
  [images,model]=await Promise.all([loadImages(),keyboard()]);
  setupScene();layout();
  const level=new URLSearchParams(location.search).get('tyre');
  select(level===null?0:ids.length+(level==='offroad'?1:level==='snow'?2:0));wire();requestAnimationFrame(tick);
}
start().catch(e=>{console.error(e);$('#loading').hidden=false;$('#loading').textContent='3D 工作台未能启动，请使用开启硬件加速的 Chrome 或 Edge。'});

