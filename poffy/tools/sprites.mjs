import sharp from 'sharp'
import {join} from 'node:path'
const [meadow,animals,magic,logo]=process.argv.slice(2)
if(meadow)await sharp(meadow).webp({quality:92}).toFile('art/meadow.webp')
for (const [file,names] of [[animals,['bunny','chick','bear','frog','kitty','owl']],[magic,['hammer','shuffle','hint','wand','rainbow','poppy']]]) {
  if(!file)continue
  const cut= file===animals?[[0,512,1014,1536],[0,509,1013,1536]]:[[0,512,1024,1536],[0,512,1024,1536]]
  for(let i=0;i<6;i++){
    const row=i>=3?1:0, col=i%3, edges=cut[row]
    const buf=await sharp(file).extract({left:edges[col],top:row*512,width:edges[col+1]-edges[col],height:512}).png().toBuffer()
    await sharp(buf).trim({threshold:60,background:'#00000000'}).resize(240,240,{fit:'inside'}).webp({quality:96}).toFile(join('art',names[i]+'.webp'))
  }
}
if(logo)await sharp(logo).trim({threshold:60,background:'#00000000'}).resize(800).webp({quality:96}).toFile('art/logo.webp')
