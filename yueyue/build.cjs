const fs=require('fs');
process.chdir(__dirname);
const read=file=>fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'');
const css=(read('style.css')+'\n'+read('bakery.css')).replace(/url\((assets\/[\w.]+)\)/g,(_,path)=>'url(data:'+(path.endsWith('.woff2')?'font/woff2':'image/webp')+';base64,'+fs.readFileSync(path).toString('base64')+')');
const html=read('shell.html').replace('<link rel="stylesheet" href="bakery.css">','').replace('<script src="bakery.js"></script>','').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>').replace('<script src="game.js"></script>',()=>'<script>'+read('game.js')+'\n'+read('bakery.js')+'</script>');
fs.writeFileSync('index.html',html.replace('</body>',()=>'<!--\n'+read('assets/FONT-LICENSE.txt')+'\n-->\n</body>'));
