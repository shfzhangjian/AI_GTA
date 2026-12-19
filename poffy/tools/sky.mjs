import sharp from 'sharp'
const [sky,sheet]=process.argv.slice(2)
await sharp(sky).webp({quality:91}).toFile('art/clouds.webp')
const ids=['bud','cross','bloom','potion','twins','clock']
for(const [i,id] of ids.entries()){
  const cell=await sharp(sheet).extract({left:512*(i%3),top:i<3?0:512,width:512,height:512}).png().toBuffer()
  await sharp(cell).trim({threshold:60,background:'#00000000'}).resize(230,230,{fit:'inside'}).webp({quality:94}).toFile('art/'+id+'.webp')
}
