(() => {
'use strict';
const ctx=document.querySelector('#screen').getContext('2d',{alpha:false});
const {round:R,min,max,sin,cos,PI,random:rand,abs}=Math;
ctx.imageSmoothingEnabled=false;
const gold='#ffca62',cream='#fff4cf',blue='#6bf8ff',ink='#121328',red='#ff5661',tone=[gold,blue];
let particles=[],shake=0,white=0,redFlash=0,notice='',noticeLeft=0;
const fill=(color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(R(x),R(y),R(w),R(h))};
function label(text,x,y,color=cream,size=12,align='center'){
 ctx.font=size+'px Ember, sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';
 ctx.fillStyle='#0a0f20';ctx.fillText(text,R(x),R(y)+1);
 ctx.fillStyle=color;ctx.fillText(text,R(x),R(y));
}
function plate(x,y,w,h,edge='#86829d'){
 fill(edge,x+3,y,w-6,h);fill(edge,x,y+3,w,h-6);
 fill('#13142af2',x+1,y+3,w-2,h-6);fill('#13142af2',x+3,y+1,w-6,h-2);
}
function sparkle(x,y,r,c){fill(c,x-r,y,2*r+1,1);fill(c,x,y-r,1,2*r+1);fill(cream,x-1,y-1,3,3)}
function diamond(x,y,r,c){
 for(let j=-r;j<=r;j++){let w=R((r-abs(j))*.72);fill(c,x-w,y+j,w*2+1,1)}
}
function glow(x,y,r,c){
 const gr=ctx.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,c+'9b');gr.addColorStop(1,c+'00');fill(gr,x-r,y-r,r*2,r*2);
}
function shard(x,y,r=7,got=true){
 diamond(x,y,r+2,ink);diamond(x,y,r,got?'#e7792d':'#66607b');diamond(x,y,r-2,got?gold:'#29283c');
 if(got){diamond(x-1,y-1,r-4,cream);fill('#fff',x-1,y-2,1,3)}
}
function heart(x,y,r,on){
 const c=on?'#ff5357':'#55455f';
 fill('#0c1021',x-1,y,9*r+2,5*r);fill(c,x+r,y,2*r,r);fill(c,x+6*r,y,2*r,r);
 fill(c,x,y+r,4*r,3*r);fill(c,x+5*r,y+r,4*r,3*r);fill(c,x+4*r,y+2*r,r,2*r);
 for(let j=1;j<5;j++)fill(c,x+r*j,y+(3+j)*r,(9-2*j)*r,r);
 if(on)fill('#ffeaac',x+r,y+r,2*r,r);
}
function hud(g,autoFire){
 const dual=g.ps.length>1;
 for(const p of g.ps){
  const x=12,y=10+(p.id?32:0),c=tone[p.id];
  plate(x,y,148,30,p.hurt?red:'#85778c');
  fill('#343146',x+4,y+4,23,22);label((p.id+1)+'P',x+16,y+15,c);
  if(autoFire[p.id]){plate(164,y+6,33,18,c);label('连射',180,y+15,c,11)}
  if(p.down)label('靠近救援  '+Math.ceil(p.down)+'s',x+85,y+15,red);
  else {
   for(let i=0;i<p.maxHp;i++)heart(x+32+11*i,y+5,1,i<p.hp);
   fill('#4c4256',x+32,y+18,85,6);fill('#1d1b32',x+33,y+19,83,4);
   fill(p.charge>=99.99&&sin(g.t*10)>0?cream:c,x+33,y+19,p.charge*.83,4);
   for(let j=1;j<5;j++)fill(ink,x+33+j*16.5,y+19,1,4);
   label(p.charge>=99.99?'爆发':Math.floor(p.charge)+'%',x+132,y+21,p.charge>=99.99?gold:cream,10);
  }
 }
 const name=Sim.chapters[g.stage][0];
 if(g.boss){
  let b=g.boss;
  plate(204,10,232,33,'#bb766c');
  label('守关者  ·  '+Art.names[g.stage],320,21,'#ffdba4');
  fill('#4f2c48',211,31,218,6);fill(red,211,31,218*b.hp/b.maxHp,6);
  fill('#ff9d79',211,31,218*b.hp/b.maxHp,2);
  for(let j=1;j<=9;j++)fill('#311b33',211+21.8*j,31,1,6);
 }else{
  plate(254,10,132,26);
  label(String(g.stage+1).padStart(2,'0')+'  '+name,320,21,cream);
  fill('#433a54',261,30,118,2);fill(gold,261,30,min(118,118*g.ps[0].x/g.arena),2);
 }
 plate(518,10,77,24);for(let i=0;i<3;i++)shard(535+21*i,21,6,i<g.shards);
 if(g.stage===0&&g.ps[0].x>767&&g.ps[0].x<1022&&!g.cp.active){
  plate(210,300,220,23);label('在空中再跳一次，冲刺可以飞越缺口',320,311,gold);
 }
 if(noticeLeft>0){plate(250,60,140,26,'#ffc479');label(notice,320,73,gold)}
 else if(g.sign>0&&g.boss){label('警报  /  '+Art.names[g.stage],320,98,'#ffdc98',20)}
 else if(dual&&abs(g.ps[0].x-g.ps[1].x)>485&&!g.ps.some(p=>p.down)){
  plate(253,54,134,23);label('等待队友靠近',320,65,gold);
 }
 else if(g.opening&&!g.boss&&g.t<7.6){
  const intro=g.t<3.8,txt=Sim.chapters[g.stage][intro?1:2],w=txt.length*12+30;
  let y=dual?83:55;
  ctx.save();ctx.globalAlpha=min(1,(7.6-g.t)*3);
  plate(320-w/2,y,w,41,'#928599');label(intro?'◆  第 '+(g.stage+1)+' 章  ◆':'澜  /  无线电',320,y+11,gold,11);
  label(txt,320,y+27,cream,12);ctx.restore();
 }
}
function shoot(q,t){
 let foe=q.owner<0,c=foe?'#ff334f':tone[q.owner],x=R(q.x),y=R(q.y),r=q.r;
 if(q.beam){
  fill('#ff2939aa',x-q.w/2,0,q.w,292);fill('#ff9f57',x-q.w*.34,0,q.w*.68,290);fill('#fffbd1',x-q.w*.22,0,q.w*.44,290);return;
 }
 if(foe){
  glow(x,y,r*3,c);
  for(let j=0;j<3;j++){let k=r+1-j*2;fill([ink,c,'#fff4bf'][j],x-k,y-k+2,k*2+1,k*2-3);fill([ink,c,'#fff4bf'][j],x-k+2,y-k,k*2-3,k*2+1)}
 }else{
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(q.vy,q.vx));fill(c+'77',-18,-1,19,2);fill(c,-10,-2,12,4);fill('#fffde9',-6,-1,10,2);ctx.restore();
 }
}
function warn(b,g){
 if(!b.warn)return;
 let pts=b.mode==='rain'?[-196,-98,0,98,196]:b.mode==='beam'&&b.phase>=2?[0,b.dir*124]:[0];
 let vertical=['beam','rain','leap','dive'].includes(b.mode);
 if(vertical){
  for(let off of pts){
   const x=b.tx+off;
   fill('#ff2d4930',x-14,0,28,288);
   for(let i=0;i<285;i+=11){fill('#ff5f4f',x-14,i,1,6);fill('#ff5f4f',x+14,i,1,6)}
   label('!',x,266,'#fff2a6',18);
  }
 }else if(['rush','wave'].includes(b.mode)){
  const d=b.dir;
  for(let i=52;i<500;i+=23)for(let j=0;j<4;j++)fill('#ffb250cc',b.x+d*(i+j),269+j,2,2),fill('#ffb250cc',b.x+d*(i+j),275-j,2,2);
 }
}
// When both players track the same foe each gets one side of the reticle.
function targetMark(g,e){
 const tracks=p=>p&&!p.down&&!p.dash&&!p.slash&&p.targetId===(e.id??0);
 const first=tracks(g.ps[0]),second=tracks(g.ps[1]);
 if(!first&&!second)return;
 const w=R(e.w*.54)+4,h=R(e.h*.5)+3;
 for(const dx of [-1,1]){
  const color=tone[first&&(!second||dx<0)?0:1];
  for(const dy of [-1,1]){
   const x=R(e.x)+w*dx,y=R(e.y-e.h*.5)+h*dy;
   const left=x-(dx>0?5:0),top=y-(dy>0?5:0);
   fill(ink,left-1,y-1,8,3);fill(ink,x-1,top-1,3,8);
   fill(color,left,y,6,1);fill(color,x,top,1,6);fill(cream,x,y,1,1);
  }
 }
}
function actor(p,t,dual){
 let x=R(p.x),y=R(p.y),c=tone[p.id];
 if(p.ground)fill('#0d102898',x-14,y-1,28,3);
 if(p.dash)for(let i=0;i<5;i++)fill(i%2?cream:c,x-p.dir*(10+i*6)-19,y-6-4*i,38,2);
 Art.hero(ctx,p,t);
 // Two pixel brackets mark the line of fire, leaving the projectile visible.
 if(!p.down&&!p.dash&&!p.slash&&(p.manualAim||p.lockDir)){
  const dx=p.shotDir*cos(p.aim),dy=sin(p.aim);
  const cx=x+dx*43,cy=y-16+dy*43;
  for(const side of [-1,1]){
   for(let k=0;k<4;k++){
    const bx=cx-dx*k-dy*(4+k)*side,by=cy-dy*k+dx*(4+k)*side;
    fill(ink,bx-1,by-1,3,3);
   }
   for(let k=0;k<4;k++)fill(c,cx-dx*k-dy*(4+k)*side,cy-dy*k+dx*(4+k)*side,1,1);
  }
 }
 if(p.slash){
  ctx.save();ctx.translate(x,y-17);ctx.scale(p.dir,1);ctx.rotate((.09-p.slash)*7);
  ctx.scale(1,.79);
  for(let j=0;j<2;j++){
   ctx.beginPath();ctx.arc(0,0,48-j*3,-1.58,1.28);ctx.quadraticCurveTo(67-j*13,11,0,-45);ctx.fillStyle=j?'#fff8d3':c;ctx.fill();
  }
  ctx.restore();
 }
 if(p.burst){
  for(let j=0;j<3;j++){
   ctx.beginPath();ctx.arc(x,y-18,8+(.65-p.burst)*310+j*13,0,PI*2);
   ctx.lineWidth=j?2:6;ctx.strokeStyle=j?c:cream;ctx.stroke();
  }
 }
 if(dual||t<4||p.down)label(p.down?'救援':(p.id+1)+'P',x,y-44,c,11);
 if(p.down||p.dashCD){fill(ink,x-11,y-38,22,4);fill(c,x-10,y-37,20*(p.down?p.revive/.85:1-p.dashCD/.7),2)}
 if(p.charge>=99.99)sparkle(x+12,y-32,3+R(sin(t*11)),gold);
}
function draw(g,dt,shakeOn,autoFire=[]){
 const t=g.t,stage=g.stage,cam=R(g.cam);
 shake=max(0,shake-dt*26);white=max(0,white-dt*2);redFlash=max(0,redFlash-2*dt);noticeLeft-=dt;
 ctx.save();
 if(shake&&shakeOn)ctx.translate(R((rand()-.5)*shake*2),R((rand()-.5)*shake));
 World.back(ctx,stage,cam,t);World.terrain(ctx,stage,cam,t,g.pl,g.hz,g.cp);
 ctx.save();ctx.translate(-cam,0);
 for(const i of g.loot)if(!i.taken&&i.x>cam-24&&i.x<cam+660){
  const y=R(i.y+sin(3*t+i.x)*4);
  if(i.type==='heal'){glow(i.x,y,18,'#55ffb8');fill(ink,i.x-7,y-7,15,15);fill('#70efb2',i.x-6,y-6,13,13);fill('#fffbe0',i.x-4,y-1,9,3);fill('#fffbe0',i.x-1,y-4,3,9)}
  else{glow(i.x,y,20,gold);shard(i.x,y,9);sparkle(i.x+6,y-6,2+R(sin(t*4)),cream)}
 }
 for(const e of g.es)if(e.x>cam-45&&e.x<cam+690){
  Art.enemy(ctx,e,t);
  targetMark(g,e);
  if(e.hp<e.maxHp){fill(ink,e.x-11,e.y-e.h-9,22,4);fill(red,e.x-10,e.y-e.h-8,20*e.hp/e.maxHp,2)}
 }
 const b=g.boss;
 if(b){
  warn(b,g);
  if(b.hp||g.won>1.14){ctx.save();if(!b.hp)ctx.globalAlpha=max(0,(g.won-1.14)*1.5);Art.boss(ctx,b,t);ctx.restore()}
  if(b.hp)targetMark(g,b);
 }
 for(const p of g.ps)actor(p,t,g.ps.length>1);
 for(const q of g.bullets)shoot(q,t);
 for(const s of particles){
  s.life-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=s.acc*dt;
  if(s.text)label(s.text,s.x,s.y,s.c,s.size);
  else fill(s.c,s.x,s.y,max(1,s.size*min(1,s.life*6)),max(1,s.size*.68));
 }
 particles=particles.filter(s=>s.life>0);
 ctx.restore();World.front(ctx,stage,cam,t);ctx.restore();
 if(white>0&&shakeOn){ctx.globalAlpha=white;fill('#fff3cd',0,0,640,360);ctx.globalAlpha=1}
 if(redFlash>0){ctx.globalAlpha=redFlash;fill('#ff2446',0,0,640,360);ctx.globalAlpha=1}
 hud(g,autoFire);
}
function effects(list){
 for(const {type,x,y,n} of list){
  Sound.play(type,n);
  let c=gold,count=6,m=96;
  switch(type){
   case 'checkpoint':notice='已记录  ·  生命回满';noticeLeft=2;c=blue;count=35;break;
   case 'memory':notice='记忆回声  ·  全回复';noticeLeft=2.2;c=blue;count=32;break;
   case 'shard':notice='记忆碎片  +1';noticeLeft=1.3;count=18;break;
   case 'jump':c=n===1?'#cec4a3':blue;count=n===1?7:14;break;
   case 'heal':c='#6bffc1';count=14;break;
   case 'fire':c=tone[n];count=4;break;
   case 'burst':shake=6;white=.42;count=94;m=300;c=tone[n];break;
   case 'victory':shake=8;white=.53;count=158;m=250;break;
   case 'hit':redFlash=.22;shake=4.5;count=21;c=red;break;
   case 'slice':case 'parry':shake=2;count=14;c=cream;break;
   case 'spark':count=6;break;
   case 'slam':shake=4;count=24;break;
   case 'explode':shake=2.5;count=22;m=156;c='#ff7846';break;
   case 'dash':c=blue;count=12;break;
   default:continue;
  }
  if(type==='slice'||type==='spark'&&n>1)particles.push({x,y:y-12,vx:0,vy:-44,life:.45,c:cream,acc:0,size:14,text:'−'+n});
  for(let i=0;i<count;i++){
   let a=rand()*2*PI,r=rand()*m;
   particles.push({x,y,vx:r*cos(a),vy:r*sin(a)-27,life:.11+rand()*(count>40?1:.35),size:1+rand()*(count>15?5:2),acc:type==='heal'?-38:183,c:i%3===2?cream:c});
  }
 }
}
function clear(){particles=[];shake=noticeLeft=white=redFlash=0}
window.View={draw,effects,clear};
})();
