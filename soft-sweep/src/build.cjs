const fs=require('fs'),path=require('path');
const source=__dirname, app=process.env.SWEEP_MODULES||path.join(source,'node_modules');
const esbuild=require(path.join(app,'esbuild'));
const read=name=>fs.readFileSync(path.join(source,name),'utf8');
const entry=esbuild.buildSync({
 entryPoints:[path.join(source,'main.js')],bundle:true,write:false,nodePaths:[app],
 format:'iife',minify:true,target:'es2020',legalComments:'inline'
}).outputFiles[0].text;
let html=read('index.html').replace('</head>',()=>'<!-- Three.js\n'+read('THREE-LICENSE.txt')+'\n-->\n</head>');
const bin={};
for(const f of fs.readdirSync(path.join(source,'assets'))){
 const type=f.split('.').pop(),key=f.split('.')[0];
 if(!['glb','png','webp','jpg','hdr'].includes(type)||key==='debris')continue;
 bin[type==='glb'?'model':key]=(['glb','hdr'].includes(type)?'':'data:image/'+(type==='jpg'?'jpeg':type)+';base64,')+fs.readFileSync(path.join(source,'assets',f)).toString('base64');
}
const code=['assets/keyboard-data.js','assets/audio/foley.js','audio.js','pieces.js','stove.js','hood.js'].map(read).join('\n;\n');
const output='window.photos='+JSON.stringify(bin)+';\n'+
 'for(const im of document.querySelectorAll("img[data-id]")) im.src=photos[im.dataset.id];document.documentElement.style.setProperty("--instruments","url("+photos.tools+")");\n'+code+'\n;'+entry;
const css=read('style.css').replace('url(assets/desk.webp)','none').replace('url(assets/tools.webp)','var(--instruments)');
html=html.replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>').replace('<!-- app -->',()=>'<script>'+output.replace(/<\/script/ig,'<\\/script')+'</script>');
fs.writeFileSync(path.join(source,'净时光3D-轮胎工坊版.html'),html);
console.log('Bundled',html.length);

