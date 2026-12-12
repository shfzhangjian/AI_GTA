import {readFileSync,writeFileSync} from 'node:fs'
import {build} from 'esbuild'
const read = file => readFileSync(file,'utf8')
const js = (await build({entryPoints:['src/main.js'],bundle:true,write:false,minify:true,target:'es2020',legalComments:'none'})).outputFiles[0].text
const css = read('src/style.css').replaceAll(/url\((assets\/[\w.-]+\.woff2)\)/g,(_,name)=>'url(data:font/woff2;base64,'+readFileSync(name).toString('base64')+')')
let credits = ['three','noto-sans-sc','oxanium','russo-one'].map(name=>name+'\n'+read('assets/'+name+'-LICENSE.txt')).join('\n')
let html = read('src/shell.html').replace('/*css*/',()=>css).replace('/*js*/',()=>js.replaceAll('</script','<\\/script')).replace('/*licenses*/',()=>credits)
// The bundled Three.js GLSL templates include trailing spaces on blank lines.
html=html.replace(/[ \t]+$/gm,'')
writeFileSync('index.html',html)
console.log('Built index.html', Math.round(Buffer.byteLength(html)/1024),'KB')
