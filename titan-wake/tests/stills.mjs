import {openBrowser,openGame} from './browser.mjs';
const b=await openBrowser();
try{
 const p=await openGame(b,1366,768);
 const jpg=name=>p.screenshot({path:'qa/'+name+'.jpg',quality:93});
 await jpg('home');
 await p.evaluate(()=>titan.begin(true));
 let last=0;
 for(const t of [0.6,1.8,3,4.6,5.7,7,8,9.33,10.66,11.8,12.5,13.3,14,15.4,16.4,17,17.6,18,18.6,19,19.5,20,20.4,20.8,21,21.5,22,22.5,23,23.5,24,24.5,25,25.5]){
  const at=Math.round(t*120);
  const v=await p.evaluate(n=>titan.frame(n),at-last);
  console.log(t,v.phase,v.elapsed.toFixed(2),Math.round(v.x),Math.round(v.altitude),Math.round(v.z),v.got,v.boss.toFixed(1),v.hp,v.calls);last=at;
  await jpg('frame'+t);
  if(v.end)break;
 }
}finally{await b.close()}
