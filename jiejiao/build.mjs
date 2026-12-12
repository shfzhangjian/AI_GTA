import {build} from 'esbuild';
import {gzipSync} from 'node:zlib';
import {readFileSync as read,writeFileSync as write,existsSync} from 'node:fs';
import {fleet} from './src/race.js';
import {cities} from './src/cities.js';
const txt=path=>read(path,'utf8');
const b64=path=>read(path).toString('base64');
const preview=process.argv.includes('--preview');
const data=Object.fromEntries(fleet.filter(c=>!preview||existsSync('assets/'+c.id+'.glb')).map(c=>
 [c.id,gzipSync(read('assets/'+c.id+'.glb'),{level:9}).toString('base64')]));
const covers={},voices={};
for(const {id} of cities){
 const file='assets/covers/'+id+'.jpg';
 if(!preview||existsSync(file))covers[id]='data:image/jpeg;base64,'+b64(file);
 for(let i=0;i<5;i++){
  let clip='assets/voices/'+id+i+'.mp3';
  if(!preview||existsSync(clip))voices[id+i]='data:audio/mpeg;base64,'+b64(clip);
 }
}
console.log(Object.keys(data).length,'GLB',Object.keys(covers).length,'postcards',Object.keys(voices).length,'voices');
const pkg=await build({entryPoints:['src/main.js'],bundle:true,write:false,minify:true,target:'es2022',
 plugins:[{name:'glbs',setup(b){
  b.onResolve({filter:/^vehicles$/},()=>({path:'vehicles',namespace:'car'}));
  b.onLoad({filter:/.*/,namespace:'car'},()=>({contents:'export const modelBytes='+JSON.stringify(data)+', covers='+JSON.stringify(covers)+', voices='+JSON.stringify(voices)}));
 }}]});
const fonts=['noto-sans-sc','barlow-condensed'];
const html=txt('src/layout.html').replace('/*styles*/',()=>(txt('src/style.css')+'\n'+txt('src/tour.css'))
 .replace('CNFONT',b64('node_modules/@fontsource/noto-sans-sc/files/noto-sans-sc-chinese-simplified-900-normal.woff2'))
 .replace('NUMFONT',b64('node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-900-italic.woff2')))
 .replace('/*bundle*/',()=>pkg.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
 .replace('<!--licenses-->',()=>['three','lucide',...fonts.map(f=>'@fontsource/'+f)].map(f=>'<!-- '+f+'\n'+txt('node_modules/'+f+'/LICENSE').replaceAll('--','- -')+' -->').join('\n'));
const file=preview?'dev.html':'index.html';
write(file,html);
console.log(file,(Buffer.byteLength(html)/1048576).toFixed(2)+' MiB');
