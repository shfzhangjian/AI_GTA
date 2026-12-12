import {chromium} from 'playwright'
import {build} from 'esbuild'
import {mkdir} from 'node:fs/promises'
await mkdir('cache',{recursive:true})
const code=(await build({entryPoints:['test.js'],write:false,bundle:true,format:'iife',loader:{'.bin':'binary'}})).outputFiles[0].text
const b=await chromium.launch({channel:'chrome',args:['--enable-gpu']})
try{
 const p=await b.newPage({viewport:{width:1600,height:900}})
 const errors=[]
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 await p.setContent('<html></html>')
 await p.addScriptTag({content:code})
 await p.waitForFunction(()=>window.pose,null,{timeout:5000})
 for(let mode of ['preview','raised','crowd','head']){
    console.log(mode,await p.evaluate(m=>window.pose(m),mode))
    await p.screenshot({path:'cache/'+mode+'.png'})
 }
 if(errors.length)throw Error(errors.join('\n'))
}finally{await b.close()}
