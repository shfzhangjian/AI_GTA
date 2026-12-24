import {chromium} from 'playwright'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const bn=await chromium.launch({channel:'chrome',headless:true})
try{
const p=await bn.newPage()
const [out,...list]=process.argv.slice(2)
const w=Number(process.env.W||600),cols=Number(process.env.C||2)
const result=await p.evaluate(async ({list,w,cols})=>{
 let c=document.createElement('canvas'),x=c.getContext('2d')
 let h=Math.ceil(w*9/16)
 c.width=cols*w;c.height=(h+24)*Math.ceil(list.length/cols)
 x.fillStyle='#222';x.fillRect(0,0,c.width,c.height)
 x.fillStyle='white';x.font='18px Arial';x.imageSmoothingQuality='high'
 for(let i=0;i<list.length;i++){
  const [n,s]=list[i],img=new Image()
  img.src='data:image/jpeg;base64,'+s;await img.decode()
  const X=i%cols*w,Y=Math.floor(i/cols)*(h+24),k=Math.min(w/img.width,h/img.height)
  x.drawImage(img,X+(w-img.width*k)/2,Y,img.width*k,img.height*k)
  x.fillText(n+' '+img.width+' × '+img.height,X+10,Y+h+18)
 }
 return c.toDataURL('image/jpeg',.93).split(',')[1]
},{w,cols,list:list.map(k=>[k,read(k+'.jpg','base64')])})
write('work/'+out+'.jpg',Buffer.from(result,'base64'))
}finally{await bn.close()}
