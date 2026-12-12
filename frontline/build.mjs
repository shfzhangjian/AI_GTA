import {build} from 'esbuild'
import fs from 'node:fs'
import {createHash} from 'node:crypto'

const read=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n')
const base=f=>fs.readFileSync(f).toString('base64')
const js=(await build({
 entryPoints:['src/main.js'],bundle:true,write:false,platform:'browser',
 target:'es2022',minify:true,legalComments:'none'
})).outputFiles[0].text
const hash=createHash('sha256').update(js).digest('hex').slice(0,12)
const credits=['node_modules/three/LICENSE','node_modules/@fontsource/barlow-condensed/LICENSE','public/actors/CREDITS.txt'].map(read).join('\n\n')
const template=read('template.html')
const styles=read('src/style.css')
const link='<link rel="stylesheet" href="src/style.css">'
const script='<script type="module" src="src/main.js"></script>'
const license='\n<!--\n'+credits+'\n-->'
const size=f=>(fs.statSync(f).size/1048576).toFixed(2)+' MiB'

// Pages loads binary assets over HTTP using paths relative to the project.
const online=template
 .replace(link,()=>'<style>'+styles.replaceAll("url('/","url('./public/")+'</style>')
 .replaceAll('src="map','src="./public/map')
 .replace(script,()=>'<script>window.FRONTLINE_BASE="./public/"</script><script defer src="./runtime.js?v='+hash+'"></script>'+license)
fs.writeFileSync('index.html',online)
fs.writeFileSync('runtime.js',js)

// The offline edition has no external scripts, fonts, styles, textures or models.
const names=fs.readdirSync('public/env').filter(n=>n!=='evening.hdr'&&/\.(hdr|jpg)$/.test(n)).sort()
const assets=Object.fromEntries(names.map(n=>[n,base('public/env/'+n)]))
const css=styles.replace('/type.woff2','data:font/woff2;base64,'+base('public/type.woff2')).replace('/cover.png','data:image/png;base64,'+base('public/cover.png'))
const pack='window.PACK={};for(const [k,v] of Object.entries('+JSON.stringify(assets)+')){const data=atob(v), bytes=new Uint8Array(data.length);for(let i=0;i<bytes.length;i++)bytes[i]=data.charCodeAt(i);window.PACK[k]=URL.createObjectURL(new Blob([bytes],{type:k.endsWith(".jpg")?"image/jpeg":"application/octet-stream"}))}'
let offline=template.replace(link,()=>'<style>'+css+'</style>').replace(script,()=>'<script>'+pack+';'+js.replaceAll('</script','<\\/script')+'</script>'+license)
for(const id of [0,1,2])offline=offline.replace('src="map'+id+'.jpg"','src="data:image/jpeg;base64,'+base('public/map'+id+'.jpg')+'"')
fs.writeFileSync('Frontline.html',offline)
for(const f of ['index.html','runtime.js','Frontline.html'])console.log(f,size(f))
