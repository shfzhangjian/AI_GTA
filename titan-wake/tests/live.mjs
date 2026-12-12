import {openBrowser,openGame} from './browser.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const b=await openBrowser();
try{
  const p=await openGame(b,1920,1080,'');
  const errors=[];
  p.on('pageerror',e=>errors.push(String(e)));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await p.keyboard.press('v');
  const result=await p.evaluate(()=>new Promise(resolve=>{
    let last='',start=performance.now(),transitions=[],frames=0;
    function sample(ts){
      const s=titan.status();
      frames++;
      if(last!==s.phase){
        transitions.push({phase:s.phase,wallTime:(ts-start)/1000,gameTime:s.time});
        last=s.phase;
      }
      if(s.end||ts-start>40000)resolve({frames,transitions,phase:s.phase,gates:s.got,shots:s.shots,hits:s.hits,armor:s.hp});
      else requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
  }));
  result.errors=errors;
  console.log(result);writeFileSync('qa/live.json',JSON.stringify(result,null,2));
  assert.equal(result.phase,'done');assert.deepEqual(errors,[]);
}finally{await b.close()}
