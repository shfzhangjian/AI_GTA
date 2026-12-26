import fs from 'node:fs'
import {build} from 'esbuild'
import {gzipSync} from 'node:zlib'
import {terrain} from './src/world.js'
import {Scene} from 'three'
import {suits} from './src/flight.mjs'
const {outputFiles}=await build({entryPoints:['src/game.js'],bundle:true,minify:true,write:false,format:'iife',target:'es2020'})
const assets={}
const saved='mountain.bin'
const inputs=['src/world.js','src/terrain.mjs','src/flight.mjs']
if(fs.existsSync(saved)&&inputs.every(f=>fs.statSync(f).mtimeMs<fs.statSync(saved).mtimeMs)){
 assets.relief='data:application/octet-stream;base64,'+fs.readFileSync(saved).toString('base64')
}else{
const scene=new Scene()
terrain(scene,{})
const {position,shade}=scene.children.find(o=>o.userData.bake).geometry.attributes
const cache=new Float32Array(position.count*2)
for(let i=0;i<position.count;i++){cache[i*2]=position.getY(i);cache[i*2+1]=shade.getX(i)}
const baked=gzipSync(cache)
fs.writeFileSync(saved,baked)
assets.relief='data:application/octet-stream;base64,'+baked.toString('base64')
}
for(const f of fs.readdirSync('assets')){
 if(f==='reel.mp3'||f==='rock_wall_02_Diffuse.jpg')continue
 const mime=f.endsWith('.jpg')?'image/jpeg':f.endsWith('.mp3')?'audio/mpeg':'application/octet-stream'
 assets[f]='data:'+mime+';base64,'+fs.readFileSync('assets/'+f).toString('base64')
}
const buttons=suits.map(({name,type,color},i)=>`<button class="suit" aria-label="${name} ${type}"><svg viewBox="0 0 52 55" fill="${color}"><path d="M23 9 2 17 15 43l3 9h16l3-9 13-26-21-8z"/><path fill="#121f29" d="m5 16 21 11 20-12 2 5-22 14L5 21zm11 28 6-16h8l6 16-4 8H20z"/><path fill="#ebf4fc" d="M18 12h16l-4 12H22zM6 24l12 7-2 3-8-5zm40 0-12 7 2 3 8-5z"/><circle cx="26" cy="6" r="5"/><path d="M22 5h8v3h-8z" fill="#142030"/></svg><div><b>${name}</b><small>${type}</small></div></button>`).join('')
const html=fs.readFileSync('src/shell.html','utf8')
 .replace('SUITBUTTONS',buttons)
 .replace('BUNDLE_JS',()=>outputFiles[0].text.replaceAll('</script','<\\/script'))
 .replace('</head>','<!--\n'+fs.readFileSync('THREE-LICENSE.txt','utf8')+'\n-->\n</head>')
// Pages can fetch and cache each asset separately. The download runs from file://.
for(const [file,manifest] of [['index.html',{relief:saved}],['Wingfall.html',assets]]){
 const page=html.replace('ASSET_JSON',()=>JSON.stringify(manifest))
 fs.writeFileSync(file,page)
 console.log(file,(Buffer.byteLength(page)/1e6).toFixed(1),'MB')
}
