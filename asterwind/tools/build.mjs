import fs from 'node:fs'
import {build} from 'esbuild'
if(process.argv.includes('--test'))fs.mkdirSync('work',{recursive:true})
const result=await build({entryPoints:['src/game.js'],loader:{'.bin':'binary','.mp3':'binary'},bundle:true,write:false,minify:true,target:['es2020'],define:{'__TEST__':process.argv.includes('--test')?'true':'false'},legalComments:'none'})
const src=fs.readFileSync('src/ui.html','utf8')
const license=fs.readFileSync('node_modules/three/LICENSE','utf8')
const target=process.argv.includes('--test')?'work/game.html':'index.html'
fs.writeFileSync(target,src.replace('<!--SCRIPT-->',()=>'<script>/*\n'+license+'*/\n'+result.outputFiles[0].text.replace(/[ \t]+\n/g,'\n').replaceAll('</script','<\\/script')+'</script>'))
console.log(target,(fs.statSync(target).size/1048576).toFixed(1)+' MiB')
