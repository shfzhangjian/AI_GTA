// The atlas has variable gutters and overlapping bounding boxes. Extract connected
// sprite islands instead of cutting off the ear of the moon bunny at a grid line.
import sharp from 'sharp'
import assert from 'node:assert/strict'
const {data,info:{width:w,height:h}}=await sharp('art/evolution.png').ensureAlpha().raw().toBuffer({resolveWithObject:true})
const seen=new Uint8Array(w*h)
const names=['bunny','chick','bear','frog','kitty','owl']
const files=new Set()
for(let i=0;i<w*h;i++){
  if(data[4*i+3]<12||seen[i])continue
  const queue=[i]
  seen[i]=1
  let left=w,top=h,right=0,bottom=0
  for(const p of queue){
    const x=p%w,y=Math.floor(p/w)
    left=Math.min(left,x);right=Math.max(right,x)
    top=Math.min(top,y);bottom=Math.max(bottom,y)
    for(const j of [p-1,p+1,p-w,p+w]){
      if(!seen[j]&&data[4*j+3]>=12){seen[j]=1;queue.push(j)}
    }
  }
  if(queue.length<10000)continue
  const row=Math.floor(2*(top+bottom)/h),col=Math.floor(1.5*(left+right)/w)
  const id=names[(row%2)*3+col]+(row<2?'sun':'moon')
  assert(!files.has(id))
  files.add(id)
  const width=right-left+1,height=bottom-top+1
  const tile=Buffer.alloc(4*width*height)
  for(const p of queue){
    const offset=(Math.floor(p/w)-top)*width+p%w-left
    data.copy(tile,offset*4,p*4,p*4+4)
  }
  await sharp(tile,{raw:{width,height,channels:4}}).resize(268,268,{fit:'inside'}).webp({quality:96}).toFile('art/'+id+'.webp')
}
assert.equal(files.size,12)
