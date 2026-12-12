'use strict';
const paths={
 play:'<path fill="currentColor" d="M5 3L21 12L5 21Z"/>',flag:'<path d="M5 22V3m0 1c6-5 8 5 15 0v11c-6 5-9-5-15 0"/>',map:'<path d="M2 5l6-3 8 3 6-3v17l-6 3-8-3-6 3zm6-3v17m8-14v17"/>',prev:'<path d="m15 5-7 7 7 7"/>',next:'<path d="m9 5 7 7-7 7"/>',pin:'<path d="M20 10q0 6-8 12Q4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.6"/>',pad:'<path d="M7 5h10q4 0 5 11c0 4-3 5-5 2l-2-2H9l-2 2c-2 3-5 2-5-2Q3 5 7 5zM6 11h4m-2-2v4m7-2h.2m2.5-2h.2"/>',info:'<circle cx="12" cy="12" r="10"/><path d="M12 11v6m0-10v.3"/>',sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',gear:'<path d="M10 2h4l.7 2.7 2 .9 2.6-1.1 2 3.3-1.8 2.3v3.7l1.8 2.3-2 3.4-2.6-1.2-2 .9L14 22h-4l-.7-2.8-2-.9-2.6 1.2-2-3.4 1.8-2.3v-3.7L2.7 7.8l2-3.3 2.6 1.1 2-.9z"/><circle cx="12" cy="12" r="3.2"/>',pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',close:'<path d="m5 5 14 14M19 5 5 19"/>',pulse:'<circle cx="12" cy="12" r="7.5"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/><circle cx="12" cy="12" r="2"/>',vortex:'<path d="M21 13a9 9 0 1 1-9-10 7 7 0 1 1-7 8 5 5 0 1 1 5 5 3 3 0 1 1 3-3"/>',arc:'<path d="M14 2 4 14h7l-1 8L21 9h-8z"/>',fix:'<path d="M4.3 10A8 8 0 1 1 6 18M4 4v6h6m2 0v6m-3-3h6"/>'};
function icon(k){return '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none">'+paths[k]+'</svg>'}
document.querySelectorAll('[data-ico]').forEach(e=>e.innerHTML=icon(e.dataset.ico));
$('slots').innerHTML=['pulse','vortex','arc','fix'].map((k,i)=>'<button data-do="tool'+i+'" title="'+kit[i]+'"><small>'+(i+1)+'</small><i>'+icon(k)+'</i></button>').join('');
const sites=[
 {name:'雨山湖南岸',point:[7,110,2.38,.23],view:[-63,26,-61,31,11,68,54]},
 {name:'花山街区',point:[120,-14,1.29,.18],view:[84,27,65,157,15,-55,60]},
 {name:'宁芜铁路',point:[-181,110,-1.28,.18],view:[-150,25,129,-234,8,6,59]},
 {name:'江畔钢城',point:[-239,-116,-.59,.17],view:[-381,42,-51,-254,19,-178,61]},
 {name:'采石矶',point:[-277,239,-1.23,.22],view:[-217,46,290,-391,26,208,60]}
];
const jobs=[
 {name:'街区连锁',time:90,goal:'在 90 秒内拿到 15,000 分。连续破坏可提升倍率。',site:1},
 {name:'云端回收',time:120,goal:'登上金鹰广场屋顶或让楼体坍塌，靠近发光核心，按 E 回收后送回湖边。',site:0},
 {name:'追上专列',time:150,goal:'登上移动列车的橙色车厢，按 E 收取能源箱，再送到湖西中路。',site:2}
];
let coreBlock,core,baseRing,target=V(),stageT=0,insideTrain=false;
function createItems(){
 coreBlock=buildings.find(b=>b.sign==='金鹰广场');
 core=group();box(core,0,0,0,1.95,1.95,1.95,0x263c48);
 for(let i of [-1,1]){box(core,.59*i,0,0,.21,2.06,2.06,basic(0xffb32b));box(core,0,0,.62*i,2.06,2.06,.16,basic(0xffcd57))}
 obj(new T.OctahedronGeometry(.72),basic(0xffe055),core,0,2,0);core.visible=false;
 baseRing=group();const r=obj(new T.TorusGeometry(3.75,.17,5,42),basic(0x4effcd),baseRing);r.rotation.x=PI/2;
 pipe(baseRing,0,2,0,3.74,3.9,basic(0x66ffd9,{transparent:true,opacity:.26,depthWrite:false,side:T.DoubleSide}));baseRing.visible=false
}
function lock(){if(state!=='play'||touch||document.pointerLockElement)return;
 try{const r=$('world').requestPointerLock();r?.catch(()=>{})}catch{}}
function clearKeys(){held={};joy.x=joy.y=0;play.hook=play.drag=null;play.repair=0;tether.visible=false;$('stick').firstElementChild.style.transform=''}
function showUI(){
 $('front').hidden=$('options').hidden=state!=='home';$('hud').hidden=state!=='play';$('shade').hidden=state!=='menu';$('restoreBtn').hidden=!!document.pointerLockElement||touch;
 $('stars').textContent=records.filter(x=>x>0).length+' / 3';document.querySelector('[data-do="sound"] i').innerHTML=icon(config.muted?'mute':'sound');
 $('siteName').textContent=sites[stage].name;$('siteNo').textContent='0'+(stage+1)+' / 05';$('pip').innerHTML=sites.map((s,i)=>'<b class="'+(i===stage?'on':'')+'"></b>').join('');
}
function selectSite(i){stage=(i+5)%5;stageT=now;showUI();sound(320,500,.095);renderer.shadowMap.needsUpdate=true}
function viewpoint(){
 const [x,y,z,tx,ty,tz,f]=sites[stage].view;let a=now-stageT;
 cam.position.set(x+Math.sin(a*.13)*5,y+Math.sin(a*.22)*1.3,z+Math.sin(a*.081)*5);
 cam.fov=f+(cam.aspect<1?16:0);cam.updateProjectionMatrix();cam.lookAt(tx,ty,tz);cam.updateMatrixWorld()
}
function resetPos(i){
 const [x,z,yaw,pitch]=sites[i].point;
 Object.assign(play,{yaw,pitch,flight:false,ride:false,grounded:true,speed:0,shake:0,hook:null,drag:null,cool:.15,repair:0});play.p.set(x,1.86,z);play.v.set(0,0,0);clearKeys();cam.fov=70;cam.updateProjectionMatrix();cameraPose()
}
let from='home',returnTo='',lastChallenge=-1;
function resumeGame(){state='play';activePanel='';uiTime=0;$('float').textContent='';clearKeys();showUI();lock();audioStart()}
function home(){parkAll();save();job=null;core.visible=baseRing.visible=false;restoreAll(true);clearKeys();state=from='home';activePanel='';document.exitPointerLock?.();stageT=now;showUI();viewpoint()}
function enter(i=stage,id=-1,fresh=true){
 parkAll();stage=i;clearKeys();job=null;core.visible=baseRing.visible=false;
 if(fresh){restoreAll(true);play.score=play.chain=0;play.last=-7;equip(0)}
 if(id>=0){
 lastChallenge=id;job={...jobs[id],id,left:jobs[id].time,low:false,carried:false};
 if(id===2){trainZ=153;updateTraffic(0,now)}
 }
 resetPos(i);resumeGame();shadows(true);note(id===0?'连续破坏，提高积分倍率':id===1?'开启飞行，或用抓钩攀上楼顶':id===2?'找到橙色车厢，飞上车顶':touch?'左侧移动 · 右侧滑动转向 · 圆形键使用工具':'B 进入附近载具 · G 选择载具 · Esc 菜单',3.45)
}
function goalUpdate(dt){
 if(!job){$('float').textContent='';return}
 job.left-=dt;if(versus){if(job.left<=0)roundEnd();return}
 if(job.id===0){if(play.score>=15000)return finish(true)}
 else{
  core.visible=!job.carried;baseRing.visible=job.carried;
  if(job.carried){target.set(job.id===1?2:-120,1.9,job.id===1?98:0);baseRing.position.copy(target).setY(.33)}
  else{
   if(job.id===1)target.set(coreBlock.x,job.low?1.78:coreBlock.h+7.15,coreBlock.z);
   else target.set(trackX,14.25,trainZ+30.2);
   core.position.copy(target);core.position.y+=Math.sin(now*3)*.22;core.rotation.y=now*1.4
  }
  let distance=target.distanceTo(play.p);
  if(job.carried&&distance<5.6)return finish(true);
  const q=target.clone().project(cam),d=target.clone().sub(cam.position).dot(cam.getWorldDirection(V())),behind=d<=0;
  const el=$('float');el.style.left=(behind?(q.x>0?10:90):clamp(50+q.x*50,12,88))+'%';
  el.style.top=(behind?45:clamp(50-q.y*50-8,17,74))+'%';
  el.textContent=(behind?'身后 · ':'')+(distance<6&&!job.carried?(touch?'互动回收':'按 E 回收'):(job.carried?'交付区':job.id===1?'楼顶核心':'能源箱')+'  '+Math.round(distance)+' 米')
 }
 if(job.left<=0)finish(false)
}
function interact(){
 if(!job){panel('jobs');return}if(versus){note('尽量多得分');return}
 if(job.id===0){note('连续破坏建筑，目标 15,000 分');return}
 if(job.carried){note('抵达绿色交付区即可完成任务');return}
 if(play.p.distanceTo(target)<=6){job.carried=true;chime();note('已回收，前往绿色交付区');goalUpdate(0)}
 else note('距离过远，请靠近发光箱体')
}
function finish(win){
 if(!job)return;job.left=Math.max(0,job.left);const id=job.id,used=Math.ceil(job.time-job.left),score=job.id===0?play.score:Math.max(1,Math.round(job.left*100));
 if(win){records[id]=Math.max(records[id],score);chime()}else sound(330,81,.5);
 save();job.left=0;panel('result',{win,used,id,score})
}
function placeName(x,z){return x< -331?'长江':x< -248&&z>177?'采石矶':x<-228?'江畔钢城':Math.abs(x-trackX)<21?'宁芜铁路':pond(x,z)?'雨山湖':Math.abs(z-110)<13?'湖南路':Math.abs(x-120)<13?'湖东中路':Math.abs(x+120)<13?'湖西中路':Math.abs(z+116)<13?'湖北路':Math.abs(z-239)<12?'雨山路':z>145?'雨山街区':x>181&&z>106?'佳山':'花山街区'}
function mapxy(a,big,x,z,scale,ox,oz){
 const w=a.canvas.width;a.save();a.setTransform(1,0,0,1,0,0);a.fillStyle='#173c4d';a.fillRect(0,0,w,w);
 a.translate(w/2,w/2);a.scale(scale,scale);a.translate(-ox,-oz);
 a.fillStyle='#20303b';a.fillRect(-331,-336,667,672);
 a.fillStyle='#304b4a';a.fillRect(-110,-105,220,206);a.fillRect(-331,172,84,130);a.fillRect(194,122,39,40);
 a.fillStyle='#15667e';a.beginPath();for(const [xx,zz] of lake)a.lineTo(xx,zz);a.closePath();a.fill();
 a.fillStyle='#609178';for(const [u,v,r]of islands){a.beginPath();a.arc(u,v,r,0,TAU);a.fill()}
 for(let [v,n,s,e] of streets){a.fillStyle=roadWidth(n)>16?'#5a7482':'#394f5c';if(v)a.fillRect(n-3.4,s,6.8,e-s);else a.fillRect(s,n-3.4,e-s,6.8)}
 a.fillStyle='#89949e';a.fillRect(-500,235,175,8);a.fillStyle='#b28f57';a.fillRect(trackX-1.6,-340,3.2,680);
 a.fillStyle='#ffb92e';a.fillRect(trackX-4,trainZ,8,84);
 for(const b of buildings){a.fillStyle=b.destroyed?'#112630':b.fall?'#ff9632':b.h>44?'#7895a5':'#435968';a.fillRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d)}
 a.lineWidth=1.85;a.strokeStyle='#ecdcae';a.beginPath();a.moveTo(-100,31);a.lineTo(-36,18);a.lineTo(70,87);a.stroke();
 a.textAlign='center';a.textBaseline='middle';
 function word(s,x,z,size,c){a.font='bold '+size+'px "Microsoft YaHei",sans-serif';a.lineWidth=4;a.strokeStyle='#102132';a.strokeText(s,x,z);a.fillStyle=c;a.fillText(s,x,z)}
 if(big){
 for(const [n,px,pz] of [['雨山湖',15,-12],['长江',-352,52],['佳山',213,143],['湖北路',9,-115],['雨山路',35,238],['金鹰',32,161],['湖南路',-60,110]])word(n,px,pz,16,'#cbe5f1');
 for(let i=0;i<sites.length;i++){const [sx,sz]=sites[i].point;
 a.beginPath();a.arc(sx,sz,8,0,TAU);a.fillStyle=i===stage?'#ffc038':'#f5faff';a.fill();
 word(sites[i].name,sx,sz-22,18,i===stage?'#ffc038':'white')
 }
 }else word('北',ox,oz-136/scale,23/scale,'#ffde9b');
 driveMinimap(a,big,scale);
 if(job&&job.id>0){a.fillStyle='#ffb33c';a.beginPath();a.arc(target.x,target.z,9/scale,0,TAU);a.fill()}
 if(state==='play'||from==='play'){
 a.translate(x,z);a.rotate(play.yaw);a.fillStyle='#ffd14d';a.strokeStyle='#10202d';a.lineWidth=3/scale;a.beginPath();let r=big?16/scale:20/scale;a.moveTo(0,-r);a.lineTo(r*.7,r*.75);a.lineTo(0,r*.4);a.lineTo(-r*.7,r*.75);a.closePath();a.stroke();a.fill()
 }
 a.restore()
}
function hudUpdate(dt){
 uiTime-=dt;if(uiTime>0)return;uiTime=.082;
 const p=play.p;mapxy($('mini').getContext('2d'),false,p.x,p.z,driving?(driving.air?.49:1.17):1.85,p.x,p.z);
 $('district').textContent=placeName(p.x,p.z);$('points').textContent=play.score.toLocaleString('zh-CN');
 $('cross').classList.toggle('hit',play.hit>0);
 $('focus').textContent=play.drag?'牵引中 · 再按 Q 松开':play.hit>0&&play.chain>2?play.chain+' 连击':'';
 $('task').innerHTML=job?job.name+'<b>'+Math.ceil(Math.max(0,job.left))+' 秒</b><small>'+(versus?'限时积分赛':job.id===0?'目标 15,000 分':job.carried?'把物品送到交付区':job.id===1?'回收屋顶核心':'回收橙色车厢上的能源箱')+'</small>':'';
 $('motion').textContent=play.ride?'推土车  '+Math.round(Math.abs(play.speed)*3.6)+' 公里/时':play.hook?'抓钩牵引':play.flight?'飞行  '+Math.round(p.y)+' 米':pond(p.x,p.z)?'浅水漫步':play.grounded?'地面移动':'腾空';
 $('hints').textContent=play.ride?'W S 前后 · A D 转向 · B 下车':play.flight?'空格 上升 · C 下降 · Shift 加速 · F 着陆':'右键 抓钩 · B 上车 · G 载具 · M 地图 · Esc 菜单';
 $('fly').textContent=play.flight?'降落':'飞行';$('drive').textContent=play.ride?'下车':'驾驶';$('act').textContent=job?'互动':'挑战';
 drivePrompt();if(driving)updateDriveHud();
 $('buildbar').firstElementChild.style.width=Math.min(100,play.repair*100)+'%';$('buildbar').style.opacity=play.repair>0&&play.repair<=1?1:0
}
function toggleFly(){if(driving)return;play.flight=!play.flight;play.v.y=0;play.hook=null;if(play.flight){play.p.y+=.42;play.v.y=8}note(play.flight?(touch?'飞行中，按跳上升，点降落返回地面':'空格上升 · C 下降 · Shift 加速'):'已关闭飞行',1.3)}
function toggleRide(){switchRide()}
function grappling(){if(play.ride)return;const hit=aim(195);if(hit.kind==='air'){note('对准楼面或地面使用抓钩',1);return}
 play.hook=hit.p;play.flight=false;play.v.y+=3;sound(250,890,.22,.14,'triangle')}
function winch(){if(driving)return;
 if(play.drag){play.drag.v.copy(cam.getWorldDirection(V())).multiplyScalar(36);play.drag.v.y+=7;play.drag.air=4;play.drag=null;return}
 const h=aim(85);if(h.car){play.drag=h.car;sound(170,300,.25)}
 else if(h.cell){removeCell(h.cell);damage(h.p,4,0);blast(h.p,4,ink[0]);rumble(.5);note('牵引拆下一块外墙',1)}
 else note('对准汽车可牵引，对准楼体可拆下墙块')
}
function cellAt(b,x,z,j){
 if(j<0||j>=b.ny)return false;
 let i=clamp(Math.floor((x-b.x+b.w*.5)/b.sx),0,b.nx-1),k=clamp(Math.floor((z-b.z+b.d*.5)/b.sz),0,b.nz-1);
 return !b.cells[(j*b.nx+i)*b.nz+k].dead&&(!b.fall||j<b.fall.j)
}
function floorAt(x,z,ceiling){
 let top=pond(x,z)?-.65:0;
 if(x<-283&&Math.abs(z-239)<10.5){const deck=clamp((-283-x)/89,0,1)*17.2;if(ceiling>=deck-.55)top=deck}
 if(Math.abs(x-trackX)<4.2&&ceiling>=8.8)top=9.58;
 if(Math.abs(x-trackX)<2.68&&z>trainZ-8&&z<trainZ+83.5&&ceiling>=12.28)top=13.12;
 for(const [a,b,w,d,h] of obstacles)if(Math.abs(x-a)<w&&Math.abs(z-b)<d&&ceiling>=h-.25)top=Math.max(top,h);
 for(const b of buildings)if(!b.destroyed&&Math.abs(x-b.x)<b.w*.5+.36&&Math.abs(z-b.z)<b.d*.5+.36){
 const j=Math.min(b.ny-1,Math.floor((ceiling+.08)/b.sy)-1);for(let k=j;k>=0;k--)if(cellAt(b,x,z,k)){top=Math.max(top,(k+1)*b.sy);break}
 }
 return top
}
function blocked(x,z,y){
 const feet=y-(play.ride?2.9:1.86);
 for(const b of buildings)if(!b.destroyed&&Math.abs(x-b.x)<b.w/2+.39&&Math.abs(z-b.z)<b.d/2+.39&&feet<b.h-.14){
 if(cellAt(b,x,z,Math.floor((feet+.18)/b.sy))||cellAt(b,x,z,Math.floor((y+.14)/b.sy)))return true
 }
 for(const [a,b,w,d,h]of obstacles)if(Math.abs(x-a)<w&&Math.abs(z-b)<d&&feet<h-.15)return true;
 return false
}
function cameraPose(){
 const shake=config.shake?play.shake:0;
 cam.position.copy(play.p);cam.position.y+=shake*Math.sin(now*79);cam.rotation.set(play.pitch+shake*.067*Math.sin(now*62),-play.yaw,shake*.043*Math.sin(now*44),'YXZ');cam.updateMatrixWorld();
 hand.visible=!play.ride;blade.visible=play.ride;
 let f=play.grounded?Math.min(1,play.v.length()/11):.1;
 hand.position.set(Math.min(.407,cam.aspect*.27)+Math.cos(now*9)*.01*f,-.354+Math.sin(now*14)*.018*f+Math.sin(now*2)*.006,-.67+shake*.56);
 hand.scale.setScalar(cam.aspect<1?.69:.84);hand.rotation.set(.1+shake,.215,-.2);aura.rotation.y=now*2.5;aura.rotation.x=now*1.9;
}
function move(dt){
 if(driving){driveTick(dt);return}
 const p=play.p,v=play.v,H=play.ride?2.9:1.86,sin=Math.sin(play.yaw),cos=Math.cos(play.yaw);
 let dx=(held.KeyD||held.ArrowRight?1:0)-(held.KeyA||held.ArrowLeft?1:0)+joy.x,dz=(held.KeyW||held.ArrowUp?1:0)-(held.KeyS||held.ArrowDown?1:0)-joy.y;
 let speed=held.ShiftLeft||held.ShiftRight?1.9:1;
 const len=Math.max(1,Math.hypot(dx,dz));dx/=len;dz/=len;
 play.cool-=dt;let aimV=V(sin*dz+cos*dx,0,-cos*dz+sin*dx);
 if(play.hook){
 const d=play.hook.clone().sub(p);if(d.length()<2.6){play.hook=null;v.y=Math.max(v.y,7.7)}
 else{v.lerp(d.normalize().multiplyScalar(48),1-Math.exp(-14*dt));v.y+=dt*8}
 }else{
 aimV.multiplyScalar((play.flight?27:pond(p.x,p.z)?5.7:10)*speed);
 const factor=1-Math.exp(-dt*(play.flight?7.5:play.grounded?15:5));
 v.x=lerp(v.x,aimV.x,factor);v.z=lerp(v.z,aimV.z,factor);
 if(play.flight)v.y=lerp(v.y,((held.Space?1:0)-(held.KeyC||held.ControlLeft?1:0))*19*speed+Math.sin(play.pitch)*dz*19*speed,factor);
 else if(held.Space&&play.grounded)v.y=10.9
 }
 if(!play.flight&&!play.hook)v.y=Math.max(-53,v.y-dt*26);
 if(insideTrain&&play.grounded)p.z-=dt*18;
 const nx=clamp(p.x+dt*v.x,-566,328),nz=clamp(p.z+dt*v.z,-328,328);
 if(!blocked(nx,p.z,p.y))p.x=nx;else v.x=0;
 if(!blocked(p.x,nz,p.y))p.z=nz;else v.z=0;
 const top=floorAt(p.x,p.z,p.y-H+.58);
 const nextY=Math.min(154,p.y+dt*v.y);
 if(v.y>0&&blocked(p.x,p.z,nextY)&&!blocked(p.x,p.z,p.y))v.y=0;else p.y=nextY;
 play.grounded=p.y<=top+H+.002;
 if(play.grounded){p.y=top+H;v.y=Math.max(v.y,0)}
 insideTrain=play.grounded&&top===13.12;

 cameraPose();
 if(held.shot&&!play.ride)fire();
 tether.visible=false;
 if(play.hook)line(tether,play.hook,.042,0xffdf68);
 if(play.drag){const dest=cam.getWorldDirection(V()).multiplyScalar(9).add(p);dest.y+=1.6;play.drag.v.copy(dest.sub(play.drag.p)).multiplyScalar(6);play.drag.air=3;line(tether,play.drag.p,.055,0x77eaff)}
 if(held.KeyX){if(play.repair<1&&(play.repair+=dt)>=1){restoreAll();play.repair=2}}else play.repair=0;
}
let versus=null;
function beginRound(two=false){if(!two)versus={round:1,scores:[]};else versus.round=2;enter(1,0);job.time=job.left=60;job.name='玩家 '+versus.round+' · 积分赛';note('玩家 '+versus.round+' 开始，60 秒内尽量多得分',2)}
function roundEnd(){
 const r=versus;r.scores.push(play.score);job=null;save();chime();panel('versus')
}
const btn=(action,label,primary=false)=>'<button class="wide '+(primary?'cta':'')+'" data-do="'+action+'">'+label+'</button>';
function panel(k,opt={}){
 if(state!=='menu'){from=state;returnTo=from==='play'?'pause':''}
 if(driving)editMotor(driving,true);activePanel=k;state='menu';clearKeys();document.exitPointerLock?.();showUI();
 let name='',s='';
 if(k==='pause'){
 name='已暂停';s=btn('resume','继续游戏',true)+(job?'':btn('garage','载具驾驶'))+(driving?btn('restartRide','载具复位'):'' )+btn('help','操作指南')+btn('settings','游戏设置')+(job?btn('restart','重新挑战'):btn('map','城区地图')+btn('jobs','限时挑战'))+btn('reset','重建全城')+btn('home','返回主菜单')
 }else if(k==='settings'){
 name='游戏设置';
 const choices=(key,list)=>'<div>'+list.map((t,i)=>'<button class="'+(+config[key]===i?'sel':'')+'" data-do="opt-'+key+'-'+i+'">'+t+'</button>').join('')+'</div>';
 const slider=(key,min,max)=>'<input type="range" step=".01" min="'+min+'" max="'+max+'" aria-label="'+(key==='volume'?'音量':'视角灵敏度')+'" data-key="'+key+'" value="'+config[key]+'">';
 s=[['画面质量',choices('quality',['流畅','标准','精细'])],['城市光照',choices('day',['晴天','黄昏','夜景'])],['画面震动',choices('shake',['关闭','开启'])],['视角灵敏度',slider('sens',.25,2.5)],['音效',choices('muted',['开启','静音'])],['音量',slider('volume',0,1)]].map(([a,b])=>'<div class="row">'+a+b+'</div>').join('')+btn('back','完成',true);
 }else if(k==='jobs'){
 name='限时挑战';s=jobs.map((j,i)=>'<button class="job" data-do="job'+i+'"><span>'+j.name+'<small>'+(records[i]?'纪录 '+records[i]+' 分':j.time+' 秒')+'</small></span><p>'+j.goal+'</p></button>').join('')+btn('versus','双人轮流积分赛 · 每人 60 秒',true)
 }else if(k==='help'){
 name='操作指南';
 const rows=[['移动 / 加速','WASD / Shift'],['跳跃 / 上升','空格'],['切换飞行 / 下降','F / C'],['使用工具','左键'],['选择工具','1 – 4 / 滚轮'],['抓钩牵引','按住右键'],['牵引 / 抛出汽车','Q'],['进入 / 离开','B'],['载具选择','G'],['驾驶舱视角','V'],['载具复位','R'],['接任务 / 回收','E'],['打开地图','M'],['重建全城','长按 X'],['暂停 / 返回','Esc']];
 s=(touch?'<p>左侧摇杆移动，右侧滑动转向。点击准星按钮使用工具，按住「钩」牵引到目标。飞行时按「跳」上升，向下看并前进可下降。点左上角小地图切换地点，长按「重建」恢复街区。</p>':'<div class="help">'+rows.map(([a,b])=>'<div class="row">'+a+'<kbd>'+b+'</kbd></div>').join('')+'</div><p>点击画面锁定鼠标。如浏览器未允许锁定，可按住鼠标中键拖动或用 I、J、K、L 转向。</p>')+
 '<p><strong>载具驾驶</strong>　走近停放的载具或街上的汽车后按 B 进入。G 打开载具选择。V 切换视角，R 返回起点。停车后按 B 离开。驾驶时可环视，松开后镜头会自动回正。</p><p><strong>水上飞机</strong>　按住 W 增加油门，达到 68 公里/时后按空格起飞。松开 W 保持油门，A、D 转弯，空格爬升，C 下降。在开阔水面上方减速并下降即可降落。手机可用摇杆和右侧的升降按钮。</p><p><strong>震荡脉冲</strong> 震碎局部墙面。<strong>引力漩涡</strong> 聚拢物体后爆发。<strong>切割光束</strong> 按住可连续切割。<strong>修复力场</strong> 对准受损楼体重建。</p><p>可拆除的是分块楼房。湖岸、桥梁、亭阁和轨道保留，方便通行与定位。</p>'+btn('back','知道了',true)
 }else if(k==='info'){
 name='安徽 · 马鞍山';s='<p>从雨山湖向西，越过宁芜铁路，抵达江畔钢城。沿长江往南，去采石矶看江桥和楼阁。按下飞行键，还能从高空俯瞰整座城市。</p><p>这张虚构的游戏地图参考了马鞍山城区的地标和相对方位。道路间距、建筑外观、山体与桥梁经过艺术化处理。楼体遵循简化的游戏物理规则。</p><p>单人沙盒与本机双人轮流赛均可游玩。设置和最高分保存在本机浏览器中。</p><p>本机最高积分　<strong>'+best.toLocaleString('zh-CN')+'</strong></p>'+btn('back','返回',true)
 }else if(k==='map'){
 name='城区地图';s='<canvas id="bigmap" width="900" height="900"></canvas><div class="locations">'+sites.map((site,i)=>'<button data-do="site'+i+'">'+site.name+'</button>').join('')+'</div><p>上北下南。选择地点'+(from==='play'?'立即传送，保留当前街区状态。':'进入沙盒。')+'</p>'
 }else if(k==='result'){
 name=opt.win?'挑战成功':'时间到';s='<p>'+job.name+'　用时 '+opt.used+' 秒</p><p>'+(opt.win?'本次成绩 <strong>'+opt.score+' 分</strong>　最佳 '+records[opt.id]+' 分':job.goal)+'</p>'+btn('restart','再来一次',true)+btn('jobs','选择其他挑战')+btn('home','主菜单')
 }else if(k==='versus'){
 const [a,b]=versus.scores;name=b===undefined?'交换操作':'双人赛结束';s='<p>玩家 1　<strong>'+a+' 分</strong></p>'+(b===undefined?'<p>街区将恢复原状，轮到玩家 2。</p>'+btn('second','玩家 2 准备好了',true):'<p>玩家 2　<strong>'+b+' 分</strong></p><p>'+(a===b?'平局':'玩家 '+(a>b?1:2)+' 获胜')+'</p>'+btn('versus','再比一次',true))+btn('home','返回主菜单')
 }
 document.querySelector('h2').textContent=name;$('body').innerHTML=s;document.querySelector('article').scrollTop=0;
 if(k==='map'){
 const canvas=$('bigmap');mapxy(canvas.getContext('2d'),true,play.p.x,play.p.z,900/748,0,0);
 canvas.onclick=e=>{const b=canvas.getBoundingClientRect(),x=((e.clientX-b.left)/b.width-.5)*748,z=((e.clientY-b.top)/b.height-.5)*748;let best=1e6,index=0;
 sites.forEach(({point:[a,c]},i)=>{const d=Math.hypot(a-x,c-z);if(d<best){best=d;index=i}});if(best<67)command('site'+index);else note('点选地图白点或下方地点名称')}
 }
}
function back(){
 if(activePanel==='result'||activePanel==='versus'||activePanel==='jobs'&&job&&job.left<=0){command('home');return}
 if(from==='play'){if(activePanel==='pause')resumeGame();else panel('pause')}else{activePanel='';state='home';showUI()}
}
function command(a){
 audioStart();sound(480,330,.085,.09);
 if(driveCommand(a)){if(a==='restartRide'&&state==='menu')resumeGame();return}if(a==='back')return back();if(a==='map'&&state==='play'&&job){note('挑战中暂时关闭传送');return}
 if(a==='go'){versus=null;enter()}
 else if(a==='home'){versus=null;home()}
 else if(a==='resume')resumeGame();
 else if(a==='capture')lock();
 else if(a==='next'||a==='prev')selectSite(stage+(a==='next'?1:-1));
 else if(a==='fly')toggleFly();
 else if(a==='drive')toggleRide();
 else if(a==='act')interact();
 else if(a==='versus')beginRound();
 else if(a==='second')beginRound(true);
 else if(a==='reset'){restoreAll();resumeGame()}
 else if(a==='restart'){if(versus){if(versus.round===2)beginRound(true);else beginRound()}else enter(jobs[lastChallenge].site,lastChallenge)}
 else if(/^tool\d$/.test(a))equip(+a.slice(4));
 else if(/^job\d$/.test(a)){versus=null;const id=+a.slice(3);enter(jobs[id].site,id)}
 else if(/^site\d$/.test(a)){versus=null;enter(+a.slice(4),-1,from==='home')}
 else if(a==='sound'){config.muted=!config.muted;audioStart();save();showUI()}
 else if(a==='fullscreen'){
  try{const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();p?.catch(()=>note('当前窗口未允许全屏'))}catch{note('当前浏览器未提供全屏模式')}
 }
 else if(a.startsWith('opt-')){
 const [,key,v]=a.split('-');config[key]=['shake','muted'].includes(key)?!!+v:+v;save();audioStart();resize();lighting();panel('settings')
 }else panel(a)
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b){b.blur();command(b.dataset.do)}});
document.addEventListener('input',e=>{const k=e.target.dataset.key;if(!k)return;config[k]=+e.target.value;if(k==='volume')config.muted=false;audioStart();save()});
document.addEventListener('keydown',e=>{
 const k=e.code;if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k)&&state!=='menu')e.preventDefault();
 if(e.repeat)return;
 if(driveKey(k))return;
 if(k==='Escape'){if(state==='menu')back();else if(state==='play')panel('pause');return}
 if(state==='home'){
 if(k==='Enter'&&document.activeElement?.tagName!=='BUTTON')command('go');if(k==='KeyM')panel('map');
 if(k==='ArrowLeft'||k==='ArrowRight')command(k==='ArrowLeft'?'prev':'next');return
 }
 if(state==='menu'){if(k==='KeyM'&&activePanel==='map')back();return}
 held[k]=true;
 if(k==='KeyM'&&!job)panel('map');else if(k==='KeyM')note('挑战中暂时关闭传送，请跟随目标标记');
 if(k==='KeyF')toggleFly();if(k==='KeyQ')winch();if(k==='KeyE')interact();if(k==='KeyP')panel('pause');if(/^Digit[1-4]$/.test(k))equip(+k[5]-1)
});
document.addEventListener('keyup',e=>held[e.code]=false);
function look(x,y){if(driving){rideLook=clamp(rideLook+x*.0035*config.sens,cabin?-1.35:-PI,cabin?1.35:PI);rideTilt=clamp(rideTilt-y*.003*config.sens,-.21,.67);rideIdle=.95;return}play.yaw+=x*.00232*config.sens;play.pitch=clamp(play.pitch-y*.00232*config.sens,-1.51,1.5)}
document.addEventListener('mousemove',e=>{if(state!=='play')return;if(document.pointerLockElement||(e.buttons&4))look(e.movementX,e.movementY)});
document.addEventListener('pointerlockchange',()=>{if(state==='play'){$('restoreBtn').hidden=!!document.pointerLockElement||touch;if(!document.pointerLockElement){clearKeys();if(!touch)panel('pause')}}});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('wheel',e=>{if(state==='play'&&!driving)equip(play.tool+Math.sign(e.deltaY))},{passive:true});
const pointers=new Map;
document.addEventListener('pointerdown',e=>{
 if(state!=='play')return;const t=e.target.closest('[data-hold],#stick');if(t){
  const key=t.dataset.hold||'stick';pointers.set(e.pointerId,{key});t.setPointerCapture?.(e.pointerId);if(key==='hook')grappling();else if(key!=='stick')held[key]=true;else joyMove(e);return
 }
 if(e.target!==$('world')&&!document.pointerLockElement)return;
 if(e.pointerType!=='mouse'){pointers.set(e.pointerId,{key:'look',x:e.clientX,y:e.clientY});return}
 if(!document.pointerLockElement&&e.button!==1)lock();
 if(e.button===0){held.shot=true;if(!play.ride)fire()}else if(e.button===2)grappling()
});
function joyMove(e){const b=$('stick').getBoundingClientRect(),x=(e.clientX-b.left)/b.width*2-1,y=(e.clientY-b.top)/b.height*2-1;let m=Math.max(.6,Math.hypot(x,y));joy.x=x/m;joy.y=y/m;$('stick').firstElementChild.style.transform='translate('+joy.x*27+'px,'+joy.y*27+'px)'}
document.addEventListener('pointermove',e=>{
 const p=pointers.get(e.pointerId);if(!p||state!=='play')return;
 if(p.key==='stick')joyMove(e);
 if(p.key==='look'){look((e.clientX-p.x)*2.1,(e.clientY-p.y)*2.1);p.x=e.clientX;p.y=e.clientY}
});
function release(e){
 const p=pointers.get(e.pointerId);if(p){pointers.delete(e.pointerId);held[p.key]=false;if(p.key==='hook')play.hook=null;if(p.key==='stick'){joy.x=joy.y=0;$('stick').firstElementChild.style.transform=''}}
 if(e.pointerType==='mouse'){if(e.button===0)held.shot=false;if(e.button===2)play.hook=null}
}
document.addEventListener('pointerup',release);document.addEventListener('pointercancel',release);
addEventListener('blur',()=>{clearKeys();pointers.clear();if(state==='play')panel('pause')});
function tick(dt){
 if(state==='menu')return;now+=dt;
 if(state==='garage'){garageView();return}
 updateTraffic(dt,now);refreshFleet(dt);
 if(state==='home'){viewpoint();return}
 if(!driving&&(held.KeyJ||held.KeyL))play.yaw+=dt*(held.KeyL?1.84:-1.84);
 if(!driving&&(held.KeyI||held.KeyK))play.pitch=clamp(play.pitch+dt*(held.KeyI?1.4:-1.4),-1.51,1.5);
 move(dt);advanceFalls(dt);updateFx(dt);goalUpdate(dt);hudUpdate(dt)
}
let lastTick=0,wasMenu=false;
function frame(ms){
 const dt=lastTick?clamp((ms-lastTick)/1000,.001,.12):.016;lastTick=ms;
 if(state!=='menu'||!wasMenu||renderer.shadowMap.needsUpdate){
 let steps=Math.ceil(dt/.024);for(let i=0;i<steps;i++)tick(dt/steps);
 $('screenFx').style.opacity=state==='play'&&config.shake?fxKick:0;
 renderGame(now,state==='play'||state==='menu'&&from==='play');
 }
 wasMenu=state==='menu';
 if(ms>noticeUntil)$('toast').style.opacity=0;
 requestAnimationFrame(frame)
}
function start(){try{
 createCity();makeHand();initFx();createItems();setupDrive();equip(0);showUI();viewpoint();frame(performance.now());$('load').hidden=true
 }catch(e){$('load').innerHTML='<p>城市加载遇到问题。请刷新页面重试。</p>';throw e}}
requestAnimationFrame(start);

