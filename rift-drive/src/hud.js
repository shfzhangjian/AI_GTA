import {vec} from './world.js';
export const $=s=>document.querySelector(s);
const limit=(x,a,b)=>Math.max(a,Math.min(b,x));
const TAU=2*Math.PI;
const touch=matchMedia('(pointer:coarse)').matches;
const controls=[
  ['W S|油门 / 制动','A D|转向','Shift|推进','F|变形'],
  ['W A S D|移动','空格|连射','E|脉冲','F|变形'],
  ['W S|升降','A D|转向','空格|连射','Shift|推进']
];
function label(e,text){if(e.textContent!==text)e.textContent=text}
function fill(e,v){const p=Math.round(v)+'%';if(e.style.width!==p)e.style.width=p}
export function createHud(city) {
  const map=$('#map canvas').getContext('2d'),compass=$('#compass').getContext('2d'),rpm=$('#rpm').getContext('2d');
  const modes=[...document.querySelectorAll('[data-mode]')];
  const bar=$('#boss'),marker=$('#marker'),target=$('#target'),banner=$('#banner');
  let mode=-1,noteTime=0,lastRadar=-1,lastSpeed=-1;
  function notify(str,duration=1.9){
    noteTime=duration;banner.hidden=!str;label(banner,str);
  }
  function radar(g) {
    const {p,yaw,enemies,waypoint}=g,c=map,s=g.form===2?.371:.68;
    c.setTransform(1,0,0,1,205,205);c.clearRect(-205,-205,410,410);
    function circle(r,color,width=0){
      c.beginPath();c.arc(0,0,r,0,TAU);
      if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}else{c.fillStyle=color;c.fill()}
    }
    circle(194,'#051527ac');circle(193,'#d9ecffaa',2);
    c.save();circle(178,'#102039cc');c.clip();
    c.save();c.rotate(-yaw);c.scale(s,s);c.translate(-p.x,-p.z);
    c.fillStyle='#263e58';c.fillRect(-690,-690,1380,1380);
    for(let i=-560;i<=560;i+=140){
      const w=i?32:60;
      c.fillStyle='#6291af';c.fillRect(i-w/2,-690,w,1380);c.fillRect(-690,i-w/2,1380,w);
      c.fillStyle='#a0c1cd';c.fillRect(i-1,-690,2,1380);c.fillRect(-690,i-1,1380,2);
    }
    for(let b of city.buildings){
      if(!b.alive||Math.abs(b.x-p.x)>600||Math.abs(b.z-p.z)>600)continue;
      c.fillStyle=b.h>75?'#101c2e':'#182c45';
      c.strokeStyle='#5c7b97';c.lineWidth=1.7/s;
      c.fillRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d);c.strokeRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d);
    }
    c.restore();
    circle(91,'#c1e1fc38',2);
    c.beginPath();c.moveTo(0,0);c.lineTo(-128,-151);c.lineTo(128,-151);c.closePath();
    const grad=c.createLinearGradient(0,-175,0,0);
    grad.addColorStop(0,'#80ffff00');grad.addColorStop(1,'#91ffff67');c.fillStyle=grad;c.fill();
    function blip(q,col,r,diamond=false){
      let dx=q.x-p.x,dz=q.z-p.z,f=Math.min(s,157/(Math.hypot(dx,dz)||1));
      c.save();c.rotate(-yaw);c.translate(dx*f,dz*f);c.rotate(yaw+Math.PI/4);
      c.shadowColor='#000';c.shadowBlur=6;
      if(diamond){c.fillStyle=col;c.fillRect(-r,-r,r*2,r*2);c.fillStyle='#112236';c.fillRect(-r*.55,-r*.55,r*1.1,r*1.1)}
      else {circle(r,col);circle(r,'#ffccad',2)}
      c.restore();
    }
    for(const e of enemies)if(e.hp>0&&e.root.visible)blip(e.p,'#ff4f42',e.boss?12:7,e.boss);
    if(g.progress===3)for(const c of g.nodes){
      if(!c.done)blip(c.pos,['#ffc93a','#53eaff','#ff80f5'][c.mode],c===g.closest?13:8,true)
    }
    else if(waypoint)blip(waypoint,'#ffe13a',12,true);
    c.restore();
    c.save();c.rotate(-yaw);
    for(let i=0;i<60;i++){
      c.fillStyle=i%5?'#c0deed6b':'#fff';c.fillRect(-1.5,-190,3,i%5?5:11);c.rotate(TAU/60)
    }
    c.translate(0,-179);c.rotate(yaw);circle(19,'#102131');
    c.font='900 24px Arial';c.textAlign='center';c.fillStyle='#fff';c.fillText('N',0,8);c.restore();
    c.beginPath();c.moveTo(0,-30);c.lineTo(20,21);c.lineTo(0,12);c.lineTo(-20,21);c.closePath();
    c.lineWidth=6;c.strokeStyle='#071222';c.stroke();c.fillStyle='#ffe24f';c.fill();
    const sector=p.y>112?'天穹航道':Math.max(Math.abs(p.x),Math.abs(p.z))>620?'临海防线':Math.abs(p.x)<35?'中央大道':p.z<-210?'北港工业区':p.x>0?'东岸商圈':'西湾新区';
    label($('#district'),sector);
  }
  function bearing(g,camera){
    const c=compass,d=camera.getWorldDirection(vec());
    let deg=Math.atan2(d.x,-d.z)*180/Math.PI;
    c.clearRect(0,0,920,105);c.save();c.translate(460,0);c.textAlign='center';
    for(let i=Math.floor(deg/5)*5-50;i<=deg+50;i+=5){
      let v=(i+360)%360, x=(i-deg)*8.9;
      c.globalAlpha=limit(1.8-Math.abs(x)/235,0,1);
      c.fillStyle='#ffffff';
      c.fillRect(x-1.3,42,2.6,v%15===0?18:8);
      if(v%15===0){
        c.font=v%45===0?'bold 32px Arial':'bold 21px Arial';
        c.fillText(v%45===0?['N','NE','E','SE','S','SW','W','NW'][v/45]:v,x,32);
      }
    }
    c.globalAlpha=1;c.fillStyle='#ffdc3d';c.beginPath();c.moveTo(0,60);c.lineTo(-11,80);c.lineTo(11,80);c.fill();
    c.restore();
  }
  function tach(v){
    const c=rpm;c.clearRect(0,0,414,35);
    for(let i=0;i<28;i++){
      c.fillStyle=i/28<v||i<1?(i>=23?'#ff6051':'#ffe339'):i>=23?'#f7887480':'#f2f7ff73';
      let x=i*14.35+1,h=10+20*i/28;
      c.beginPath();c.moveTo(x,33);c.lineTo(x+10,33);c.lineTo(x+10+h*.39,33-h);c.lineTo(x+h*.39,33-h);c.fill();
    }
  }
  function point(el,wp,camera,clamp){
    const local=wp.clone().applyMatrix4(camera.matrixWorldInverse),ndc=wp.clone().project(camera);
    const edge=local.z>=0||Math.abs(ndc.x)>.9||ndc.y>.69||ndc.y<-.6;
    if(edge&&!clamp){el.hidden=true;return}
    el.hidden=false;
    const x=local.z>=0?local.x>=0?.94:-.94:limit(ndc.x,-.92,.92);
    const y=local.z>=0?0:limit(ndc.y,-.58,.61);
    el.style.left=(50+x*50)+'%';el.style.top=(50-y*50)+'%';
    return edge;
  }
  function update(g,camera,dt) {
    const {p,form,progress,boss,combat,gate,waypoint,lock}=g;
    if(mode!==form) {
      mode=form;modes.forEach((b,i)=>{b.classList.toggle('active',i===form);b.setAttribute('aria-pressed',i===form)});
      $('#hints').innerHTML=controls[form].map(str=>{
        const [key,desc]=str.split('|');return '<span>'+key.split(' ').map(k=>'<kbd>'+k+'</kbd>').join('')+desc+'</span>'
      }).join('');
    }
    if(!banner.hidden&&(noteTime-=dt)<=0)banner.hidden=true;
    if(Math.abs(g.time-lastRadar)>.04||lastRadar<0){radar(g);bearing(g,camera);lastRadar=g.time}
    const spd=Math.round(Math.abs(g.speed)*3.6);
    if(spd!==lastSpeed){
      const str=String(spd);label($('#speed span:first-child'),'0'.repeat(Math.max(0,3-str.length)));label($('#speed span:last-child'),str);
      lastSpeed=spd;tach(spd/[396,151,576][form]);
    }
    label($('#alt'),form===2?'ALT  '+Math.round(p.y)+' M':form===1?(g.pulse>0?'脉冲   '+g.pulse.toFixed(1)+' S':touch?'脉冲就绪':'脉冲就绪   [ E ]'):'');
    for(const [id,v] of [['armor',g.hp],['power',g.energy]]){
      label($('#'+id+' b'),String(Math.ceil(v)));fill($('#'+id+' i'),v);
    }
    label($('#stage'),progress===3&&!g.end?g.cores+' / 9':progress===3?'FREE':('0'+(progress+1)+' / 03'));
    label($('#mission'),['突入封锁区','击破巨像','穿越天际线','自由探索'][progress]);
    let goal=[g.near?'按 2 展开机甲，迎战巨像':'沿中央大道接近巨像',
      form===0?'按 2 变形为机甲':(g.near?'按住空格连射，E 释放脉冲':'接近巨像，按住空格连射'),
      form!==2?'按 3 变为战机，升空穿环':'飞越金色航环  '+gate+' / 3  ·  R 回正',
      g.contract||'探索海港城，Esc 可重启任务'][progress];
    if(touch)goal=goal.replace('按 2','点击机甲').replace('按 3','点击战机').replace('按住空格连射，E 释放脉冲','按住开火，靠近后释放脉冲').replace('按住空格连射','按住开火').replace('按 E','用脉冲').replace('  ·  R 回正','').replace(/按 [123] 切换形态/,'切换形态');
    label($('#goal'),goal);
    bar.hidden=!(combat&&boss.hp>0);
    if(!bar.hidden){fill($('#bossTrack i'),boss.hp/boss.max*100);label($('#phase'),boss.hp>boss.max*.48?'装甲形态':'暴走形态')}
    target.hidden=true;
    if(lock&&form!==0&&g.t>=1&&lock.hp>0)point(target,lock.aim,camera,false);
    marker.hidden=true;
    if(waypoint){
      point(marker,waypoint,camera,true);
      marker.style.color=progress===3?['#ffc93a','#53eaff','#ff80f5'][g.nextMode]:'var(--gold)';
      const d=progress<2?Math.round(Math.hypot(boss.p.x-p.x,boss.p.z-p.z)):Math.round(waypoint.distanceTo(p));
      label($('#marker span'),d+' M');
      if(!bar.hidden&&g.near||progress===0&&Math.hypot(boss.p.x-p.x,boss.p.z-p.z)<115)marker.hidden=true;
    }
    $('#hurt').style.opacity=g.hurt*(g.calm?.16:.54);
  }
  return {notify,update};
}
