import * as T from 'three';
import {icon} from './icons.js';
import {FACTIONS} from './simulation.js';
import {POWERS,RELAYS,CORE,BONUS,income,incoming} from './support.js';

const $=id=>document.getElementById(id);
const vec=(...a)=>new T.Vector3(...a);
const clamp=T.MathUtils.clamp;
const neutral='#ffdb96',tau=Math.PI*2;
const nodeColor=side=>FACTIONS[side]||neutral;
const ring=t=>vec(1.27*Math.sin(t),-.34*Math.cos(t),1.23*Math.cos(t));
const nodes={
  C0:vec(-1.3,.15,.38),C1:vec(1.3,.15,.38),
  R1:ring(-.53),R2:ring(0),R3:ring(.53)
};

// Decorative space paths in the game's orbital layer, independent of the Earth mesh.
function route(team,relay){
  const a=nodes['C'+team],b=relay?nodes[relay]:nodes['C'+(1-team)];
  if(relay)return new T.CubicBezierCurve3(a,vec(a.x,-.7,1),vec(b.x,-.72,1.42),b);
  const h=team===0?.99:.81;
  return new T.CubicBezierCurve3(a,vec(a.x*.74,h,1.23),vec(b.x*.74,h,1.23),b);
}
function stroke(points,color,opacity,dashes=false){
  const opts={transparent:true,opacity,depthWrite:false,color,blending:T.AdditiveBlending};
  const mat=dashes?new T.LineDashedMaterial({...opts,dashSize:.026,gapSize:.017}):new T.LineBasicMaterial(opts);
  const line=new T.Line(new T.BufferGeometry().setFromPoints(points),mat);
  if(dashes)line.computeLineDistances();
  return line;
}
function halo(){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d'),gradient=ctx.createRadialGradient(64,64,0,64,64,64);
  for(const [i,a] of [[0,1],[.1,.77],[.24,.32],[.5,.095],[1,0]])gradient.addColorStop(i,'rgba(255,255,255,'+a+')');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);
  return new T.CanvasTexture(canvas);
}
function glow(map,color,size){
  const sprite=new T.Sprite(new T.SpriteMaterial({map,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  sprite.scale.setScalar(size);
  return sprite;
}
function crystal(map,color,size){
  const root=new T.Group();
  const gem=new T.Mesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:'#e5ffff'}));
  gem.scale.set(.58,1.12,.58);
  const wire=new T.Mesh(new T.OctahedronGeometry(1.39),new T.MeshBasicMaterial({wireframe:true,color}));
  const rim=new T.Mesh(new T.TorusGeometry(1.57,.04,6,48),new T.MeshBasicMaterial({color}));
  root.add(gem,wire,rim,glow(map,color,9));
  root.scale.setScalar(size);
  return root;
}
function createSky(scene){
  const points=[];
  for(let i=0;i<3900;i++){
    const a=Math.random()*tau,b=Math.acos(2*Math.random()-1);
    points.push(vec(Math.cos(a)*Math.sin(b),Math.cos(b),Math.sin(a)*Math.sin(b)).multiplyScalar(18));
  }
  for(let i=0;i<2;i++)scene.add(new T.Points(new T.BufferGeometry().setFromPoints(i?points.slice(0,350):points),
    new T.PointsMaterial({color:i?'#fff5d8':'#abe1ff',transparent:true,opacity:i?.64:.44,size:i?2.4:1.4,sizeAttenuation:false,depthWrite:false})));
  const orbit=(fn,c,o,d)=>scene.add(stroke(Array.from({length:201},(_,i)=>fn(tau*i/200)),c,o,d));
  orbit(ring,'#cfedff',.52,false);
  orbit(t=>ring(t).multiplyScalar(1.036),'#b7eaff',.39,true);
  for(const [angle,scale] of [[.58,1.36],[-.68,1.53],[.08,1.74]]){
    const fn=t=>vec(scale*Math.sin(t),.35*Math.cos(t),scale*Math.cos(t)).applyAxisAngle(vec(0,0,1),angle);
    orbit(fn,'#639bd2',.29,false);
    orbit(t=>fn(t).multiplyScalar(1.012),'#b5eaff',.24,true);
  }
  scene.add(stroke(route(0).getPoints(128),'#b4dedf',.48,true));
}

// Reuse one graphic per possible flight instead of allocating WebGL buffers each frame.
class Flight {
  constructor(scene,map,team,relay){
    const color=FACTIONS[team];
    this.path=route(team,relay);
    this.guide=stroke(this.path.getPoints(128),color,.66,true);
    this.body=crystal(map,color,.034);
    this.tail=new T.Group();
    for(let i=0;i<29;i++){
      const dot=glow(map,color,.16*(1-i/30));
      dot.material.opacity=1-i/30;this.tail.add(dot);
    }
    this.shock=new T.Group();
    for(let i=0;i<3;i++){
      const wave=new T.Mesh(new T.RingGeometry(.97,1,72),new T.MeshBasicMaterial({
        color:i?color:'#fff8d4',transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}));
      this.shock.add(wave);
    }
    this.shock.add(glow(map,color,1));
    this.root=new T.Group();this.root.add(this.guide,this.tail,this.body,this.shock);
    scene.add(this.root);
  }
  draw(m,clock){
    const burst=m.at!==undefined;
    this.root.visible=true;
    this.guide.visible=this.tail.visible=this.body.visible=!burst;
    this.shock.visible=burst;
    const u=clamp(((m.at??clock)-m.start)/(m.ends-m.start),0,1);
    const pos=this.path.getPoint(u);
    if(burst){
      const t=clamp((clock-m.at)/1.7,0,1);
      this.shock.position.copy(pos);
      this.shock.children.forEach((obj,i)=>{
        obj.scale.setScalar(i===3?.9+t:.045+(1-(1-t)**3)*(.47-.11*i));
        obj.material.opacity=(1-t)**(i===3?5:2);
        if(i===1)obj.rotation.x=.98+t;
        if(i===2)obj.rotation.y=1.1+t;
        if(m.canceled)obj.material.color.set('#c5faff');
        else obj.material.color.set(i?FACTIONS[m.team]:'#fff8d4');
      });
    }else{
      this.body.position.copy(pos);
      this.body.rotation.set(clock*1.6,clock*1.9,clock);
      this.tail.children.forEach((dot,i)=>dot.position.copy(this.path.getPoint(Math.max(0,u-i*.004))));
    }
    return pos;
  }
}

export class Strategy{
  constructor(game){
    this.game=game;this.globe=game.ui.globe;this.renderer=this.globe.renderer;
    this.scene=new T.Scene();this.camera=new T.PerspectiveCamera(40,1,.01,40);
    this.earth=this.globe.strategyPlanet();this.scene.add(this.earth);
    createSky(this.scene);
    this.hitZones=[];this.map=halo();this.markers={};this.flights={};this.buttons={};this.feed=new Map();
    this.target=vec();this.rot=0;this.tilt=.42;this.zoom=1;
    $('orbit-nodes').replaceChildren();
    for(const [id,p] of Object.entries(nodes)){
      const core=id.startsWith('C'),index=+id[1];
      const model=crystal(this.map,core?FACTIONS[index]:neutral,core?.073:.046);
      model.position.copy(p);this.scene.add(model);
      const label=document.createElement(core?'div':'button');
      label.className=core?'core-plate':'relay-plate';
      label.dataset.node=id;
      if(core)label.innerHTML='<span></span><strong></strong><i></i>';
      else{
        label.innerHTML='<kbd>'+index+'</kbd>'+RELAYS[id]+'<small></small>';
        label.onclick=()=>this.select(id);
      }
      $('orbit-nodes').append(label);
      this.markers[id]={label,model,core,index};
    }
    for(const key of ['nova','arc','cancel']){
      const p=POWERS[key],b=document.createElement('button');
      b.dataset.power=key;
      b.innerHTML=icon(p.icon,26)+'<span>'+p.name+'<small></small></span><kbd>'+p.key+'</kbd>';
      b.onclick=()=>this.play(key);
      b.title={nova:'对方轨道核心能量 −100',arc:'夺取选中的轨道中继，每秒额外获得 2 物资',cancel:'抵消一次来袭光弹'}[key];
      this.buttons[key]=b;$('orbit-cards').append(b);
    }
    $('open-local').onclick=()=>game.switchView(false);
    $('orbit-unfollow').onclick=()=>this.track(null);
    $('orbit-in').onclick=()=>this.scale(1.13);
    $('orbit-out').onclick=()=>this.scale(1/1.13);
    $('orbit-home').onclick=()=>{this.rot=this.startRot;this.tilt=this.startTilt;this.zoom=1;this.track(null);};
    this.bind();
  }
  enter(){
    const g=this.game;
    if(this.match!==g.powerBar){
      this.match=g.powerBar;
      this.selected='R2';this.zoom=1;this.rot=this.startRot=(90-this.globe.settings.lon)*Math.PI/180;this.tilt=this.startTilt=this.globe.settings.lat*Math.PI/180;
      this.message=null;
    }
    this.tracked=null;this.width=0;this.resetCamera=true;
    $('strategy').hidden=false;
    $('orbit-view').append(this.renderer.domElement);
    $('orbit-view').focus({preventScroll:true});
    $('open-local').children[1].textContent=g.sea?'进入海战':'进入陆战';
    $('orbit-unfollow').hidden=true;
    for(const b of this.feed.values())b.remove();
    this.feed.clear();
    this.frame(0);
  }
  leave(){
    this.globe.root.append(this.renderer.domElement);
    $('strategy').hidden=true;
    this.drag=null;
  }
  bind(){
    const canvas=$('orbit-view');
    canvas.onpointerdown=e=>{
      canvas.setPointerCapture(e.pointerId);
      this.drag={x:e.clientX,y:e.clientY,rot:this.rot,tilt:this.tilt};
    };
    canvas.onpointermove=e=>{
      if(!this.drag)return;
      this.rot=this.drag.rot+(e.clientX-this.drag.x)*.007;
      this.tilt=clamp(this.drag.tilt+(e.clientY-this.drag.y)*.007,-1.4,1.4);
    };
    canvas.onpointerup=e=>{
      const start=this.drag;this.drag=null;
      if(!start||Math.hypot(e.clientX-start.x,e.clientY-start.y)>5)return;
      const r=canvas.getBoundingClientRect();
      const hit=this.hitZones.find(p=>Math.hypot(e.clientX-r.left-p.x,e.clientY-r.top-p.y)<p.radius);
      if(hit?.relay)this.select(hit.relay);
      if(hit?.flight)this.track(hit.flight);
    };
    canvas.onpointercancel=()=>this.drag=null;
    canvas.onwheel=e=>{e.preventDefault();this.scale(Math.exp(-.11*Math.sign(e.deltaY)));};
    canvas.ondblclick=()=>{this.zoom=1;this.track(null);};
  }
  scale(factor){
    this.zoom=clamp(this.zoom*factor,.8,1.35);
  }
  select(id){
    this.selected=id;this.track(null);this.message=null;
    this.game.audio.tone();
  }
  track(id){
    this.tracked=id;$('orbit-unfollow').hidden=id===null;
  }
  notice(text,color='#ffe1b5'){
    this.message={text,color,until:this.game.state.now+2.45};
  }
  play(key){
    const g=this.game,s=g.state,def=POWERS[key];
    if(!g.global||g.reported||g.paused)return;
    if(s.ready[key]>s.now)return this.notice('冷却中 · '+Math.ceil(s.ready[key]-s.now)+' 秒');
    if(def.price>s.players[g.team].credits)return this.notice('物资不足');
    if(key==='arc'&&s.orbit.relays[this.selected]===g.team)return this.notice('已占领该站，请选择其他中继');
    if(key==='cancel'&&!incoming(s,g.team))return this.notice('暂无来袭光弹');
    const cmd={kind:'global',power:key};
    if(key==='arc')cmd.relay=this.selected;
    if(!g.send(cmd,true))return this.notice('指令未生效');
    if(key!=='cancel')this.track(null);
    this.message=null;g.audio.tone(300,.48,.09,905);
  }
  press(code){
    const key=Object.keys(this.buttons).find(k=>'Key'+POWERS[k].key===code);
    if(key)this.play(key);
    else if(/^Digit[1-3]$/.test(code))this.select('R'+code.at(-1));
    else if(code==='KeyT'){
      const flight=this.game.state.orbit.flights.at(-1);
      if(this.tracked)this.track(null);
      else if(flight)this.track(flight.id);
      else this.notice('当前没有可跟拍的光弹');
    }else if(code==='Escape'){
      if(this.tracked)this.track(null);
      else this.game.switchView(false);
    }else return false;
    return true;
  }
  updateHud(clock){
    const g=this.game,s=g.state,o=s.orbit,threat=incoming(s,g.team);
    for(const [id,b] of this.feed)if(!o.flights.some(m=>m.id===id)){
      b.remove();this.feed.delete(id);
    }
    for(const m of o.flights){
      let b=this.feed.get(m.id);
      const enemy=m.team!==g.team;
      if(!b){
        b=document.createElement('button');b.style.setProperty('--tone',FACTIONS[m.team]);
        b.innerHTML=icon('locate',16)+'<span>'+(enemy?'来袭':'我方')+' · '+POWERS[m.power].name+'</span><b></b>';
        b.title='切换跟拍';b.onclick=()=>this.track(this.tracked===m.id?null:m.id);
        this.feed.set(m.id,b);$('orbit-feed').append(b);
      }
      b.classList.toggle('active',m.id===this.tracked);
      b.querySelector('b').textContent=Math.max(0,m.ends-clock).toFixed(1)+'s';
      b.style.setProperty('--remain',100*clamp((m.ends-clock)/(m.ends-m.start),0,1)+'%');
    }
    for(const [key,b] of Object.entries(this.buttons)){
      const p=POWERS[key],left=Math.max(0,s.ready[key]-s.now);
      b.style.setProperty('--remain',left/p.cool*100+'%');
      b.disabled=left>0||s.players[g.team].credits<p.price||key==='cancel'&&!threat||key==='arc'&&o.relays[this.selected]===g.team;
      b.classList.toggle('incoming',key==='cancel'&&!!threat&&!left);
      const target=key==='nova'?'对方核心':RELAYS[this.selected];
      b.querySelector('small').textContent=left?Math.ceil(left)+'s 冷却':key==='cancel'?threat?'立即拦截':'待命':target+' · '+p.price+' 物资';
    }
    const status=$('orbit-status'),msg=this.message,tracking=o.flights.find(m=>m.id===this.tracked);
    let text='摧毁对方核心获胜 · 每座中继 +'+BONUS+' 物资/秒',color='#e6f3fa';
    if(o.flights.length)text='点击倒计时跟拍光弹';
    if(tracking)text='跟拍 · '+POWERS[tracking.power].name+' → '+(RELAYS[tracking.relay]||'轨道核心');
    if(msg&&msg.until>s.now){text=msg.text;color=msg.color;}
    if(threat){
      text='来袭 · '+(RELAYS[threat.relay]||'我方核心')+'   '+Math.max(0,threat.ends-clock).toFixed(1)+'s';
      color='#ffb794';
    }
    if(status.textContent!==text)status.textContent=text;
    status.style.color=color;
    const desc=g.site.name+' · 战场进行中  /  物资 +'+income(s,g.team).toFixed(1)+'/s';
    if($('local-status').textContent!==desc)$('local-status').textContent=desc;
  }
  drawNodes(clock){
    const g=this.game,o=g.state.orbit;
    for(const [id,{label,model,core,index}] of Object.entries(this.markers)){
      const owner=core?index:o.relays[id],color=nodeColor(owner);
      const selected=id===this.selected;
      model.rotation.set(.4*Math.sin(clock*.66),clock*.65,.22);
      model.children[2].rotation.x=clock*.68;
      model.children[3].scale.setScalar((selected?13:9)+Math.sin(clock*3.5));
      for(const child of model.children.slice(1))child.material.color.set(color);
      const p=model.position.clone().project(this.camera);
      const x=(p.x+1)*this.width/2,y=(1-p.y)*this.height/2;
      label.hidden=!!this.tracked||Math.abs(p.x)>1.08||Math.abs(p.y)>.96||p.z>1;
      if(label.hidden)continue;
      const margin=core?(this.width<=620?44:78):49;
      if(!core)this.hitZones.push({x,y,relay:id,radius:25});
      label.style.left=clamp(x,margin,this.width-margin)+'px';
      label.style.top=(y+(core?(this.width<=620?-81:28):19))+'px';
      label.style.setProperty('--tone',color);
      if(core){
        const n=o.cores[owner];
        label.firstChild.textContent=(owner===g.team?'我方':'对方')+'核心';
        label.children[1].textContent=n;
        label.style.setProperty('--charge',n/CORE*100+'%');
      }else{
        label.classList.toggle('chosen',selected);
        label.setAttribute('aria-pressed',String(selected));
        label.lastChild.textContent=owner===-1?'中立':owner===g.team?'我方':'对方';
      }
    }
  }
  frame(dt){
    const g=this.game,s=g.state,o=s.orbit;
    const clock=g.powerBar.visualTime??s.now;
    const view=$('orbit-view'),w=view.clientWidth,h=view.clientHeight;
    if(!w||!h)return;
    if(w!==this.width||h!==this.height){
      this.width=w;this.height=h;
      this.renderer.setSize(w,h,false);
      this.camera.aspect=w/h;
    }
    this.earth.rotation.set(this.tilt,-Math.PI+this.rot+clock*.012,0,'XYZ');
    this.earth.children[0].material.uniforms.cloudShift.value=clock*.00041;
    for(const f of Object.values(this.flights))f.root.visible=false;
    let focus=null;
    for(const m of [...o.flights,...o.bursts]){
      const key=m.team+(m.relay||'C');
      const item=this.flights[key]??=new Flight(this.scene,this.map,m.team,m.relay);
      const position=item.draw(m,clock);
      if(this.tracked===m.id)focus=position;
    }
    if(!focus&&this.tracked)this.track(null);
    const radius=Math.min((h-(h<520?75:130))*.382,w*.30);
    const fit=clamp(radius,70,h*.4);
    const step=this.resetCamera?1:1-Math.exp(-dt*5.9);
    const camera=this.camera;
    let eye=vec(0,0,4),aim=vec(),fov=2*Math.atan(.5*h/(3.87*Math.min(fit*this.zoom,w*.335,h*.42)))*180/Math.PI;
    if(focus){
      const side=focus.clone().normalize().multiplyScalar(1.06/this.zoom);
      eye=focus.clone().add(side).add(vec(.23,.18,.17));
      aim=focus;
      fov=41;
    }
    this.target.lerp(aim,step);
    camera.position.lerp(eye,step);
    camera.fov+=(fov-camera.fov)*step;
    camera.lookAt(this.target);
    camera.setViewOffset(w,h,0,h<520?13:Math.min(44,h*.05),w,h);
    camera.updateMatrixWorld();
    this.resetCamera=false;
    this.hitZones.length=0;
    if(!this.tracked)for(const m of o.flights){
      const p=this.flights[m.team+(m.relay||'C')].body.position.clone().project(camera);
      this.hitZones.push({flight:m.id,x:(p.x+1)*w/2,y:(1-p.y)*h/2,radius:21});
    }
    this.drawNodes(clock);
    if(this.lastTick!==s.ticks||this.dirty!==this.selected+':'+this.tracked||!dt){
      this.lastTick=s.ticks;this.dirty=this.selected+':'+this.tracked;
      this.updateHud(clock);
    }
    this.renderer.render(this.scene,camera);
  }
}
