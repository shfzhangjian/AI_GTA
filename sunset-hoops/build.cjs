const fs=require('fs')
const license=fs.readFileSync('node_modules/three/LICENSE','utf8')
let js=require('esbuild').buildSync({entryPoints:['game.js'],bundle:true,minify:true,write:false,loader:{'.jpg':'dataurl'},legalComments:'inline'}).outputFiles[0].text
const html=fs.readFileSync('shell.html','utf8').replace('/*MENU*/',()=>fs.readFileSync('menu.css','utf8')).replace('</head>', '<!--\n'+license+'-->\n</head>').replace('/*APP*/',()=>js.replaceAll('</script','<\\/script'))
fs.writeFileSync('index.html',html.replace(/[ \t]+$/gm,'').trimEnd()+'\n')
