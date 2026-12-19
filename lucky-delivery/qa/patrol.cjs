const assert=require('node:assert')
const src=require('esbuild').buildSync({entryPoints:['src/patrol.js'],bundle:true,write:false,platform:'node',format:'cjs',external:['three']}).outputFiles[0].text
const m={};new Function('module','require',src)(m,require)
const {advance,dispatch}=m.exports
const wall=(x,z,r=0)=>Math.abs(x)>99-r||Math.abs(z)>99-r||(Math.abs(x-Math.round(x/46)*46)>7.7-r&&Math.abs(z-Math.round(z/46)*46)>7.7-r)
let seed=318
const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function point(){while(true){let x=rng()*196-98,z=rng()*196-98;if(!wall(x,z,.65))return{x,z}}}
let failed=0,inside=0
for(let j=0;j<1200;j++){
 const c=dispatch(point(),'walker'),p=point()
 let bad=false
 for(let i=0;i<1500&&!c.writing;i++){advance(c,p,.02,wall);if(wall(c.x,c.z,.3))bad=true}
 if(!c.writing&&++failed<3)console.log(c,p)
 if(bad)inside++
}
console.log({failed,inside})
assert.equal(failed,0);assert.equal(inside,0)
