import sharp from 'sharp'
// Pass three original landscapes followed by the 3 × 2 transparent sprite sheet.
const [forest,snow,cosmos,sheet]=process.argv.slice(2)
for(const [key,path] of Object.entries({forest,snow,cosmos}))
  await sharp(path).webp({quality:90}).toFile('art/'+key+'.webp')
const {width,height}=await sharp(sheet).metadata()
const w=width/3,h=height/2
for(const [i,name] of ['stump','yeti','drake','wizard','chest','opened'].entries()){
  const cell=await sharp(sheet).extract({left:i%3*w,top:i<3?0:h,width:w,height:h}).png().toBuffer()
  await sharp(cell).trim({threshold:60,background:'#00000000'}).resize(340,340,{fit:'inside'}).webp({quality:94}).toFile('art/'+name+'.webp')
}
