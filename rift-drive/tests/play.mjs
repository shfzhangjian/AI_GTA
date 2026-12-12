import {launch} from './preview.mjs';
import assert from 'node:assert/strict';
const {browser,page,errors,snap}=await launch('?test');
const press=key=>page.keyboard.press(key);
const go=async (t,file)=>{
  const state=await page.evaluate(t=>{
    sim.advance(t);
    const {p,form,t:k,time,gate,progress,hp,end,paused,boss,cityHits,kills,lock,combat,yaw,speed}=sim.g;
    return {form,t:+k.toFixed(2),sec:+time.toFixed(2),p:p.toArray().map(Math.round),yaw:+yaw.toFixed(2),speed:Math.round(speed),gate,progress,hp:Math.ceil(hp),b:boss.hp,combat,cityHits,kills,lock:lock?.boss?'boss':lock?.index,end,paused};
  },t);
  if(file){console.log(file,state);await snap(file)}
  return state;
};
try{
  await go(.8,'01_street');
  await page.keyboard.down('w');
  await go(2.85,'02_drive');
  await page.keyboard.up('w');
  await press('2');await go(.89,'03_transform');
  const m=await go(.84,'04_mech');assert.equal(m.form,1);
  await page.keyboard.down('Space');await go(.47,'05_combat');
  await press('e');await go(.32,'06_blast');
  await go(1.51,'07_charge');await page.keyboard.down('d');await go(1.51,'08_dodge');await page.keyboard.up('d');
  for(let i=0;i<26;i++){
    if(i%6===4)await press('e');
    const r=await go(1,i===5?'09_fight':(i===11?'10_fight':null));
    if(r.progress===2||r.end)break;
  }
  await page.keyboard.up('Space');
  const kill=await go(.48,'11_finish');
  assert.equal(kill.progress,2);
  await press('3');await go(1.2,'12_launch');await go(.96,'13_jet');
  for(let i=0;i<20;i++){
    const r=await go(.81,['14_gates',null,null,null,'15_gates',null,null,null,'16_gates'][i]);
    if(r.end||!r.routeAssist&&i===19)break;
  }
  const result=await go(2,'17_end');assert.equal(result.end,'win');
  await page.click('#resume');await press('1');await go(1.95,'18_return');
  // Isolate the nine collection triggers without relying on steering between districts.
  for(let i=0;i<9;i++){
    if(i===3||i===6){await press(i===3?'2':'3');await go(1.83)}
    await page.evaluate(index=>{
      const {g}=sim,n=g.nodes[index];
      g.p.copy(n.pos);
      if(n.mode!==2)g.p.y=0;
      g.pulse=0;
    },i);
    if(i>=3&&i<6)await press('e');
    await go(.02);
    assert.equal(await page.evaluate(()=>sim.g.cores),i+1);
  }
  await page.keyboard.down('Shift');await go(3);
  assert.equal(await page.evaluate(()=>sim.g.energy),100);
  await page.keyboard.up('Shift');
  await press('Escape');await go(.12,'19_pause');await page.click('#restart');const reset=await go(.02);
  assert.equal(reset.hp,100);assert.equal(reset.progress,0);assert.equal(reset.cityHits,0);
  await press('2');
  for(let i=0;i<14;i++){const r=await go(3);if(r.paused)break}
  const lost=await go(3,'20_lost');assert.equal(lost.end,'lose');
  await page.click('#resume');assert.equal((await go(.1)).progress,0);
  assert.deepEqual(errors,[]);
  console.log('PASS');
}finally{await browser.close()}
