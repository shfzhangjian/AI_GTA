import {maps,selectMap,pets,cropOffsets,starters,layout,land,paths} from '../src/layout.mjs'
import fs from 'node:fs'
for (const [id,m] of Object.entries(maps)){
selectMap(id)
const {plots,furniture:props,spawn:[fx,fz]}=m
const prefix=id==='meadow'?'':id+'-'
let all=layout()
for(let part of ['Body','Head','ArmL','ArmR','LegL','LegR'])all.push(['farmer'+part,fx,.037,fz,.061,1.05,'小农场主'])
for(let [kind,x,z,a] of props)all.push([kind,x,0,z,a,1,'庭院布置'])
for(let [kind,x,z,a,s] of pets)all.push([kind,x,kind==='duck'?-.3:0,z,a,s,'动物伙伴'])
plots.forEach(([x,z],i)=>{
 all.push(['soil',x,0,z,0,1,'甜心菜园'])
 if(starters[i])for(let [u,v] of cropOffsets)all.push([starters[i],x+u,.26,z+v,0,.946,'甜心菜园'])
})
for(const [,x,,z,a] of all.filter(([k])=>k==='mill'))all.push(['sails',x+1.48*Math.sin(a),2.972,z+1.48*Math.cos(a),a,1,'小屋与风车'])
let g=land(),height=.014
for(const p of paths)for(let i=1;i<p.length;i++){
 let [x,z]=p[i-1],[u,v]=p[i],a=Math.atan2(v-z,u-x),l=Math.sin(a)*.65,m=Math.cos(a)*.65
 let circle=Array.from({length:24},(_,i)=>[u+.65*Math.cos(i*Math.PI/12),height,v-.65*Math.sin(i*Math.PI/12)])
 g.push(['小径',circle,[circle.map((_,i)=>i)],'F4CB87'])
 height+=.00055
 g.push(['道路' ,[[x+l,height,z-m],[x-l,height,z+m],[u-l,height,v+m],[u+l,height,v-m]],[[0,1,2,3]],'F4CB87'])
 height+=.00055
}
fs.writeFileSync('art/'+prefix+'layout.json',JSON.stringify(all))
fs.writeFileSync('art/'+prefix+'land.json',JSON.stringify(g))
}
