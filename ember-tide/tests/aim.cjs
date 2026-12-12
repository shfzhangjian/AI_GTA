'use strict';
const assert = require('node:assert/strict');
global.window = {};
require('../sim.js');
const {create,keys: K,tick}=window.Sim;
const step=(g,mask,angle)=>tick(g,[mask],1/60,[],[angle]);
const close=(actual,expected)=>assert(Math.abs(actual-expected)<.001,actual+' ≠ '+expected);

for(const move of [K.left,K.right,0]){
  for(let n=-8;n<=8;n++){
    const g=create(0),p=g.ps[0],x=p.x,a=n*Math.PI/8;
    step(g,move,a);
    assert.equal(Math.sign(p.x-x),move===K.left?-1:move===K.right?1:0);
    assert(p.manualAim);
    const shot=g.bullets[0];
    close(shot.vx,520*Math.cos(a)); close(shot.vy,520*Math.sin(a));
    close(p.shotDir*Math.cos(p.aim),Math.cos(a));close(Math.sin(p.aim),Math.sin(a));
    step(g,move,null);
    assert(!p.manualAim);
    for(let i=0;i<12;i++)step(g,move,null);
    assert.equal(g.events.filter(e=>e.type==='fire').length,1);
  }
}
{
  const g=create(0),p=g.ps[0];
  step(g,K.right|K.shoot,'lock');
  for(let i=0;i<11;i++)step(g,K.left|K.shoot,'lock');
  assert(p.vx<0&&p.shotDir===1&&g.bullets.every(b=>b.vx>0));
  step(g,K.left,null);
  for(let i=0;i<10;i++)step(g,K.left|K.shoot,'lock');
  assert.equal(p.shotDir,-1);
  assert(g.bullets.some(b=>b.vx<0));
}
{
  const g=create(0),p=g.ps[0];
  step(g,K.left|K.dash|K.jump,0);
  assert(p.vx<0&&p.vy<0&&p.shotDir===1&&p.dir===-1);
  for(let i=0;i<15;i++)step(g,K.left|K.jump,0);
  assert(g.bullets.some(b=>b.vx>0)&&p.vx<0);
}
{
  const g=create(0,2);
  tick(g,[K.right,K.left],1/60,[],[Math.PI,0]);
  assert(g.ps[0].vx>0&&g.ps[1].vx<0);
  assert(g.bullets.find(b=>b.owner===0).vx<0&&g.bullets.find(b=>b.owner===1).vx>0);
  for(let i=0;i<10;i++)tick(g,[0,0],1/60,[],[-Math.PI/2,Math.PI/2]);
  assert(g.bullets.some(b=>b.owner===0&&b.vy<0)&&g.bullets.some(b=>b.owner===1&&b.vy>0));
}
{
  const g=create(0);
  g.freeze=.037;step(g,0,-Math.PI/4);
  for(let i=0;i<5;i++)step(g,0,null);
  assert.equal(g.bullets.length,1);
  assert(g.bullets[0].vy<0&&g.bullets[0].vx>0);
}
console.log('✓ Independent aim, backward fire, J lock and release, jump-dash, co-op and buffered taps');

// Auto aim must not steer the player or depend on the direction of travel.
{
  const g=create(0),p=g.ps[0];
  const target=(id,x,y)=>({...g.es[0],id,x,y,hp:80,kind:'sentry',cd:200});
  p.x=220;
  const left=target(1,120,282),right=target(2,360,282);
  g.es=[left,right,target(3,-10,282),target(4,241,282)];
  g.es[3].hp=0;
  step(g,K.right|K.shoot,'auto');
  assert(p.dir===1&&p.targetId===1&&g.bullets[0].vx<0);
  right.x=310;
  step(g,K.right|K.shoot,'auto');
  assert.equal(p.targetId,1,'stable between similarly close targets');
  right.x=270;
  step(g,K.right|K.shoot,'auto');
  assert.equal(p.targetId,2,'switch to a closer threat');
  right.hp=0;
  step(g,K.right|K.shoot|K.jump,'auto');
  assert(p.targetId===1&&p.shotDir===-1&&p.vy<0&&p.vx>0);
  step(g,K.right|K.shoot,0);
  assert(p.manualAim&&p.shotDir===1&&p.targetId===null);
  step(g,K.right|K.shoot,'auto');
  assert(!p.manualAim&&p.shotDir===-1&&p.targetId===1);
  step(g,K.right,null);
  assert.equal(p.targetId,null);
}
{
  const g=create(0,2);
  g.ps[0].x=200;g.ps[1].x=360;
  g.es=g.es.slice(0,2);
  g.es[0].x=124;g.es[1].x=449;
  tick(g,[K.right|K.shoot,K.left|K.shoot]);
  assert.deepEqual(g.ps.map(p=>p.targetId),[1,2]);
  assert.deepEqual(g.ps.map(p=>p.shotDir),[-1,1]);
}
{
  const g=create(1),p=g.ps[0];
  g.es=g.es.filter(e=>e.kind==='flyer').slice(0,1);
  for(let i=0;i<110;i++)step(g,K.shoot,'auto');
  assert.equal(g.kills,1,'hit the moving flyer');
  assert.equal(p.targetId,null);
  p.x=g.arena+100;step(g,0,null);
  assert(g.boss);
  step(g,K.shoot|K.left,'auto');
  assert.equal(p.targetId,null,'ignore the offscreen boss until the camera catches up');
  for(let i=0;i<15;i++)step(g,K.shoot|K.left,'auto');
  assert(p.dir===-1&&p.shotDir===1&&p.targetId===0);
}
console.log('✓ Auto aim, target switching, manual priority, independent co-op, flyers and bosses');
