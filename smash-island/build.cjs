const fs=require("fs"), read=f=>fs.readFileSync(f,'utf8')
let js=require("esbuild").buildSync({entryPoints:['app.js'],bundle:true,write:false,minify:true,legalComments:'none'}).outputFiles[0].text
fs.writeFileSync('index.html',read('shell.html').replace('/*STYLE*/',()=>read('style.css')).replace('islands.png',()=> 'data:image/png;base64,'+fs.readFileSync('islands.png').toString('base64')).replace('hero.png',()=> 'data:image/png;base64,'+fs.readFileSync('hero.png').toString('base64')).replace('/*GAME*/',()=>js.replaceAll('</script','<\\/script')+'\n/*'+read('node_modules/three/LICENSE')+'*/'))

const bundle=entry=>require('esbuild').buildSync({entryPoints:[entry],bundle:true,minify:true,write:false,legalComments:'inline'}).outputFiles[0].text
const wasm='node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal'
const base64=f=>fs.readFileSync(f).toString('base64')
if(fs.statSync('pose.task').size<5700000)throw Error('Incomplete pose.task')
const pack={worker:bundle('pose-worker.js'),loader:read(wasm+'.js'),wasm:base64(wasm+'.wasm'),model:base64('pose.task')}
fs.writeFileSync('ar-pack.js','window.tennisPose='+JSON.stringify(pack))
if(fs.existsSync('phone.js'))fs.writeFileSync('phone.html',read('pad.html').replace('/*PAD*/',()=>bundle('phone.js')))
