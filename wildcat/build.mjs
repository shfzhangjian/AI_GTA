import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'
const qa=process.argv.includes('--qa')
const read=path=>readFile(path,'utf8')
const font=async (family,weight)=>(await readFile('node_modules/@fontsource/'+family+'/files/'+family+'-latin-'+weight+'-normal.woff2')).toString('base64')
const css=(await read('src/style.css')).replace("'barlow'","'data:font/woff2;base64,"+await font('barlow-condensed',800)+"'").replace("'plex'","'data:font/woff2;base64,"+await font('ibm-plex-mono',500)+"'")
const result=await build({entryPoints:['src/main.js'],bundle:true,write:false,minify:true,format:'iife',target:'es2020',supported:{'template-literal':false},define:{__QA__:String(qa)},legalComments:'inline'})
const script=result.outputFiles[0].text.replaceAll(/<\/script/gi,'<\\/script')
const licenses=(await Promise.all(['three','@fontsource/barlow-condensed','@fontsource/ibm-plex-mono'].map(id=>read('node_modules/'+id+'/LICENSE')))).join('\n\n')
const html=(await read('src/index.html')).replace('/*STYLES*/',()=>css).replace('/*CODE*/',()=>script)+'\n<!--\n'+licenses+'\n-->'
const path=qa?'tests/check.html':'index.html'
await writeFile(path,html)
console.log(path+'  '+Math.round(Buffer.byteLength(html)/1024)+' KB')
