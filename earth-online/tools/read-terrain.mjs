// Retain the original public map tiles as an offline cache for featured locations.
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {grid,sources} from '../tile-grid.js';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const cache='assets/terrain';
await mkdir(cache,{recursive:true});
const names=['Shanghai','Hong Kong','Tokyo','Singapore','Cairo','Beijing','San Francisco','Cape Town','Rio de Janeiro','Chongqing','Sydney','Paris','Dubai'];
const cities=JSON.parse(await readFile('assets/cities.json','utf8'));
const list=new Map();
for(const name of names){
  const city=cities.find(c=>c[2]===name);
  if(!city)continue;
  const lat=city[3],lon=city[4];
  for(const {x,y} of grid({lat,lon}).tiles)for(const [kind,source] of Object.entries(sources)){
    list.set(cache+'/'+kind+'-'+x+'-'+y+(kind==='photo'?'.jpg':'.png'),source(x,y));
  }
}
const jobs=[...list];
async function worker(){
  while(jobs.length){
    const [file,url]=jobs.shift();
    if((await readFile(file).catch(()=>null))?.length)continue;
    try{
      const {stdout}=await promisify(execFile)('curl',['--max-time','19','--retry','1','-fsSL',url],{encoding:'buffer'});
      if(stdout[0]!==255&&stdout[0]!==137)throw Error('Bad tile');
      await writeFile(file,stdout);console.log(file,stdout.length);
    }catch(e){console.error('Unavailable',url,e.message.slice(0,190));}
  }
}
await Promise.all(Array.from({length:5},worker));
