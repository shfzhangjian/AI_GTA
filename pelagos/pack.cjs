// Create a portable page containing JS, CSS, HDR lighting, material scans and WGSL.
const { buildSync } = require('esbuild');
const { readFileSync, writeFileSync, readdirSync } = require('node:fs');
const packed={};
for (const dir of ['assets','shaders']) {
  for(const name of readdirSync(dir)){
    if(!/\.(jpg|hdr|wgsl)$/.test(name))continue;
    const path=dir+'/'+name;
    packed[path]=readFileSync(path,'base64');
  }
}
const js=buildSync({
  entryPoints:['src/main.js'], bundle:true,write:false,format:'iife',
  target:'es2022',charset:'utf8',define:{fetch:'getLocalAsset'}
}).outputFiles[0].text;
const script=`
  const entries=${JSON.stringify(packed)};
  function getLocalAsset(path) {
    if(!Object.hasOwn(entries,path)) throw Error('缺少资源 '+path);
    const value=entries[path];
    const data=Uint8Array.fromBase64 ? Uint8Array.fromBase64(value) : Uint8Array.from(atob(value),c=>c.charCodeAt(0));
    const type=path.endsWith('jpg')?'image/jpeg':'application/octet-stream';
    return Promise.resolve(new Response(data,{headers:{'Content-Type':type}}));
  }
  ${js}
`;
const html=readFileSync('index.html','utf8')
  .replace('<link rel="stylesheet" href="scene.css">',()=>'<style>'+readFileSync('scene.css','utf8')+'</style>')
  .replace(/<script data-dev>.*?<\/script>/,'')
  .replace('<script type="module" src="src/main.js"></script>',()=>'<script type="module">'+script+'</script>');
writeFileSync('Pelagos.html',html);
console.log('Pelagos.html ready');
