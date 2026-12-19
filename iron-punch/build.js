import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write,copyFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'

const runtime='node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.'
const bundle=await build({entryPoints:['src/game.js'],bundle:true,write:false,minify:true,target:'es2020'})
const html=read('src/index.html','utf8')
  .replace('/*KAI*/',()=>read('assets/Kai.glb').toString('base64'))
  .replace('/*CSS*/',()=>read('src/style.css','utf8'))
  .replace('/*JS*/',()=>bundle.outputFiles[0].text.replaceAll('</script','<\\/script'))

// Pages loads the pose model only when camera play is requested.
for(const ext of ['js','wasm'])copyFileSync(runtime+ext,'assets/vision.'+ext)
write('index.html',html)
const packed=['pose.task','vision.js','vision.wasm'].map(name=>
  '<script type="application/octet-stream" id="'+name+'">'+read('assets/'+name).toString('base64')+'</script>'
).join('')
write('决战拳台.html',html.replace('</body>',()=>packed+'</body>'))
if(process.argv.includes('--zip')){
  execFileSync('zip',['-q','-X','IronPunch.zip','决战拳台.html','README.md','licenses/README.md','licenses/three.txt','licenses/Apache-2.0.txt'])
}
