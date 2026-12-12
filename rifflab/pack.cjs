// From the project folder, run "node pack.cjs" to rebuild the offline file.
const fs = require('node:fs')
const path = require('node:path')
const file = name => path.join(__dirname, name)
const read = name => fs.readFileSync(file(name),'utf8').replace(/^\uFEFF/, '')
const asset = (name,type) => 'data:image/'+type+';base64,'+fs.readFileSync(file('assets/'+name)).toString('base64')
let html = read('index.html')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+read('style.css')+'\n</style>')
  .replace(/<script src="([\w.-]+)"><\/script>/g,(_tag,name)=>'<script>\n'+read(name).replace(/<\/script/gi, '<\\/script')+'\n</script>')
for (const [name,type] of [['pick.svg','svg+xml'],['body.png','png'],['sleeves.png','png']]){
  const data=asset(name,type)
  html=html.replaceAll('assets/'+name,()=>data)
}
fs.writeFileSync(file('RiffLab.html'),html)
console.log('Built RiffLab.html ('+(Buffer.byteLength(html)/1024/1024).toFixed(2)+' MiB)')
