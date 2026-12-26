import {build} from 'esbuild';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createServer} from 'node:http';
import {fileURLToPath} from 'node:url';

process.chdir(fileURLToPath(new URL('.',import.meta.url)));
async function pack(){
  const bundle=await build({ entryPoints:['src/main.js'], bundle:true, loader:{'.glb':'binary'}, format:'iife', target:'es2022', minify:true, write:false, legalComments:'inline'});
  const js=bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
  const css=await readFile('src/style.css','utf8');
  const tpl=await readFile('src/game.html','utf8');
  const license=await readFile('THIRD_PARTY_LICENSES.txt','utf8');
  const html=tpl.replace('/*style*/',()=>css).replace('/*bundle*/',()=>js)+'\n<!--\n'+license+'-->\n';
  await mkdir('dist',{recursive:true});
  await writeFile('dist/index.html',html);
  console.log('Built dist/index.html', (Buffer.byteLength(html)/1048576).toFixed(2),'MB');
  return html;
}
await pack();
if(process.argv.includes('--serve')){
  createServer(async(req,res)=>{
    if(req.url.startsWith('/favicon')){res.writeHead(204).end();return}
    try{const html=await pack(); res.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'}).end(html)}
    catch(e){res.writeHead(500).end(e.message)}
  }).listen(4178,'127.0.0.1',()=>console.log('http://127.0.0.1:4178/'));
}
