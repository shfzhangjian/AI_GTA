const fs=require('fs')
const read=p=>fs.readFileSync('src/'+p,'utf8')
const js=require('esbuild').buildSync({entryPoints:['src/app.js'],bundle:true,write:false,minify:true,loader:{'.glb':'dataurl'},target:'es2020',legalComments:'inline'}).outputFiles[0].text
const css=(read('style.css')+read('extra.css')+read('mobile.css')).replace('PHONE_IMG','data:image/png;base64,'+fs.readFileSync('assets/portrait.png','base64')).replace('COVER_URL','data:image/png;base64,'+fs.readFileSync('assets/cover.png','base64'))
fs.writeFileSync('index.html',read('page.html').replace('</body>',()=> '<!-- '+fs.readFileSync('assets/THREE-LICENSE.txt','utf8')+' -->\n</body>').replace('/*STYLE*/',()=>css).replace('/*APP*/',()=>js.replaceAll('</script','<\\/script')))
