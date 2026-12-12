import {Physics} from '../src/physics.js'
import {readFileSync} from 'node:fs'
const tabs=JSON.parse(readFileSync('src/layout.json'))
export function demo(i,charge,wait=12,n=228){
 let tally=0,flip=0,cnt=0,ms=-10,peak=0,chain=0,saves=0,f=0
 let seen=[],ls=[],burst=null
 const sim=new Physics(tabs[i],(type,data)=>{
  if(type==='save')saves++
  if(type==='gem'||type==='bumper'){
   cnt++
   if(f-ms>69)chain=0
   chain++;ms=f;peak=Math.max(chain,peak)
   if(sim.collected.every(Boolean)&&burst===null)burst=f
   seen.push([f,type==='gem'?'g':'b'])
  }
 })
 let l=0,r=0
 for(f=0;f<n;f++){
  const b=sim.ball
  if(f===charge+wait)sim.launch(Math.min(1,Array(charge).fill(1/30/.98).reduce((a,b)=>a+b,0)))
  if(b.y>=873&&b.x<468&&b.x>191&&b.vy>0&&l<=0&&r<=0){
   if(b.x<328)l=5;else r=5
   flip++
  }
  ls.push((l>0?'L':'')+(r>0?'R':''))
  sim.step(1/30,l>0,r>0)
  l--;r--
 }
 return {tally:cnt+Math.min(flip,2)*2+peak*.65+sim.collected.filter(Boolean).length+(burst&&burst<n-20?23:0),peak,flip,cnt,seen,ls,burst,saves}
}
if(process.argv[1]?.endsWith('runs.mjs')){
for(let i=0;i<3;i++){
 let best=0,pick=null
 for(let wait=8;wait<=18;wait++){
 for(let charge=12;charge<=32;charge++){
  const run=demo(i,charge,wait)
  if(run.tally>best&&run.flip>0){pick={...run,wait,charge};best=run.tally}
 }}
 if(pick)delete pick.ls
 console.log(i,pick)
}
}
