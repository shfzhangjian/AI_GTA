'use strict';
const kit=['震荡脉冲','引力漩涡','切割光束','修复力场'],ink=[0xffba29,0xb17cff,0x4ae5ff,0x65ffac];
const play={p:V(),v:V(),yaw:0,pitch:0,grounded:false,flight:false,ride:false,speed:0,tool:0,score:0,chain:0,last:-9,cool:0,shake:0,hit:0,repair:0,hook:null,drag:null};
let state='home',now=0,held={},joy={x:0,y:0},job=null,stage=0,activePanel='',dustPool,effects=[],dust=[],tugs=[],fxCount=0,noticeUntil=0,beamTime=0,uiTime=0,fxKick=0;
let audio,master,noise;
function audioStart(){
 if(!window.AudioContext)return;
 if(!audio){audio=new AudioContext;master=audio.createGain();master.connect(audio.destination);noise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=2*Math.random()-1}
 if(audio.state==='suspended')audio.resume().catch(()=>{});master.gain.value=config.muted?0:config.volume
}
function sound(hz=490,to=300,len=.13,vol=.15,kind='sine',delay=0){
 if(!audio||config.muted||!config.volume)return;let t=audio.currentTime+delay,g=audio.createGain(),s;
 if(kind==='noise'){s=audio.createBufferSource();s.buffer=noise;s.loop=true;const f=audio.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(hz,t);f.frequency.exponentialRampToValueAtTime(to,t+len);s.connect(f);f.connect(g)}
 else{s=audio.createOscillator();s.type=kind;s.frequency.setValueAtTime(hz,t);s.frequency.exponentialRampToValueAtTime(to,t+len);s.connect(g)}
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+len);g.connect(master);s.start(t);s.stop(t+len+.03)
}
function rumble(a=1){sound(123,25,.62,.47*a,'triangle');sound(2400,90,.86,.86*a,'noise');sound(65,27,.67,.48*a,'sine',.04)}
function chime(){[540,680,810].forEach((n,i)=>sound(n,n*1.02,.21,.14,'sine',i*.065))}
function note(s,seconds=1.9){$('toast').textContent=s;$('toast').style.opacity=1;noticeUntil=performance.now()+seconds*1000}
function points(n){
 if(!n)return;if(now-play.last>2.3)play.chain=0;
 play.chain=Math.min(35,play.chain+n);play.last=now;play.score+=Math.round(n*65*(1+.045*play.chain));
 best=Math.max(best,play.score);play.hit=.18;uiTime=0
}
function kick(n){play.shake=Math.min(.22,play.shake+n);fxKick=Math.min(1,fxKick+n*5)}
const hand=group(hands),power=basic(ink[0]),shell=lit(0xffab1a),metal=lit(0x3a515e),dark=lit(0x162634),silver=lit(0xb5c8c8),aura=group(hand,0,.07,-.37),blade=group(hands);
function makeHand(){
 const B=(x,y,z,w,h,d,c)=>box(hand,x,y,z,w,h,d,c);
 const C=(z,r,len,c)=>pipe(hand,0,0,z,r,len,c,'z',r,10);
 C(.24,.167,.45,dark);C(.16,.18,.28,shell);C(.018,.19,.046,metal);C(-.01,.179,.028,power);C(-.05,.173,.05,silver);C(-.17,.148,.24,dark);
 B(0,.144,.105,.21,.084,.29,metal);B(0,.19,.1,.166,.016,.207,dark);
 for(let i=0;i<4;i++)B(0,.202,.035+i*.041,.117,.009,.018,power);
 for(const s of [-1,1]){
 B(.138*s,.07,.163,.089,.14,.26,shell);B(.153*s,.064,-.137,.053,.105,.2,silver);
 for(let k=0;k<5;k++)B(.185*s,.091,.064+k*.044,.008,.063,.018,dark).rotation.x=-.3;
 }
 for(let i=0;i<4;i++){const a=i*PI*.5+.7,px=Math.cos(a)*.139,py=Math.sin(a)*.139;
 const g=group(hand,px,py,-.255);g.rotation.z=a;g.rotation.y=-.35;
 box(g,0,0,0,.076,.092,.174,metal);box(g,.035,0,.01,.036,.102,.145,shell);box(g,-.041,0,-.01,.014,.06,.117,power);
 box(g,0,0,-.101,.09,.1,.056,dark);box(g,-.018,0,-.154,.072,.083,.082,silver).rotation.y=.48;box(g,-.045,0,-.19,.057,.069,.024,power)
 }
 const orb=obj(new T.IcosahedronGeometry(.084,1),power,aura);obj(new T.IcosahedronGeometry(.094),basic(0xfffcde,{wireframe:true}),aura);
 for(let j=0;j<2;j++){let hoop=obj(new T.TorusGeometry(.116+j*.02,.005,6,32),power,aura);hoop.rotation.x=.4+j*1.47}
 for(const s of [-1,1]){
 box(blade,s*.47,-.31,-.9,.15,.21,1.12,shell);box(blade,s*.47,-.22,-.9,.06,.04,.82,silver);
 box(blade,s*.48,-.34,-1.32,.25,.25,.25,dark)}
 box(blade,0,-.46,-1.35,1.9,.48,.14,shell);box(blade,0,-.21,-1.35,1.97,.07,.17,dark);
 for(let i=-6;i<=6;i++)box(blade,i*.14,-.21,-1.25,.063,.07,.027,shell).rotation.z=-.55;
 blade.visible=false
}
function equip(i){play.tool=(i+4)%4;power.color.set(ink[play.tool]);$('toolName').textContent=kit[play.tool];Array.from($('slots').children).forEach((q,k)=>q.classList.toggle('sel',k===play.tool));sound(250,500,.09)}
const ray=new T.Ray(),bounds=new T.Box3(),out=V(),vec=V();
function intersect(x,y,z,w,h,d){
 bounds.min.set(x-w/2,y-h/2,z-d/2);bounds.max.set(x+w/2,y+h/2,z+d/2);
 return ray.intersectBox(bounds,out)?out.distanceTo(ray.origin):Infinity
}
function aim(limit=290,includeDead=false){
 const a=play.p,f=cam.getWorldDirection(V());ray.set(a,f);let r=limit,cell=null,car=null,kind='air';
 if(f.y<-.001&&-a.y/f.y<r){r=-a.y/f.y;kind='ground'}
 for(const b of buildings){
 if(b.destroyed&&!includeDead||intersect(b.x,b.h*.5,b.z,b.w,b.h,b.d)>r)continue;
 for(const c of b.cells){if(c.dead&&!includeDead)continue;
 const q=c.p,d=intersect(q.x,q.y,q.z,b.sx,b.sy,b.sz);if(d<r){r=d;cell=c;kind='tower'}}
 }
 for(const carObj of traffic){if(carObj.occupied)continue;
 const p=carObj.p,d=intersect(p.x,p.y+.9,p.z,carObj.vert?2:4.4,1.8,carObj.vert?4.4:2);
 if(d<r){r=d;cell=null;car=carObj;kind='car'}
 }
 const trainHit=intersect(trackX,11.4,trainZ+37.7,4.86,3.6,90.5),railHit=intersect(trackX,9.12,0,8.3,1.26,680);
 if(Math.min(trainHit,railHit)<r){r=Math.min(trainHit,railHit);cell=car=null;kind='rail'}
 for(const [x,z,w,d,h] of obstacles){const dis=intersect(x,h/2,z,w*2,h,d*2);if(dis<r){r=dis;cell=car=null;kind='sight'}}
 return {p:a.clone().addScaledVector(f,r),f,r,cell,car,kind}
}
const partsMax=730,flash=group();
function initFx(){
 dustPool=new T.InstancedMesh(cube,solid,partsMax);dustPool.frustumCulled=false;dustPool.count=0;dustPool.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(dustPool);
}
function grit(p,c,n=9,force=10,scale=1){
 for(let i=0;i<n;i++){if(dust.length>=partsMax)dust.shift();
 let k=i%5===1?'spark':i%3===0?'cloud':'stone',v=V(range(-1,1),range(-.3,1.2),range(-1,1)).multiplyScalar(force);
 const size=(k==='spark'?.15:k==='cloud'?range(.7,1.4):range(.23,.7))*scale;
 let life=k==='spark'?.56:k==='cloud'?1.55:range(2.6,5.2);
 dust.push({p:p.clone().add(V(range(-1,1),range(-1,1),range(-1,1))),v,life,max:life,c:color(k==='spark'?0xffad30:k==='cloud'?0xa19885:c).multiplyScalar(k==='spark'?3:range(.6,1.2)),size,k,rot:range(0,6)})
 }}
function effect(geo,c,p,life,start,end,rot=0,opacity=.85){
 let o=obj(geo,basic(c,{transparent:true,opacity,depthWrite:false,side:T.DoubleSide}),flash,p.x,p.y,p.z);o.rotation.x=rot;o.scale.setScalar(start);effects.push({o,life,max:life,start,end,opacity});return o
}
function blast(p,r,c){
 for(let i=0;i<2;i++){let a=effect(ring,c,p,.37,.35,r*(i?1.33:1),0,.86);a.quaternion.copy(cam.quaternion);a.rotateX(i?.96:.14)}
 effect(ball,c,p,.19,.65,r*.67,0,.53);grit(p,c,16,r*1.22,.82)
}
const ribbon=obj(rod,basic(0xffffff)),tether=obj(rod,basic(0xffdb63));ribbon.visible=tether.visible=false;
function line(o,p,width,hex){
 const a=V(.25,-.19,-.85).applyQuaternion(cam.quaternion).add(cam.position),dir=p.clone().sub(a);
 o.visible=true;o.position.copy(a).lerp(p,.5);o.scale.set(width,dir.length(),width);o.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());o.material.color.set(hex)
}
function markPool(c,m){c.pool.setMatrixAt(c.slot,m);c.pool.instanceMatrix.needsUpdate=true}
function removeCell(c,hard=false){
 if(c.dead)return;c.dead=true;const b=c.b;b.counts[c.j]--;markPool(c,nil);
 if(!hard){grit(c.p,pick([0x95a8ad,0xab9b8a,0xada89f,0x64899a]),9,13,1.3);
 for(const o of b.roof.children)if(o.position.y<0&&Math.abs(b.h+o.position.y-c.p.y)<b.sy*1.45)o.visible=false}
}
function topple(b,j,p){
 if(b.fall||b.destroyed)return;
 const dir=V(b.x-p.x+range(-1,1),0,b.z-p.z+range(-1,1)).normalize();
 b.fall={j,t:0,base:V(b.x,j*b.sy,b.z),axis:V(dir.z,0,-dir.x),dir,q:new T.Quaternion(),duration:clamp(1.15+(b.h-j*b.sy)*.018,1.2,2.75)};
 rumble(.94);kick(.11);note((b.sign||'街区建筑')+' · 连锁坍塌',1.2)
}
function advanceFalls(dt){
 for(const b of buildings)if(b.fall){
 const f=b.fall;f.t+=dt;const u=Math.min(f.t/f.duration,1),ang=1.28*u*u;
 f.q.setFromAxisAngle(f.axis,ang);
 const shift=V(0,-u*u*(b.h-f.base.y)*.42,0).addScaledVector(f.dir,2*u);
 b.roof.quaternion.copy(f.q);b.roof.position.set(0,b.h-f.base.y,0).applyQuaternion(f.q).add(f.base).add(shift);
 const m=new T.Matrix4().makeRotationFromQuaternion(f.q),m0=new T.Matrix4().makeTranslation(-f.base.x,-f.base.y,-f.base.z);
 m.setPosition(f.base.clone().add(shift)).multiply(m0);
 let n=0;
 for(const c of b.cells)if(c.j>=f.j&&!c.dead){
 const mat=mt.multiplyMatrices(m,c.m);
 if(mat.elements[13]<f.base.y+b.sy*.09||u>=1){
  if(n<13&&dust.length<partsMax-8)grit(V().setFromMatrixPosition(mat).setY(Math.max(1.7,f.base.y+2)),0xb8aea0,6,8,1.7);
  removeCell(c,true);n++
 }else markPool(c,mat)
 }
 if(n)points(Math.ceil(n*.4));if(u>=1){
  b.fall=null;b.destroyed=b.counts.every(n=>n===0);b.roof.visible=false;rumble(.66);kick(.095);renderer.shadowMap.needsUpdate=true;
  if(job&&job.id===1&&b===coreBlock)job.low=true;
 }
 }}
function damage(p,r,style,guarantee=null){
 let got=0;
 for(const b of buildings){
 if(b.destroyed||b.fall||Math.abs(p.x-b.x)>b.w/2+r||Math.abs(p.z-b.z)>b.d/2+r)continue;
 let hit=0,lowest=1e5;
 for(const c of b.cells){
 if(c.dead)continue;const q=c.p;
 const dx=Math.max(0,Math.abs(q.x-p.x)-b.sx*.4),dy=Math.max(0,Math.abs(q.y-p.y)-b.sy*.37),dz=Math.max(0,Math.abs(q.z-p.z)-b.sz*.4);
 if(c===guarantee||dx*dx+dy*dy+dz*dz<r*r){removeCell(c);hit++;lowest=Math.min(lowest,c.j)}
 }
 if(hit){got+=hit;
 for(let j=lowest;j<b.ny;j++)if(b.counts[j]<=Math.floor(b.nx*b.nz*.43)&&b.counts.slice(j+1).some(n=>n>0)){topple(b,j,p);break}
 if(!b.counts[b.ny-1])b.roof.visible=false;
 if(!b.counts.some(n=>n>0))b.destroyed=true;
 }
 }
 for(const a of traffic)if(a.p.distanceTo(p)<r+3&&a!==play.drag){const d=a.p.clone().sub(p).setY(1.7).normalize();a.v.copy(d).multiplyScalar(style===1?-24:21);a.v.y=range(7,14);a.air=3;got++}
 if(got){points(got);renderer.shadowMap.needsUpdate=true}return got
}
function rebuild(b){
 b.fall=null;b.destroyed=false;b.roof.visible=true;b.roof.children.forEach(o=>o.visible=true);b.roof.position.set(b.x,b.h,b.z);b.roof.rotation.set(0,0,0);
 b.counts.fill(b.nx*b.nz);for(const c of b.cells){c.dead=false;markPool(c,c.m)}
 if(Math.abs(play.p.x-b.x)<b.w/2+.55&&Math.abs(play.p.z-b.z)<b.d/2+.55&&play.p.y<b.h+1.9){play.p.y=b.h+2;play.v.y=0}
 if(job&&job.id===1&&b===coreBlock)job.low=false;renderer.shadowMap.needsUpdate=true
}
function restoreAll(silent=false){
 for(const b of buildings)if(b.fall||b.cells.some(c=>c.dead))rebuild(b);
 for(const a of traffic)a.air=0;play.drag=play.hook=null;dust.length=tugs.length=0;dustPool.count=0;
 for(const e of effects){flash.remove(e.o);e.o.material.dispose()}effects.length=0;
 if(!silent){note('街区已重建');chime();kick(.042)}
}
function fire(){
 if(play.cool>0)return;let k=play.tool,h=aim(265,k===3),p=h.p;
 play.cool=[.51,1.55,.105,.39][k];beamTime=.105;line(ribbon,p,k===2?.075:.05,ink[k]);
 if(k===3){
 if(!h.cell||!h.cell.b.cells.some(c=>c.dead)){note('对准有缺口的楼体使用，长按 X 可重建全城',1.3);return}
 rebuild(h.cell.b);blast(p,5,ink[k]);chime();note('建筑已复原',1);return
 }
 const r=[8.4,13,2.35][k];
 if(k===2){sound(510,308,.14,.07,'sawtooth');kick(.011)}
 else {sound(410,49,.25,.24,'triangle');kick(.07)}
 if(h.kind==='air')return;
 if(k===1){
 const core=effect(ball,0xb079ff,p,1.43,3.9,.01,0,.86);tugs.push({p,life:1.19,core});
 for(let i=0;i<4;i++){const o=effect(ring,0xc188ff,p,1.28,14+i,1,i*.83);o.rotation.y=i*.78}sound(78,650,1.15,.3,'sawtooth');return
 }
 blast(p,r,ink[k]);damage(p,r,k,h.cell);if(k!==2)rumble(.8)
}
function updateFx(dt){
 beamTime-=dt;ribbon.visible=beamTime>0;play.hit-=dt;play.shake=Math.max(0,play.shake-1.2*dt);fxKick=Math.max(0,fxKick-3*dt);
 for(let i=tugs.length-1;i>=0;i--){
 const g=tugs[i];g.life-=dt;
 for(const a of [...traffic,...dust])if(a.p.distanceTo(g.p)<22){a.v.addScaledVector(vec.copy(g.p).sub(a.p).normalize(),dt*68);if('air' in a)a.air=3}
 if(g.life<0){damage(g.p,14.8,1);blast(g.p,16,ink[1]);rumble();kick(.16);tugs.splice(i,1)}
 }
 for(let i=effects.length-1;i>=0;i--){let a=effects[i];a.life-=dt;
 if(a.life<0){flash.remove(a.o);a.o.material.dispose();effects.splice(i,1);continue}
 const f=a.life/a.max;a.o.scale.setScalar(lerp(a.end,a.start,f*f));a.o.material.opacity=f*a.opacity
 }
 let n=0;
 for(let i=dust.length-1;i>=0;i--){
 let a=dust[i];a.life-=dt;if(a.life<=0){dust.splice(i,1);continue}
 if(a.k==='cloud'){a.v.multiplyScalar(Math.exp(-dt*3.4));a.v.y+=2.1*dt}else a.v.y-=dt*25;
 a.p.addScaledVector(a.v,dt);if(a.p.y<a.size*.5){a.p.y=a.size*.5;a.v.y=Math.abs(a.v.y)*.32;a.v.x*=.68;a.v.z*=.68}
 if(a.p.y>a.size*.5+.1)a.rot+=dt*3;
 let s=a.size*Math.min(1,a.life*2.1);if(a.k==='cloud')s*=.4+Math.sin(PI*a.life/a.max)*1.3;
 dustPool.setMatrixAt(n,matrix(a.p.x,a.p.y,a.p.z,s,a.k==='spark'?s*4:s*.84,s*.87,a.rot,a.rot*.71,0));dustPool.setColorAt(n,a.c);n++
 }
 dustPool.count=n;dustPool.instanceMatrix.needsUpdate=true;if(dustPool.instanceColor)dustPool.instanceColor.needsUpdate=true
}

