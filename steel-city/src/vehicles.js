'use strict';
// All vehicles face local -Z. The root follows the contact surface.
const fleetData=[
 {name:'江鸥',kind:'水上飞机',dock:'长江 · 水上起降区',pos:[-351,91],yaw:0,seat:[-.29,2.38,-.49],far:16.7,high:5.2,look:1.64,size:15,side:1,limit:55,tip:'加速滑水，达到起飞速度后抬头离水。松开方向键会自动改平。',help:'W 加油门 · S 减速 · A D 转向 · 空格 爬升 · C 下降'},
 {name:'逐浪',kind:'运动快艇',dock:'雨山湖 · 南岸码头',pos:[23,84],yaw:-.435,seat:[.42,1.69,.33],far:9.4,high:3.25,look:.94,size:8,side:1,limit:23,tip:'油门越大，船头抬得越高。急转弯时会侧倾，松开油门滑行。',help:'W 加速 · S 减速或倒船 · A D 转向 · 空格 急停'},
 {name:'赤焰',kind:'双门跑车',dock:'湖南路 · 雨山湖站',pos:[10,103.6],yaw:-PI/2,seat:[-.42,1.12,-.02],far:7.4,high:2.45,look:.86,size:6.6,side:1,limit:38,tip:'驶上环湖公路，入弯前减速。按住手刹并转向可以漂移。',help:'W 前进 · S 刹车或倒车 · A D 转向 · 空格 手刹'},
 {name:'铁甲',kind:'履带推土车',dock:'湖东中路 · 施工区',pos:[120,-14],yaw:1.29,seat:[0,2.59,.52],far:9.6,high:4.1,look:1.38,size:8.7,side:-1,limit:15,tip:'开向可拆建筑，用铲板推开外墙。倒车后可再次冲入街区。',help:'W 前进 · S 倒车 · A D 转向 · 空格 刹车'}
];
const fleet=[],wakePool=[],tireMarks=[];
let driving=null,cabin=false,garageIndex=0,garageFrom='home',garageStart=0,rideLook=0,rideTilt=0,rideIdle=0,brakeGlow,engineSynth,ringGate,trailTimer=0,rideMapT=0,course=null,selectedColor=0;
const matCache=new Map();
function paint(v){if(v.isMaterial)return v;if(!matCache.has(v))matCache.set(v,lit(v));return matCache.get(v)}
const graphite=0x202e3b, rubber=0x111c25,whiteBody=0xf5f4e8, steelBody=0x899aa6, glassBody=0x27556b,amberBody=0xffa411,blueBody=0x097482,redBody=0xee4529;
const hotLamp=basic(0xfff4b2),coolLamp=basic(0x8ef8ff),redLamp=basic(0xff3522),sealWindow=lit(0x70c6df,{transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide});
function bodyBlock(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 const b=box(g,x,y,z,w,h,d,paint(c));b.rotation.set(rx,ry,rz);return b
}
function oval(g,c,x,y,z,w,h,d){
 const b=obj(new T.SphereGeometry(1,18,11),paint(c),g,x,y,z);b.scale.set(w,h,d);return b
}
function strut(g,c,a,b,r,flat=r){
 const p=V(...a),delta=V(...b).sub(p),mid=p.addScaledVector(delta,.5);
 const o=bodyBlock(g,c,mid.x,mid.y,mid.z,r,delta.length(),flat);o.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());return o
}
function hull(g,c,levels){
 const pos=[],index=[];
 levels.forEach(([y,points],j)=>{const m=points.length;for(let i=0;i<m;i++){
 const [x,z]=points[i];pos.push(x,y,z);const k=j*m+i,p=j*m+(i+1)%m;
 if(j)index.push(k-m,p-m,p,k-m,p,k);
 if(i>1&&j===0)index.push(0,i-1,i);if(i>1&&j===levels.length-1)index.push(j*m,k,k-1)
 }});
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(index);
 const geom=geo.toNonIndexed();geom.computeVertexNormals();const mat=paint(c).clone();mat.side=T.DoubleSide;
 return obj(geom,mat,g)
}
function flankLabel(parent,text,x,y,z,w,h,bg,fg){
 for(const side of [-1,1])label(parent,text,x*side,y,z,w,h,side*PI/2,bg,fg)
}
function circular(g,c,x,y,z,r,thick,axis='z'){
 const o=obj(new T.TorusGeometry(r,thick,8,28),paint(c),g,x,y,z);if(axis==='x')o.rotation.y=PI/2;if(axis==='y')o.rotation.x=PI/2;return o
}
function helm(g,x,y,z,r){
 const wheel=group(g,x,y,z);circular(wheel,rubber,0,0,0,r,r*.109);
 for(let i=0;i<3;i++){let a=i*PI*2/3+PI/2;strut(wheel,steelBody,[0,0,0],[Math.sin(a)*r,Math.cos(a)*r,0],r*.15)}
 pipe(wheel,0,0,.014,r*.34,.06,graphite,'z');pipe(wheel,0,0,.052,r*.14,.018,amberBody,'z');
 return wheel
}
function fitDashboard(v,x,y,z,w,h){
 const screen=surface(512,160,(c,W,H)=>{c.fillStyle='#102330';c.fillRect(0,0,W,H)});
 const dash=obj(plane,basic(0xffffff,{map:screen}),v.body,x,y,z);
 dash.scale.set(w,h,1);dash.rotation.x=-.15;v.screen=screen;
 bodyBlock(v.body,graphite,x,y-.023,z-.065,w+.07,h+.09,.1,-.15);
}
function makePlane(v){
 const g=v.body,orange=0xff5d24,ink=0x16304a;
 v.cowl=oval(g,whiteBody,0,1.491,.29,.89,.585,3.29);bodyBlock(g,graphite,0,1.648,-.75,1.52,.46,.82);
 oval(g,orange,0,1.515,-2.05,.8,.663,1.29);
 const tail=pipe(g,0,1.88,3.19,.68,5.49,whiteBody,'z',.185,18);tail.rotation.x=PI/2-.081;
 for(const s of [-1,1]){
 strut(g,orange,[s*.84,1.51,-1.83],[s*.84,1.54,1.21],.116,.08);
 strut(g,ink,[s*.69,1.53,.66],[s*.215,2.1,5.89],.092,.053);
 const float=oval(g,whiteBody,s*1.4,.21,-.24,.35,.43,2.95);float.rotation.x=.045;
 oval(g,ink,s*1.4,.096,-.24,.358,.32,2.94);bodyBlock(g,orange,s*1.4,.5,-2,.43,.065,.72,.15);
 for(const a of [-1,1]){strut(g,ink,[s*.54,1.33,a*1.13],[s*1.4,.42,a*1.16],.125);strut(g,steelBody,[s*.39,1.27,-a*.9],[s*1.4,.4,a*1.07],.05)}
 strut(g,ink,[s*.61,1.34,.32],[s*4.38,2.94,.47],.113);
 strut(g,whiteBody,[s*.78,1.61,-1.26],[s*.79,2.99,-.78],.089);
 strut(g,ink,[s*.79,1.71,1.26],[s*.79,2.94,1],.109);
 bodyBlock(g,sealWindow,s*.788,2.38,.05,.023,.94,1.76);
 bodyBlock(g,orange,s*.786,1.85,.06,.05,.11,2.16);
 bodyBlock(g,ink,s*.79,2.27,.49,.065,1.35,.075);
 bodyBlock(g,graphite,s*.42,2.16,.62,.58,1.05,.23,.13);
 bodyBlock(g,graphite,s*.42,2.52,.7,.36,.38,.23);
 const wing=group(g,0,2.996,.05);wing.rotation.z=s*.028;
 oval(wing,whiteBody,s*3.42,0,0,3.98,.152,1.014);
 bodyBlock(wing,whiteBody,s*3.67,0,0,6.78,.178,1.46);
 bodyBlock(wing,orange,s*6.21,.007,0,1.65,.213,1.54);
 bodyBlock(wing,ink,s*5.15,.006,0,.22,.23,1.54);
 bodyBlock(wing,s<0?redLamp:coolLamp,s*7.06,.03,.1,.18,.17,.34);
 bodyBlock(wing,ink,s*3.78,-.02,.77,5.98,.104,.06);
 const flap=bodyBlock(wing,0xc8cfcd,s*4,-.022,.863,4.15,.09,.29);v.flaps.push(flap);
 oval(g,whiteBody,s*1.05,2.16,5.49,1.49,.102,.729);
 bodyBlock(g,orange,s*2.07,2.17,5.52,.63,.132,.85);
 strut(g,ink,[s*.11,2,3.65],[s*1.49,2.16,5.5],.064)
 }
 bodyBlock(g,ink,0,3,.05,1.68,.117,2.2);
 bodyBlock(g,sealWindow,0,2.43,-1,1.51,1.05,.026,.39);
 bodyBlock(g,sealWindow,0,2.44,1.11,1.49,.92,.03,-.25);
 bodyBlock(g,orange,0,2.85,5.54,.134,2.12,1.05,.32);
 bodyBlock(g,ink,0,3.81,5.86,.165,.22,1.105,.32);
 bodyBlock(g,hotLamp,0,3.99,5.92,.128,.142,.159);
 flankLabel(g,'江 鸥',.085,3.15,5.68,.93,.33,'#e44518','#ffffff');
 flankLabel(g,'马鞍山',.904,1.55,.1,1.63,.38,'#152e44','#ffe5ad');
 pipe(g,0,1.6,-3.13,.55,.38,ink,'z',.63,20);
 v.prop=group(g,0,1.6,-3.4);v.spin=obj(new T.CircleGeometry(1.416,46),basic(0xbdd0d4,{transparent:true,opacity:.12,side:T.DoubleSide,depthWrite:false}),g,0,1.6,-3.4);v.spin.visible=false;const blur=circular(v.spin,amberBody,0,0,0,1.31,.023);blur.material=basic(0xffc468,{transparent:true,opacity:.37,depthWrite:false});
 for(let i=0;i<3;i++){const o=group(v.prop);o.rotation.z=i*TAU/3;oval(o,graphite,0,.69,0,.11,.75,.061);bodyBlock(o,amberBody,0,1.304,0,.115,.12,.074)}
 oval(g,orange,0,1.6,-3.53,.267,.261,.355);
 bodyBlock(g,graphite,0,1.946,-1.16,1.53,.38,.43);
 fitDashboard(v,-.272,2.032,-.91,.83,.263);v.wheel=helm(g,-.283,1.859,-.765,.166)
}
function makeSkiff(v){
 const g=v.body,sea=0x01858e;
 const outline=[[-.14,-3.47],[-.88,-2.42],[-1.27,-.6],[-1.23,2.66],[-.89,2.94],[.89,2.94],[1.23,2.66],[1.27,-.6],[.88,-2.42],[.14,-3.47]];
 const scaled=k=>outline.map(([x,z])=>[x*k,z*k]);
 hull(g,sea,[[-.43,scaled(.62)],[.36,scaled(.97)]]);
 hull(g,whiteBody,[[.365,scaled(.97)],[.84,outline]]);
 hull(g,graphite,[[.84,outline],[.91,scaled(1.01)]]);
 hull(g,0xd4a671,[[.915,scaled(.954)],[.941,scaled(.95)]]);
 for(const s of [-1,1]){
 bodyBlock(g,whiteBody,s*1.132,1.04,1.18,.209,.35,3.21);
 bodyBlock(g,sea,s*1.135,1.218,1.18,.21,.049,3.18);
 strut(g,steelBody,[s*1.16,1.09,-.62],[s*.18,1.34,-3.24],.07);
 for(let i=0;i<3;i++)strut(g,steelBody,[s*(1.12-.366*i),.89,-.66-i*.99],[s*(1.12-.366*i),1.09+.096*i,-.66-i*.99],.052);
 bodyBlock(g,whiteBody,s*.5,1.26,1.1,.72,.86,.219,.19);
 bodyBlock(g,sea,s*.5,1.53,1.16,.72,.139,.235,.19);
 bodyBlock(g,whiteBody,s*.5,1.062,.68,.72,.21,.75);
 strut(g,graphite,[s*.972,1.19,-.7],[s*.98,1.93,-.37],.071);
 bodyBlock(g,graphite,s*.56,.616,3.13,.612,1.228,.556,-.07);
 oval(g,graphite,s*.56,1.205,3,.347,.31,.426);
 bodyBlock(g,sea,s*.56,1.075,3.416,.49,.1,.08);
 bodyBlock(g,s===1?coolLamp:redLamp,s*1.144,1.27,1.2,.109,.05,.184)
 }
 bodyBlock(g,whiteBody,0,1.12,-.68,2.13,.507,.52);
 bodyBlock(g,sealWindow,0,1.608,-.54,1.93,.681,.052,.442);
 bodyBlock(g,graphite,0,1.931,-.38,2.017,.05,.063);
 bodyBlock(g,whiteBody,0,1.29,2.3,2.08,.47,.26,.16);
 bodyBlock(g,whiteBody,0,1.08,1.92,2.15,.26,.62);
 fitDashboard(v,.394,1.355,-.4,.75,.213);
 v.wheel=helm(g,.413,1.198,-.12,.18);
 flankLabel(g,'逐 浪',1.255,.65,1.17,1.73,.35,'#006d74','#f4faff')
}
function tire(g,x,y,z,rad,width,hub){
 const holder=group(g,x,y,z),wheel=group(holder);
 pipe(wheel,0,0,0,rad,width,rubber,'x',rad,20);
 const side=Math.sign(x);
 pipe(wheel,side*width*.52,0,0,rad*.75,.038,hub,'x',rad*.75,16);
 pipe(wheel,side*width*.6,0,0,rad*.53,.056,graphite,'x',rad*.53,12);
 for(let j=0;j<5;j++){let a=group(wheel);a.rotation.x=j*TAU/5;bodyBlock(a,hub,side*width*.74,.34*rad,0,.049,.64*rad,.13*rad)}
 pipe(wheel,side*width*.81,0,0,rad*.152,.055,0xffbf3f,'x');
 return {holder,wheel,front:z<0,rad}
}
function makeCoupe(v){
 const g=v.body,c=v.paint||0xdd3326;
 const outline=(x,z)=>[[-.68*x,-z],[-x,-z*.78],[-x,z*.81],[-.77*x,z],[.77*x,z],[x,z*.81],[x,-z*.78],[.68*x,-z]];
 hull(g,c,[[.21,outline(.96,2.34)],[.61,outline(1.07,2.37)],[.886,outline(.95,2.08)]]);
 bodyBlock(g,graphite,0,.216,0,2.05,.126,4.06);
 bodyBlock(g,glassBody,0,1.097,1.028,1.61,.715,.051,-.92);
 bodyBlock(g,sealWindow,0,1.101,-.852,1.676,.997,.051,.997);
 bodyBlock(g,c,0,1.375,.117,1.66,.114,1.373);
 bodyBlock(g,graphite,0,1.44,.117,1.21,.028,1.23);
 for(const s of [-1,1]){
 bodyBlock(g,sealWindow,s*.846,1.111,.134,.046,.451,1.62);
 bodyBlock(g,graphite,s*.85,1.098,.614,.075,.529,.147);
 strut(g,c,[s*.911,.88,-1.267],[s*.78,1.383,-.55],.117);
 strut(g,c,[s*.928,.865,1.515],[s*.811,1.37,.65],.191);
 bodyBlock(g,c,s*.99,.562,0,.2,.453,2.072);
 bodyBlock(g,graphite,s*1.094,.685,.417,.039,.057,.296);
 bodyBlock(g,graphite,s*1.046,.961,-.669,.29,.112,.18);
 bodyBlock(g,graphite,s*.437,1.021,.502,.545,.596,.218,.138);
 bodyBlock(g,hotLamp,s*.65,.693,-2.207,.531,.122,.156,.11,-s*.32);
 bodyBlock(g,redLamp,s*.574,.688,2.223,.641,.108,.134,-.04,s*.32);
 bodyBlock(g,graphite,s*.672,.92,1.867,.08,.25,.142);
 for(const t of [-1,1])v.wheels.push(tire(g,s*.971,.396,t*1.417,.401,.321,steelBody))
 }
 bodyBlock(g,graphite,0,.979,1.911,2.089,.079,.309);
 bodyBlock(g,graphite,0,.448,-2.36,1.269,.212,.079);
 bodyBlock(g,graphite,0,.431,2.356,1.364,.245,.058);
 label(g,'皖 E · 0555',0,.49,2.397,.831,.19,0,'#134daa','#ffffff');
 bodyBlock(g,graphite,0,.714,-.794,1.788,.366,.291);fitDashboard(v,-.415,.937,-.621,.586,.176);v.wheel=helm(g,-.422,.83,-.339,.151)
}
function makeDigger(v){
 const g=v.body,c=amberBody;
 bodyBlock(g,c,0,1.17,.024,2.598,1.405,4.2);
 bodyBlock(g,graphite,0,1.886,1.3,2.342,.379,1.582);
 bodyBlock(g,c,0,3.397,.731,2.511,.198,2.401);
 bodyBlock(g,sealWindow,0,2.501,-.345,2.057,1.521,.032);
 bodyBlock(g,glassBody,0,2.51,1.75,2.05,1.45,.086);
 for(let j of [-1,1]){
 bodyBlock(g,graphite,1.384*j,.686,0,.641,1.209,4.29);
 for(let i=-2;i<=2;i++)v.wheels.push(tire(g,1.439*j,.614,i*.907,.507,.58,c));
 bodyBlock(g,c,j*1.418,1.37,0,.76,.183,4.36);
 for(let k of [-1,1])bodyBlock(g,graphite,1.044*j,2.529,.71+1.076*k,.135,1.659,.149);
 bodyBlock(g,hotLamp,j*.932,3.168,-.49,.397,.175,.152);
 strut(g,steelBody,[j*1.12,1.15,-.5],[j*1.64,.65,-3.28],.237);
 pipe(g,1.025*j,2.159,-1.481,.132,1.37,graphite)
 }
 bodyBlock(g,c,0,.882,-3.42,4.272,1.575,.32,.114);
 bodyBlock(g,steelBody,0,.145,-3.615,4.342,.235,.442);
 for(let j=-6;j<=6;j++)bodyBlock(g,graphite,j*.299,1.519,-3.268,.159,.312,.162,0,0,-.353);
 label(g,'钢城工程',0,1.51,2.13,2.016,.412,0,'#1d2c32','#ffbf21');fitDashboard(v,0,2.257,-.27,.954,.275);
 v.wheel=helm(g,0,1.989,.041,.213)
}
function setDock(v){
 const [x,z]=v.data.pos;
 Object.assign(v,{yaw:v.data.yaw,bank:0,pitch:0,speed:0,throttle:0,lat:0,steer:0,climb:0,air:false,impact:0,drift:0});
 v.p.set(x,v.id<2?-.38:0,z);poseCraft(v,0)
}
function poseCraft(v,dt){
 const wet=v.id<2&&!v.air,t=now+v.id*2,ratio=Math.abs(v.speed)/v.data.limit;
 const bob=wet?.057*Math.sin(t*2.67)+ratio*.065*Math.sin(t*8.1):0;
 v.body.position.copy(v.p);v.body.position.y+=bob;
 v.body.rotation.set(v.pitch+(wet?.014*Math.sin(t*2.1):0),-v.yaw,-v.bank+(wet?.016*Math.sin(t*1.78):0),'YXZ');
 if(v.prop){v.prop.rotation.z+=dt*(driving===v?7+v.throttle*48:1.07);v.spin.visible=driving===v&&v.throttle>.29;v.prop.visible=!v.spin.visible;v.cowl.visible=driving!==v||!cabin}
 for(const w of v.wheels){w.wheel.rotation.x-=v.speed*dt/w.rad;if(v.id===2&&w.front)w.holder.rotation.y=-v.steer*.54}
 for(const f of v.flaps)f.rotation.x=v.bank*Math.sign(f.position.x)*.63;
 if(v.wheel)v.wheel.rotation.z=-v.steer*.91;
 if(driving===v&&now-v.displayTime>.085){
  v.displayTime=now;const a=v.screen.image.getContext('2d');a.fillStyle='#081924';a.fillRect(0,0,512,160);
  a.fillStyle='#59e5e0';a.fillRect(18,134,476*ratio,10);
  a.fillStyle='#f4fcff';a.font='900 94px Arial';a.fillText(String(Math.round(Math.abs(v.speed)*3.6)).padStart(3,'0'),15,105);
  a.font='bold 33px Arial';a.fillStyle='#67d4e6';a.fillText('km/h',201,103);
  a.fillStyle='#ffc54d';a.fillText(v.id===0?Math.round(Math.max(0,v.p.y+.38))+' m':v.speed<-.25?'R':v.speed>.3?'D':'P',337,61);
  a.fillText(String((Math.round(v.yaw*180/PI)%360+360)%360).padStart(3,'0')+'°',337,108);
  v.screen.needsUpdate=true
 }
}
function setupDrive(){
 fleetData[0].seat=[-.29,2.39,-.11];fleetData[1].seat=[.42,1.774,.538];fleetData[2].seat=[-.42,1.182,.141];fleetData[3].seat=[0,2.718,.691];
 fleetData.forEach((data,id)=>{
 const v={id,data,p:V(),body:group(),wheels:[],flaps:[],displayTime:-5};
 [makePlane,makeSkiff,makeCoupe,makeDigger][id](v);v.body.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}});
 fleet.push(v);setDock(v)
 });
 setupWake();initCourse();buildGarage();
}
function nearby(){
 let best=null,d=7.6;for(const v of fleet){
 const k=v.p.distanceTo(play.p);if(k<d){best=v;d=k}
 }
 if(best)return best;
 for(const boat of boats){const k=play.p.distanceTo(boat.position);if(boat.visible&&k<Math.min(d,5.2)){best=boat;d=k}} for(const t of traffic){if(t.occupied||t.air>0)continue;const k=play.p.distanceTo(t.p);if(k<Math.min(d,5.75)){best=t;d=k}}
 return best
}
function editMotor(v,stop=false){
 if(!audio)return;
 if(!engineSynth&&!stop){
  const amp=audio.createGain(),filter=audio.createBiquadFilter(),o=audio.createOscillator(),sub=audio.createOscillator();
  amp.gain.value=0;filter.type='lowpass';o.type='sawtooth';sub.type='triangle';o.connect(filter);sub.connect(filter);filter.connect(amp);amp.connect(master);o.start();sub.start();
  engineSynth={amp,filter,o,sub}
 }
 if(!engineSynth)return;
 const t=audio.currentTime,{amp,filter,o,sub}=engineSynth;
 if(stop){amp.gain.cancelScheduledValues(t);amp.gain.setTargetAtTime(0,t,.028);return}
 const f=Math.abs(v.speed)/v.data.limit,hz=[59,42,46,28][v.id]+(v.id===0?v.throttle:f)*[110,104,125,38][v.id];
 o.frequency.setTargetAtTime(hz,t,.088);sub.frequency.setTargetAtTime(hz*.502,t,.083);filter.frequency.setTargetAtTime(173+f*660,t,.07);amp.gain.setTargetAtTime(.088+.074*f,t,.08)
}
function leaveMode(){
 if(driving)editMotor(driving,true);if(driving?.cowl)driving.cowl.visible=true;driving=null;play.ride=false;course=null;
 if(ringGate)ringGate.visible=false;clearWake();$('rideHud').hidden=true;$('hud').classList.toggle('riding',false);$('hud').classList.toggle('pilot',false);$('drive').textContent='载具';$('ridePrompt').hidden=true;
 cam.fov=70;cam.updateProjectionMatrix();hand.visible=true;blade.visible=false;
}
function parkAll(){
 leaveMode();for(const v of fleet)setDock(v);for(const a of traffic)a.occupied=false;for(const b of boats)b.visible=true;
}
function board(v){
 if(boats.includes(v)){const b=v;for(const other of boats)other.visible=true;b.visible=false;v=fleet[1];setDock(v);v.p.copy(b.position).setY(-.38);v.yaw=Math.atan2(-Math.sin(-b.rotation.y)*43,-Math.cos(-b.rotation.y)*35);v.speed=1.9}else if(!v.body){
  const a=v;v=fleet[2];for(const t of traffic)t.occupied=false;a.occupied=true;
  setDock(v);v.p.copy(a.p);v.yaw=(a.vert?0:PI/2)*(a.vert?1:a.d)+(a.vert&&a.d===1?PI:0);v.speed=3.4
 }
 if(driving)leaveMode();driving=v;play.ride=true;play.flight=false;play.grounded=false;insideTrain=false;play.v.set(0,0,0);play.hook=play.drag=null;tether.visible=ribbon.visible=false;
 v.impact=0;play.cool=0;play.pitch=0;play.shake=0;v.displayTime=-1;rideLook=rideTilt=rideIdle=0;clearKeys();
 hand.visible=blade.visible=false;$('ridePrompt').hidden=true;$('rideHud').hidden=false;$('hud').classList.toggle('riding',true);$('hud').classList.toggle('pilot',v.id===0);$('drive').textContent='离开';
 sound(95,305,.29,.15,'triangle');if(v.id<=2&&!job)beginCourse(v.id);
 note(touch?(v.id===0?'上推摇杆加油，按「升」拉起':'上推摇杆加速，左右操纵方向'):(v.id===0?'按住 W 滑水，时速 68 后按空格起飞':'已进入'+v.data.kind+' · V 切换驾驶舱'),3.4);
 poseCraft(v,0);rideCamera(v,0);updateDriveHud();renderer.shadowMap.needsUpdate=true;
}
function dismount(){
 const v=driving;if(!v)return;
 if(v.air||v.p.y>1&&v.id===0){note('先在水面降落，或按 R 返回起点');return}
 if(Math.abs(v.speed)>4){note('速度过快，请先减速停车');return}
 v.speed=v.throttle=v.pitch=v.bank=v.steer=v.lat=0;poseCraft(v,0);
 const p=v.p.clone();leaveMode();clearKeys();
 let q=null;
 for(const ang of [PI/2,-PI/2,PI,0]){
 const dir=ang+v.yaw,dist=[3.4,2.35,2.14,2.84][v.id]+(Math.cos(ang)!==0&&Math.abs(Math.cos(ang))>.99?2.7:0);
 const x=p.x+Math.sin(dir)*dist,z=p.z-Math.cos(dir)*dist,y=floorAt(x,z,p.y+1)+1.86;
 if(!blocked(x,z,y)&&(!q||!pond(x,z))){q=V(x,y,z);if(!pond(x,z))break}
 }
 play.p.copy(q||p.clone().add(V(0,2,0)));play.yaw=Math.atan2(p.x-play.p.x,play.p.z-p.z);play.pitch=-.135;play.v.set(0,0,0);play.speed=0;play.cool=.3;cameraPose();note('已离开'+v.data.kind+' · 可再次进入',1.2)
}
function switchRide(){
 if(driving){dismount();return}
 const found=nearby();if(found){board(found);return}
 if(job){note('挑战中请靠近停放的载具');return}openGarage(0)
}
function rideView(){
 if(!driving)return;cabin=!cabin;rideLook=rideTilt=rideIdle=0;rideCamera(driving,0);note(cabin?'驾驶舱视角':'跟随视角',1.2);sound(360,460,.084)
}
function resetRide(){
 if(!driving)return;const v=driving;
 setDock(v);clearWake();rideLook=rideTilt=rideIdle=0;
 if(course)beginCourse(v.id);if(v.id===1)for(const b of boats)b.visible=true;if(v.id===2)for(const t of traffic)t.occupied=false;rideCamera(v,0);note('已返回'+v.data.dock);renderer.shadowMap.needsUpdate=true
}
function driveKeys(){
 const turn=clamp((held.KeyD||held.ArrowRight?1:0)-(held.KeyA||held.ArrowLeft?1:0)+joy.x,-1,1),push=clamp((held.KeyW||held.ArrowUp?1:0)-(held.KeyS||held.ArrowDown?1:0)-joy.y,-1,1);
 return {turn,push,vert:(held.Space?1:0)-(held.KeyC||held.ControlLeft?1:0)}
}
const frontDir=a=>V(Math.sin(a),0,-Math.cos(a)),rightDir=a=>V(Math.cos(a),0,Math.sin(a));
function clearWater(x,z,r){
 if(x<-331){if(x>-331-r||x<-778||Math.abs(z)>468)return false;
 if(Math.abs(z-239)<11&&([-401,-583,-765].some(a=>Math.abs(x-a)<4.6)||x>-361))return false;
 return true}
 if(!pond(x,z))return false;
 for(const [a,b,rad] of islands)if(Math.hypot(x-a,z-b)<rad+r)return false;
 for(let k=0;k<8;k++)if(!pond(x+Math.sin(k*PI/4)*r,z+Math.cos(k*PI/4)*r))return false;
 return true
}
function vehicleImpact(v,msg){
 if(v.impact<0){sound(164,41,.27,.37,'triangle');sound(2600,120,.18,.272,'noise');kick(.071);if(msg)note(msg,1.5);v.impact=1.3}
}
function shipMove(v,dt,turn,push,vert){
 const planeMode=v.id===0;
 let f=clamp(v.speed/v.data.limit,0,1),d=1-Math.exp(-dt*3.4);
 if(planeMode){
  v.throttle=clamp(v.throttle+push*dt*.79,0,1);
  let targetSpeed=v.throttle*v.data.limit;
  if(!v.air&&push<-.3&&v.throttle<.04)targetSpeed=push*4.3;
  v.speed+=clamp(targetSpeed-v.speed,-dt*(push<0?16:8),dt*10.7);
  if(!v.air&&v.speed>18.8&&(vert>0||v.speed>26&&vert>=0)){
   v.air=true;v.p.y=-.27;v.climb=6.55;v.pitch=.16;chime();note('已离水 · 调整方向，穿过金色航标',1.7)
  }
  if(v.air){
   const lift=clamp((v.speed-13)/8,0,1);
   const vz=vert*Math.min(25.6,v.speed*.55)*lift-(1-lift)*10;
   v.climb=lerp(v.climb,vz,1-Math.exp(-dt*2.46));v.p.y+=dt*v.climb;
   if(v.p.y>=205){v.p.y=205;v.climb=Math.min(0,v.climb)}
   const bank=turn*.789;v.bank=lerp(v.bank,bank,1-Math.exp(-dt*2.53));
   v.yaw+=dt*v.bank*(1.12-.32*f);v.pitch=lerp(v.pitch,clamp(Math.atan2(v.climb,Math.max(15,v.speed)),-.44,.5),d);
  }else{
   v.yaw+=turn*dt*(1.08-.56*f);v.pitch=lerp(v.pitch,Math.max(0,f)*.18,d);v.bank=lerp(v.bank,.052*turn,d)
  }
 }else{
  const accel=held.Space?0:push*(push<0?7:v.data.limit);
  v.speed=lerp(v.speed,accel,1-Math.exp(-dt*(held.Space?4.4:push*v.speed<0?2.75:push?1.22:.64)));
  v.yaw+=dt*turn*(.67+1.03*f)*(v.speed<-1?-1:1);
  v.bank=lerp(v.bank,turn*f*.255,d);v.pitch=lerp(v.pitch,.103*f+.053*(push-f),d)
 }
 const np=v.p.clone().addScaledVector(frontDir(v.yaw),dt*v.speed*Math.cos(v.pitch));
 if(!v.air){
  if(clearWater(np.x,np.z,planeMode?3.1:2.03))v.p.copy(np);
  else{v.speed=-v.speed*.24;v.throttle=0;vehicleImpact(v,'靠近岸边，请转向或倒退')}
  return
 }
 if(Math.abs(np.z)>468||np.x<-778||np.x>438){
  v.yaw=Math.atan2(-np.x-100,np.z);v.bank=0;note('已到达飞行边界，自动转向城区',1.5);return
 }
 const x=np.x,z=np.z,y=np.y;
 const land=clearWater(x,z,3.1);
 if(y<=-.36&&land){
  v.p.copy(np).setY(-.38);v.air=false;v.climb=v.bank=v.pitch=0;v.speed=Math.min(v.speed,17);v.throttle=.12;
  sound(1190,60,.8,.61,'noise');splash(v,22,2.2);note('水面降落成功 · 按住减速即可停稳',2);return
 }
 const cityHit=buildings.some(b=>!b.destroyed&&Math.abs(x-b.x)<b.w/2+2.6&&Math.abs(z-b.z)<b.d/2+2.6&&y<b.h+.28&&cellAt(b,x,z,clamp(Math.floor((y+1.2)/b.sy),0,b.ny-1)));
 const bridgeHit=x<-330&&Math.abs(z-239)<12&&((y>13&&y<18)||([-401,-583,-765].some(px=>Math.abs(px-x)<7)&&y<93));
 const sceneHit=obstacles.some(([px,pz,w,d,h])=>Math.abs(px-x)<w+2&&Math.abs(pz-z)<d+1&&y<h);
 if(cityHit||bridgeHit||sceneHit||!land&&y<.16||Math.abs(x-trackX)<5&&y>5&&y<13){
  resetRide();vehicleImpact(v,'碰撞后已回到水上起降区');return
 }
 v.p.copy(np)
}
function roadMove(v,dt,turn,push){
 const dozer=v.id===3,handbrake=!!held.Space;
 let fraction=clamp(Math.abs(v.speed)/v.data.limit,0,1);
 const old=v.speed;
 if(handbrake)v.speed*=Math.exp(-dt*(dozer?6:1.4));
 else if(push===0)v.speed*=Math.exp(-dt*(dozer?2.4:.48));
 else v.speed+=clamp(push*(push<0?7.8:v.data.limit)-v.speed,-dt*(old>0?26:7),dt*(dozer?10.8:14.7));
 v.steer=lerp(v.steer,turn,1-Math.exp(-dt*8));
 const rot=v.steer*dt*(dozer?1.6:Math.min(1,Math.abs(v.speed)/3.4)*(2.05-.94*fraction)*(handbrake?1.76:1))*(v.speed<-.02?-1:1);
 v.yaw+=rot;v.lat=clamp((v.lat-rot*v.speed)*Math.exp(-dt*(handbrake?2:9)),-14,14);
 v.bank=dozer?0:lerp(v.bank,-turn*fraction*.074,dt*5.5);v.pitch=lerp(v.pitch,clamp((v.speed-old)*.09,-.044,.028),dt*5);
 const dir=frontDir(v.yaw),side=rightDir(v.yaw);
 const pos=v.p.clone().addScaledVector(dir,dt*v.speed).addScaledVector(side,dt*v.lat);
 if(dozer&&v.speed>1.4&&play.cool<=0){
 const hit=pos.clone().addScaledVector(dir,4.23);hit.y+=1.36;
 if(damage(hit,4.93,0)){rumble(.47);kick(.07);v.speed*=.86}play.cool=.18
 }
 const front=pos.clone().addScaledVector(dir,(v.speed<0?-1:1)*(dozer?2.08:1.85));
 const onBridge=front.x<-283&&Math.abs(front.z-239)<9;
 const badRoad=(q)=>Math.abs(q.z)>327||q.x>327||q.x< -685||pond(q.x,q.z)&&!onBridge||blocked(q.x,q.z,2.91+pos.y);
 if(badRoad(front)||badRoad(pos)||v.p.x<-330&&Math.abs(pos.z-239)>9.3){
  v.speed=-v.speed*.22;v.lat=0;vehicleImpact(v);return
 }
 pos.y=pos.x< -283&&Math.abs(pos.z-239)<10?clamp((-283-pos.x)/89,0,1)*17.2:0;
 if(pos.x< -283&&pos.x> -372)v.pitch=-Math.sin(v.yaw)*.19;
 for(const a of traffic)if(!a.occupied&&a.air<=0&&a.p.distanceToSquared(front)<4.6&&Math.abs(v.speed)>3){
 a.v.copy(dir).multiplyScalar(v.speed*.69).addScaledVector(side,6);a.v.y=dozer?7:3.5;a.air=2.74;
 if(!dozer)v.speed*=.74;vehicleImpact(v)
 }
 v.p.copy(pos)
}
function rideCamera(v,dt){
 const wet=v.id<2;
 if(rideIdle>0)rideIdle-=dt;else{rideLook*=Math.exp(-dt*3.62);rideTilt*=Math.exp(-dt*3.62)}
 play.p.copy(v.p).add(V(0,v.data.seat[1],0));play.yaw=v.yaw;play.speed=v.speed;
 const ratio=Math.abs(v.speed)/v.data.limit;
 if(cabin){
  cam.position.set(...v.data.seat).applyQuaternion(v.body.quaternion).add(v.body.position);
  const turn=new T.Quaternion().setFromEuler(new T.Euler(rideTilt-.092,-rideLook,0,'YXZ'));cam.quaternion.copy(v.body.quaternion).multiply(turn)
 }else{
  const dist=v.data.far*(cam.aspect<1?1.52:1)*(1+.076*ratio);
  const at=v.p.clone().add(V(0,v.data.look,0));
  const back=frontDir(v.yaw+rideLook).multiplyScalar(-dist*Math.cos(rideTilt));back.y=v.data.high-v.data.look+Math.sin(rideTilt)*dist;
  if(v.air)back.y-=Math.sin(v.pitch)*dist*.53;
  const dest=at.clone().add(back);
  dest.y=Math.max(wet?.57:.68,dest.y);
  for(let i=1;i<=14;i++){const q=at.clone().lerp(dest,i/14);if(buildings.some(b=>!b.destroyed&&Math.abs(q.x-b.x)<b.w/2+.5&&Math.abs(q.z-b.z)<b.d/2+.5&&q.y<b.h)){
    dest.lerpVectors(at,dest,Math.max(.24,(i-1)/14));dest.y+=1.39;break
  }}
  cam.position.copy(dest);cam.lookAt(at.clone().addScaledVector(frontDir(v.yaw),1.04+ratio*2.2));cam.rotateZ(-v.bank*(v.air?.185:.092))
 }
 if(config.shake&&play.shake)cam.position.y+=play.shake*Math.sin(now*92);
 const fov=(cabin?78:60)+(cam.aspect<1?14:0)+ratio*7;
 if(Math.abs(cam.fov-fov)>.05){cam.fov=fov;cam.updateProjectionMatrix()}
 cam.updateMatrixWorld()
}
function driveTick(dt){
 const v=driving;v.impact-=dt;play.cool-=dt;
 const {turn,push,vert}=driveKeys();
 if(v.id<2){v.steer=turn;shipMove(v,dt,turn,push,vert)}else roadMove(v,dt,turn,push);
 poseCraft(v,dt);rideCamera(v,dt);editMotor(v);advanceCourse(v,dt);
 if(held.KeyX){if(play.repair<1&&(play.repair+=dt)>=1){restoreAll();play.repair=2}}else play.repair=0
}
let wakes,trailStamp=0,wakeTop=0,mist,shadowDisc,windOverlay;
const sprayDrops=[],traceLog=[];
function setupWake(){
 const foam=surface(128,128,(a,w,h)=>{
  const g=a.createRadialGradient(64,64,1,64,64,64);g.addColorStop(0,'#faffffdc');g.addColorStop(.3,'#ddffff9f');g.addColorStop(1,'#cdffff00');a.fillStyle=g;a.fillRect(0,0,w,h);
  for(let i=0;i<104;i++){const u=Math.random()*TAU,r=Math.random()*59;a.fillStyle='rgba(255,255,255,'+(.65-r/100)+')';a.beginPath();a.arc(64+Math.sin(u)*r,64+Math.cos(u)*r,Math.random()*4,0,TAU);a.fill()}
 });
 wakes=new T.InstancedMesh(plane,basic(0xe1ffff,{map:foam,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.68}),184);
 mist=new T.InstancedMesh(ball,basic(0xe6fbff,{transparent:true,depthWrite:false,opacity:.75}),172);
 for(const m of [wakes,mist]){m.count=0;m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(m)}
 shadowDisc=obj(plane,basic(0x0a3346,{map:foam,transparent:true,depthWrite:false,opacity:.62}));shadowDisc.rotation.x=-PI/2;shadowDisc.visible=false;
}
function clearWake(){
 sprayDrops.length=traceLog.length=0;if(wakes)wakes.count=mist.count=0;
 if(shadowDisc)shadowDisc.visible=false;
 if(waterU.vessel)waterU.vessel.value.set(1e4,1e4,0,0)
}
function splash(v,count=4,power=1){
 const dir=frontDir(v.yaw),side=rightDir(v.yaw);
 for(let j=0;j<count;j++){
  const k=(j%2?1:-1),off=(v.id===0?1.42:1.18)*k;
  const p=v.p.clone().addScaledVector(side,off).addScaledVector(dir,range(-.74,1.4));p.y=-.16;
  const vel=dir.clone().multiplyScalar(range(-4,-1)+v.speed*.18).addScaledVector(side,k*range(1.8,4.4)*power);vel.y=range(1.6,4.9)*power;
  if(sprayDrops.length<170)sprayDrops.push({p,vel,r:range(.023,.097)*power})
 }
}
function updateWake(dt){
 const v=driving,wet=v&&v.id<=1&&!v.air,fast=v?Math.abs(v.speed):0;
 if(v&&v.id===0&&clearWater(v.p.x,v.p.z,1)){
  shadowDisc.visible=true;shadowDisc.position.copy(v.p).setY(-.311);shadowDisc.scale.set(14,9,1);shadowDisc.material.opacity=.67*clamp(1-v.p.y/122,.08,1);shadowDisc.rotation.z=-v.yaw
 }else shadowDisc.visible=false;
 if(wet)waterU.vessel.value.set(v.p.x,v.p.z,v.yaw,clamp(fast/18,0,1));else waterU.vessel.value.w=0;
 if(wet&&fast>1.1&&now-trailStamp>.043){
  trailStamp=now;const right=rightDir(v.yaw),dir=frontDir(v.yaw),q=clamp(fast/16,.2,1);
  for(const k of [-1,0,1]){
   const p=v.p.clone().addScaledVector(right,k*(v.id===0?1.38:1.08)).addScaledVector(dir,-2.16*Math.sign(v.speed));p.y=-.294;
   traceLog.push({p,yaw:v.yaw,off:k,t:0,scale:q,dir:right.clone().multiplyScalar(k*q*3.65)})
  }
  splash(v,fast>10?6:2,.44+q*.6);
  if(fast>9&&now-wakeTop>.28){sound(3600,740,.51,.047*q,'noise');wakeTop=now}
 }
 let count=0;
 for(let i=traceLog.length-1;i>=0;i--){
  const r=traceLog[i];r.t+=dt;
  if(r.t>=2.53||!pond(r.p.x,r.p.z)){traceLog.splice(i,1);continue}
  r.p.addScaledVector(r.dir,dt);r.dir.multiplyScalar(1-1.06*dt);const fade=1-r.t/2.53;
  const sz=(1.6+Math.sin(r.t)*1.96)*fade*r.scale;
  if(count<184)wakes.setMatrixAt(count++,matrix(r.p.x,r.p.y,r.p.z,sz,sz*1.74,1,-PI/2,0,-r.yaw+r.off*.33))
 }
 wakes.count=count;wakes.instanceMatrix.needsUpdate=true;count=0;
 for(let i=sprayDrops.length-1;i>=0;i--){
  const p=sprayDrops[i];p.vel.y-=15.7*dt;p.p.addScaledVector(p.vel,dt);
  if(p.p.y<-.33){sprayDrops.splice(i,1);continue}
  mist.setMatrixAt(count++,matrix(p.p.x,p.p.y,p.p.z,p.r,p.r*1.65,p.r,0,0,p.vel.x*.12))
 }
 mist.count=count;mist.instanceMatrix.needsUpdate=true
}
const routes=[
 {name:'沿江试飞',size:24,pts:[[-351,33,-89],[-200,78,-262],[88,96,-212],[240,105,22],[142,106,239],[-149,99,261],[-421,108,156],[-548,67,-93],[-536,32,-293]]},
 {name:'绕湖巡航',size:10,pts:[[5,0,45],[-6,0,-5],[-52,0,-55],[-21,0,-57],[27,0,-31],[65,0,8],[56,0,55],[23,0,78]]},
 {name:'环湖试驾',size:12,pts:[[-56,0,105],[-120,0,87],[-120,0,-49],[-105,0,-116],[67,0,-116],[120,0,-92],[120,0,62],[103,0,110],[11,0,110]]}
];
function initCourse(){
 ringGate=group();
 for(const [r,c,t] of [[1,0xffb924,.035],[.92,0xfff0b9,.011]]){
  obj(new T.TorusGeometry(r,t,6,52),basic(c,{transparent:true,opacity:.86}),ringGate)
 }
 for(let i=0;i<8;i++){const p=group(ringGate);p.rotation.z=i*PI/4;bodyBlock(p,basic(0xffe79c),0,1.02,0,.083,.135,.054)}
 ringGate.visible=false
}
function beginCourse(id){
 course={id,i:0,t:0,start:false,done:false,route:routes[id]};showGate()
}
function showGate(){
 const {id,i,route}=course,p=route.pts[i],last=i?route.pts[i-1]:[...fleetData[id].pos.slice(0,1),0,fleetData[id].pos[1]];
 ringGate.position.set(...p);ringGate.scale.setScalar(route.size*.76);ringGate.rotation.set(0,Math.atan2(p[0]-last[0],p[2]-last[2]),0);ringGate.visible=true
}
function advanceCourse(v,dt){
 if(!course||course.done)return;
 if(v.speed>1)course.start=true;
 if(course.start)course.t+=dt;
 const d=ringGate.position.distanceTo(v.p),a=course.route;
 ringGate.rotation.z+=.32*dt;
 if(d<=a.size){
  course.i++;points(3);chime();
  if(course.i<a.pts.length)showGate();
  else{
   course.done=true;ringGate.visible=false;const key='steel-route-'+v.id;
   let record=false;try{const last=+localStorage.getItem(key);if(last<=0||last>course.t){record=true;localStorage.setItem(key,course.t)}}catch{}
   note(a.name+'完成 · '+course.t.toFixed(1)+' 秒'+(record?' · 新纪录':''),4.6)
  }
 }
}
function driveMinimap(a,big,scale){
 for(const v of fleet){
  if(v===driving)continue;
  a.save();a.translate(v.p.x,v.p.z);const r=(big?16:11)/scale;
  a.fillStyle='#ffc654';a.beginPath();a.arc(0,0,r,0,TAU);a.fill();a.fillStyle='#132435';a.font='900 '+r*1.4+'px sans-serif';a.textAlign='center';a.textBaseline='middle';a.fillText(['飞','船','车','推'][v.id],0,.5);a.restore()
 }
 if(course&&!course.done){a.strokeStyle='#ffcc52';a.lineWidth=3/scale;a.beginPath();a.arc(ringGate.position.x,ringGate.position.z,10/scale,0,TAU);a.stroke()}
}
function drivePrompt(){
 if(driving||state!=='play'){$('ridePrompt').hidden=true;return}
 const v=nearby();$('ridePrompt').hidden=!v;$('drive').textContent=v?'进入':'载具';
 if(v)$('ridePrompt').textContent=(touch?'点击进入':'B  进入')+'  '+(v.body?v.data.name+' · '+v.data.kind:boats.includes(v)?'湖面游艇':'路过的汽车')
}
const headingName=['北','东北','东','东南','南','西南','西','西北'];
function updateDriveHud(){
 const v=driving;if(!v)return;
 const mph=Math.round(Math.abs(v.speed)*3.6),deg=(Math.round(v.yaw*180/PI)%360+360)%360;
 const speed=String(mph).padStart(3,'0');
 $('vSpeed').textContent=speed;$('vType').textContent=v.data.name+' · '+(cabin?'驾驶舱':'跟随');
 $('vHead').textContent=headingName[Math.floor((deg+22.5)/45)%8]+' '+String(deg).padStart(3,'0')+'°';
 $('vMode').textContent=v.id===0?(v.air?'飞行':mph>67?'可拉起':'滑水'):v.speed<-.25?'倒挡':v.speed>.25?'前进':'停稳';
 $('vBar').style.width=clamp((v.id===0?v.throttle:Math.abs(v.speed)/v.data.limit)*100,0,100)+'%';
 $('vRate').textContent=v.id===0?'油门 '+Math.round(v.throttle*100)+'%':'速度';
 $('vAlt').textContent=Math.round(Math.max(0,v.p.y+.38))+' 米';
 $('vPitch').textContent=(v.climb>0?'+':'')+v.climb.toFixed(1)+' 米/秒';
 $('horizon').style.transform='translateY('+clamp(v.pitch*42,-20,20)+'px) rotate('+(v.bank*180/PI)+'deg)';
 const e=$('vRoute');
 if(!course||job)e.textContent='';
 else if(course.done)e.textContent=course.route.name+'完成 · '+course.t.toFixed(1)+' 秒';
 else{
  const delta=ringGate.position.clone().sub(v.p),to=Math.atan2(delta.x,-delta.z)-v.yaw,ang=Math.atan2(Math.sin(to),Math.cos(to)),guide=Math.abs(ang)<.127?'正前方':(ang<0?'左转 ':'右转 ')+Math.round(Math.abs(ang)*180/PI)+'°';
  e.innerHTML='<b>'+course.route.name+'　'+(course.i+1)+' / '+course.route.pts.length+'</b>　'+guide+' · '+Math.round(delta.length())+' 米'+(v.id===0?'<span>目标高度 '+ringGate.position.y+' 米</span>':'')
 }
 $('hints').textContent=v.id===0?'W S 油门 · A D 转向 · 空格 升 · C 降 · V 视角 · R 复位':'W S 前后 · A D 转向 · 空格 制动 · V 视角 · B 离开';
 $('hints').title=v.data.help
}
const drivingIcons=[
 '<path d="M12 2c2 0 2 5 2 7l8 5v2l-8-2-1 5 3 2v1l-4-1-4 1v-1l3-2-1-5-8 2v-2l8-5c0-2 0-7 2-7z"/>',
 '<path d="m3 13 9-3 9 3-4 6-5-2-5 2-4-6zm3-1V7h12v5M9 7V4h6v3M2 21q5 2 10 0 5 2 10 0M12 10v7"/>',
 '<path d="M3 11 6 5h12l3 6M3 11h18v7H3zm3 3h2m8 0h2M5 18v2m14-2v2"/>',
 '<path d="M3 14V6h9l3 8m-7-8v8m-4 0h10a3 3 0 0 1 0 6H5a3 3 0 0 1-1-6zm13 2 4-5v9h-4"/>'
];
function buildGarage(){
 drivingIcons.forEach((p,i)=>paths['ride'+i]=p);
 $('garageIco').innerHTML=icon('ride0');
 $('gTabs').innerHTML=fleetData.map((v,i)=>'<button data-do="fleet'+i+'"><i>'+icon('ride'+i)+'</i><span>'+v.kind+'</span></button>').join('');
 $('gClose').innerHTML=icon('close')
}
function chooseVehicle(i){
 garageIndex=(i+4)%4;garageStart=now;
 const v=fleetData[garageIndex];$('gName').textContent=v.name;$('gTag').textContent=v.kind;$('gLoc').textContent=v.dock;
 $('gSpeed').textContent=Math.round(v.limit*3.6)+' 公里/时';
 $('gDesc').textContent=v.tip;$('gKeys').textContent=touch?'左侧摇杆控制动力和转向，右侧滑动环视。':v.help;
 $('gCourse').textContent=garageIndex===3?'自由施工':routes[garageIndex].name;
 try{const best=Number(localStorage.getItem('steel-route-'+garageIndex));if(best)$('gCourse').textContent+=' · '+best.toFixed(1)+' 秒'}catch{}
 Array.from($('gTabs').children).forEach((b,k)=>b.classList.toggle('selected',k===garageIndex));
 renderer.shadowMap.needsUpdate=true
}
function openGarage(i=0){
 if(job){note('完成挑战后可切换载具');return}
 garageFrom=state==='menu'?from:state;
 state='garage';clearKeys();document.exitPointerLock?.();showUI();$('garage').hidden=false;$('toast').style.opacity=0;activePanel='';
 if(driving)editMotor(driving,true);if(driving?.cowl)driving.cowl.visible=true;chooseVehicle(i);
}
function garageView(){
 const v=fleet[garageIndex],d=v.data,portrait=cam.aspect<1.1;
 let orbit=d.side*(.76+.21*Math.sin((now-garageStart)*.35));
 const at=v.body.position.clone().add(V(0,d.look,0)),rad=d.size*(portrait?1.29/Math.max(.42,cam.aspect):Math.max(1,1.66/cam.aspect)*[1.06,1.31,1.29,1.32][garageIndex]);
 const offset=frontDir(v.yaw+orbit).multiplyScalar(rad);
 cam.position.copy(at).add(offset);cam.position.y+=rad*(garageIndex===0?.215:.26);
 cam.fov=portrait?56:45;cam.updateProjectionMatrix();cam.lookAt(at);cam.updateMatrixWorld();
 if(!portrait)at.addScaledVector(V(1,0,0).applyQuaternion(cam.quaternion),-rad*cam.aspect*.133);
 else at.y-=rad*.086;
 cam.lookAt(at);cam.updateMatrixWorld()
}
function returnGarage(){
 $('garage').hidden=true;
 if(garageFrom==='home'){state='home';showUI();viewpoint();return}
 resumeGame();if(driving)rideCamera(driving,0);else{cam.fov=70;cam.updateProjectionMatrix();cameraPose()}
}
function goDrive(near=false){
 let i=garageIndex;$('garage').hidden=true;
 if(garageFrom==='home'){versus=null;enter([3,0,0,1][i])}
 else{leaveMode();resumeGame()}
 const v=fleet[i];setDock(v);if(i===2)for(const t of traffic)t.occupied=false;if(i===1)for(const b of boats)b.visible=true;
 if(!near)board(v);
 else{
  const side=rightDir(v.yaw).multiplyScalar([3.75,2.94,2.62,3.39][i]);
  play.p.copy(v.p).add(side);play.p.y=floorAt(play.p.x,play.p.z,v.p.y+1)+1.86;
  play.v.set(0,0,0);play.flight=false;play.yaw=Math.atan2(-side.x,side.z);play.pitch=-.16;play.cool=.25;cam.fov=70;cam.updateProjectionMatrix();cameraPose();
  note(touch?'点击「进入」登上载具':'按 B 进入'+v.data.kind,2.5);drivePrompt()
 }
}
function driveCommand(a){
 if(a==='garage'){openGarage(driving?.id??0);return true}
 if(a==='viewRide'){rideView();return true}
 if(a==='restartRide'){resetRide();return true}
 if(state!=='garage')return false;
 if(/^fleet[0-3]$/.test(a))chooseVehicle(+a[5]);
 if(a==='garageClose')returnGarage();if(a==='take')goDrive();if(a==='beside')goDrive(true);
 return true
}
function driveKey(k){
 if(state==='garage'){
  if(k==='Escape'||k==='KeyG')returnGarage();
  if(k==='ArrowLeft'||k==='ArrowRight')chooseVehicle(garageIndex+(k==='ArrowLeft'?-1:1));
  if(/^Digit[1-4]$/.test(k))chooseVehicle(+k[5]-1);
  if(k==='Enter')goDrive();return true
 }
 if(k==='KeyG'&&(state==='home'||state==='play')){openGarage(driving?.id??0);return true}
 if(state!=='play')return false;
 if(k==='KeyB'){switchRide();return true}
 if(k==='KeyE'&&!job&&(driving||nearby())){switchRide();return true}
 if(!driving)return false;
 if(k==='KeyV')rideView();if(k==='KeyR')resetRide();
 if(k==='KeyF')note('请先离开载具，再切换自由飞行');
 if(k==='KeyE'&&job)interact();
 if(['KeyP','KeyM','Escape'].includes(k))return false;
 held[k]=true;return true
}
function refreshFleet(dt){
 for(const v of fleet)if(v!==driving)poseCraft(v,dt);
 updateWake(dt)
}

