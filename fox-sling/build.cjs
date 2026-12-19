const fs=require('node:fs')
const out=require('esbuild').buildSync({entryPoints:['game.js'],bundle:true,minify:true,write:false,loader:{'.glb':'base64'},target:'es2020',legalComments:'inline'})
const licenses=['three','matter-js'].map(name=>name+'\n'+fs.readFileSync('node_modules/'+name+'/LICENSE','utf8')).join('\n')
const source='/*!\n'+licenses+'\n*/\n'+out.outputFiles[0].text
fs.writeFileSync('index.html',fs.readFileSync('shell.html','utf8').replace('/*GAME*/',()=>source.replace(/[ \t]+$/gm,'').replace(/<\/script/gi,'<\\/script')))
