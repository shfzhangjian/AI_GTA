import {floorAt} from '../src/terrain.mjs'
import {spawn,step,dt,center,suits,startRoll} from '../src/flight.mjs'
import {readFileSync} from 'node:fs'
const reelRun=JSON.parse(readFileSync('video/flight.json','utf8')).runs
const eastRun=JSON.parse(readFileSync('video/shanghai.json','utf8')).runs
const main=[[5570,5688,0,.316]]
for(const [gear,runs,label] of [[0,[],'Paris'],[1,[],'Paris'],[2,[],'Paris'],[0,main,'China'],[1,main,'China'],[2,main,'China'],[0,reelRun,'Beijing (video)'],[1,eastRun,'Shanghai (video)']]){
 const p=spawn(gear),out=Array.from({length:7},()=>[1e3,0,0]);let close=0,under=0
 while(p.time<225&&p.s<5990){
 const ctrl={assist:true}
 for(let [a,b,d,e,k] of runs)if(p.s>a&&p.s<b){ctrl.turn=d;ctrl.pitch=e;if(k)startRoll(p,k)}
 step(p,ctrl)
 const e=p.y-floorAt(p.x,p.s,p.y)
 if(e<12)close+=dt
 if(e<8)under+=dt
 const j=Math.floor(p.s/1000)
 if(j<out.length&&e<out[j][0])out[j]=[e,p.s,p.x-center(p.s)]
 }
 const [minHeight,where]=out.reduce((a,b)=>a[0]<b[0]?a:b)
 console.log(suits[gear].tag,label,'| time below 12m:',close.toFixed(2)+'s','| below 8m:',under.toFixed(2)+'s','| lowest:',minHeight.toFixed(2)+'m','at',where.toFixed(1)+'m')
}
