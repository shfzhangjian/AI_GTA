import {build} from 'esbuild'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'windsprint-'))
const obj=tmp+'/bridge.o', wasm=tmp+'/race.wasm'
const rust=os.homedir()+'/.rustup/toolchains/stable-aarch64-apple-darwin/lib'
const ld=rust+'/rustlib/aarch64-apple-darwin/bin/gcc-ld/wasm-ld'
execFileSync(process.env.CXX||'clang++',['--target=wasm32','-std=c++17','-fno-exceptions','-fno-rtti','-ffreestanding','-O3','-Wall','-Wextra','-c','bridge.cpp','-o',obj],{stdio:'inherit'})
execFileSync(process.env.WASM_LD||(fs.existsSync(ld)?ld:'wasm-ld'),['--no-entry','--export-memory','--export=__wasm_call_ctors','--strip-all','--allow-undefined',...['frame','act','control','count','layout','scenery','actors','sizeOfScene','skin','skeletons','parents','bones','faces','vertexCount','indexCount','restPose','duration','review','restGear','sockets'].map(k=>'--export='+k),obj,'-o',wasm],{env:{...process.env,DYLD_LIBRARY_PATH:rust},stdio:'inherit'})
const bin=fs.readFileSync(wasm)
const mod=new WebAssembly.Module(bin)
console.log('Shared native simulation in WASM:',bin.length,'bytes', WebAssembly.Module.imports(mod))
const {exports:e}=new WebAssembly.Instance(mod,{env:{sinf:Math.sin,cosf:Math.cos,atan2f:Math.atan2,sqrtf:Math.sqrt}})
e.__wasm_call_ctors()
e.act(0)
const v=new Float32Array(e.memory.buffer,e.frame(0,1.6),48)
e.scenery()
if(!e.sizeOfScene()||e.sizeOfScene()>=35000)throw Error("Bad world")
for(let i=0;i<240;i++)e.frame(1/60,1.6)
if(v[10]||v[11]||v[12]||v[15]!==-1)throw Error("Moving while idle")
for(let i=0;i<126;i++){e.control(0,1,1,1,0,0,0);e.frame(1/60,1.6)}
if(v[11]<8||!v[21])throw Error("Traversal failed")
console.log('Free park',e.sizeOfScene(),'pieces',e.count(),'colliders')
fs.rmSync(tmp,{recursive:true,force:true})
let html=fs.readFileSync('index.html','utf8')
let fonts=''
function add(name,file,weight='900',style='normal',range=''){
  fonts+='@font-face{font-family:'+name+';src:url(data:font/woff2;base64,'+fs.readFileSync('node_modules/'+file).toString('base64')+') format("woff2");font-weight:'+weight+';font-style:'+style+';'+(range?'unicode-range:'+range:'')+'}'
}
add('Race','@fontsource/barlow-condensed/files/barlow-condensed-latin-900-italic.woff2','900','italic')
add('Barlow','@fontsource/barlow/files/barlow-latin-700-normal.woff2','700')
const cjk='@fontsource-variable/noto-sans-sc'
const ranges=JSON.parse(fs.readFileSync('node_modules/'+cjk+'/unicode.json'))
const chars=[...new Set((html+fs.readFileSync('app.js','utf8')+fs.readFileSync('../Motion/clips.json','utf8')).match(/[\u4e00-\u9fff]/g))].map(c=>c.codePointAt(0))
for(const [key,value] of Object.entries(ranges)){
  if(!key.startsWith('['))continue
  if(value.split(',').some(r=>{
    let [l,h]=r.trim().slice(2).split('-').map(v=>parseInt(v,16))
    return chars.some(c=>c>=l&&c<=(h??l))
  }))add('Han',cjk+'/files/noto-sans-sc-'+key.slice(1,-1)+'-wght-normal.woff2','100 900','normal',value)
}
const result=await build({entryPoints:['app.js'],bundle:true,minify:true,write:false,target:'es2020',define:{WASM_DATA:JSON.stringify(bin.toString('base64'))},legalComments:'inline'})
const credit='The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. CMU 01_01, 01_06, 07_01, 127_08, 127_25, 127_29. BVH conversion by Bruce Hahne.'
const licenses=credit+'\nOptical parkour data by YaojieShen, via rxr1/parkour-mocap-glb. Trimmed, converted and retargeted for WindSprint.\n'+fs.readFileSync('../Motion/Optical/LICENSES.md','utf8')+'\n'+fs.readFileSync('../Motion/Apache-2.0.txt','utf8')+'\n'+['three','@fontsource/barlow','@fontsource/barlow-condensed',cjk].map(n=>fs.readFileSync('node_modules/'+n+'/LICENSE','utf8')).join('\n')
html=html.replace('/*FONTS*/',()=>fonts).replace('/*CSS*/',()=>fs.readFileSync('style.css','utf8')).replace('/*JS*/',()=>result.outputFiles[0].text.replaceAll('</script>','<\\/script>'))
fs.writeFileSync('../index.html',html+'\n<!--\n'+licenses.replaceAll('--','- -')+'\n-->')
console.log('Standalone preview',Math.round(html.length/1024),'KiB')
if(process.argv.includes('--rig'))await (await import('./export-rig.mjs')).exportRig(e)
