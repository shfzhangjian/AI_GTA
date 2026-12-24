// Deploy relative asset URLs so the game works under a project subdirectory.
// From the source folder, run node pages.mjs and copy dist/site/* beside source/.
import './build.mjs'
import {mkdirSync,writeFileSync,cpSync,readdirSync,readFileSync} from 'node:fs'
const web='dist/局域网联机/web',out='dist/site'
mkdirSync(out,{recursive:true})
const mapFiles=(dir,ext,key)=>Object.fromEntries(readdirSync('public/'+dir).filter(f=>f.endsWith(ext)).map(f=>[key(f),'./source/public/'+dir+'/'+f]))
const models=mapFiles('models','.glb',f=>'/models/'+f)
const sounds=mapFiles('audio','.mp3',f=>f.slice(0,-4))
const js='globalThis.MARKET_WEB=true;globalThis.MARKET_MODELS='+JSON.stringify(models)+';globalThis.MARKET_AUDIO='+JSON.stringify(sounds)+';\n'
writeFileSync(out+'/game.js',js+readFileSync(web+'/game.js','utf8').replace(/[ \t]+$/gm,''))
cpSync(web+'/style.css',out+'/style.css')
const html=readFileSync(web+'/index.html','utf8').replace('</head>',`<meta name="description" content="超市大作战，1–4 人卡通采购派对。规划超市、抢购特卖，提防理货员改价和收银员重复扫码。">
<meta property="og:image" content="https://shfzhangjian.github.io/AI_GTA/market-dash/media/cover.jpg">
</head>`)
writeFileSync(out+'/index.html',html)
