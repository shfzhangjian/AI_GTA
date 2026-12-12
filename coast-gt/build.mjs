import {build} from 'esbuild'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
await mkdir('dist',{recursive:true})
const out=await build({entryPoints:['main.js'],bundle:true,format:'iife',minify:true,write:false,target:'es2020',legalComments:'none'})
let page=await readFile('page.html','utf8'), css=await readFile('style.css','utf8')
for(const [token,path,mime] of [['__LEAVES__','trees.webp','webp'],['__SKY__','coast.jpg','jpeg'],['__COVER__','cover.jpg','jpeg']]){
  const b=await readFile('assets/'+path)
  page=page.replace(token,()=>'data:image/'+mime+';base64,'+b.toString('base64'))
}
const license=await readFile('node_modules/three/LICENSE','utf8')
await writeFile('dist/index.html',page.replace('/* STYLE */',()=>css).replace('/* SCRIPT */',()=>out.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')).replace('<!-- LICENSE -->',()=> '<!-- Three.js\n'+license+'\n-->'))
