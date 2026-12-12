// Rebuild the RGB app icon from the web game's original helmet. Node 22+.
import { avatar } from '../public/art.js'
import { deflateSync, crc32 } from 'node:zlib'
import { writeFileSync } from 'node:fs'

const background = ['0774f8','097afb','0785ff','038ffa','059bff','0da6fe','10b4fe','03c7ff']
const art = Array.from({length:64},(_,y)=>Array.from({length:64},(_,x)=>background[Math.min(7, Math.floor((x*.4 + y)/11))]))
function rect(x,y,w,h,color) {
  for(let r=Math.max(0,y);r<Math.min(64,y+h);r++)
    for(let c=Math.max(0,x);c<Math.min(64,x+w);c++)art[r][c]=color
}
function streak(x0,x1,y,h,color) {
  for(let x=x0;x<=x1;x++)rect(x,y-Math.floor(x/5),1,h,color)
}
streak(0,45,19,2,'4dcfff')
streak(0,63,23,1,'7defff')
streak(0,63,26,13,'fa6314')
streak(0,63,26,9,'ffbc16')
streak(0,63,26,5,'ffed21')
streak(0,63,26,1,'fff596')
streak(0,40,41,2,'ffc115')
streak(0,63,46,7,'ff6723')
streak(0,63,46,4,'ffdf14')
streak(0,63,46,1,'fff693')
streak(0,63,55,1,'ffed21')
streak(0,63,62,2,'038dff')
streak(0,63,68,4,'049eff')

function sparkle(x,y,ink) {
  rect(x-1,y-1,3,3,ink)
  rect(x-3,y,7,1,ink)
  rect(x,y-3,1,7,ink)
  rect(x,y,1,1,'ffffff')
}
sparkle(10,10,'ffffff')
sparkle(54,8,'ffed34')
sparkle(60,4,'ffffff')
sparkle(5,54,'ffffff')
rect(45,3,1,1,'ffffff')
rect(14,6,1,1,'c5ffff')
rect(58,13,1,1,'ffec41')
rect(9,50,1,1,'ffffff')

// All helmet paths use integer horizontal and vertical edges. Scan the
// vertical edges of each contour, filling spans in pairs at each pixel row.
function path(d,ink,pad=0,offset=0) {
  const rows=Array.from({length:20},()=>[])
  let x=0, y=0, startY=0
  for(const [,op,val,second] of d.matchAll(/([MHVZ])(\d+)?(?: (\d+))?/g)) {
    if(op==='M'){x=+val;y=startY=+second}
    if(op==='H')x=+val
    if(op==='V'||op==='Z'){
      const target=op==='V'?+val:startY
      for(let i=Math.min(y,target);i<Math.max(y,target);i++)rows[i].push(x)
      y=target
    }
  }
  const step=n=>Math.round(n*2.65)
  rows.forEach((xs,j)=>{
    xs.sort((a,b)=>a-b)
    for(let k=1;k<xs.length;k+=2)
      rect(8+step(xs[k-1])-pad,5+step(j)-pad+offset,step(xs[k])-step(xs[k-1])+pad*2,step(j+1)-step(j)+pad*2,ink)
  })
}
const paths = [...avatar(0).matchAll(/<path fill="([^"]+)" d="([^"]+)"/g)]
path(paths[0][2],'055aca',1,2)
path(paths[0][2],'f1ffff',1)
for(const [,fill,d] of paths)path(d,fill==='white'?'ffffff':fill.slice(1))

// Write an opaque RGB PNG with an explicit sRGB chunk. Integer scaling keeps
// each original pixel exactly square, including at small home screen sizes.
function u32(n) {
  const b=Buffer.alloc(4)
  b.writeUInt32BE(n)
  return b
}
function chunk(key, data=Buffer.alloc(0)) {
  const body=Buffer.concat([Buffer.from(key),data])
  return Buffer.concat([u32(data.length),body,u32(crc32(body))])
}
const raw=Buffer.alloc(1024*3073)
art.forEach((row,y)=>row.forEach((color,x)=>{
  const rgb=Buffer.from(color,'hex')
  for(let j=0;j<16;j++) {
    const p=(16*y+j)*3073+1+x*48
    raw.fill(rgb,p,p+48)
  }
}))
writeFileSync(new URL('Assets.xcassets/AppIcon.appiconset/AppIcon.png',import.meta.url),Buffer.concat([
  Buffer.from('89504e470d0a1a0a','hex'),
  chunk('IHDR',Buffer.concat([u32(1024),u32(1024),Buffer.from([8,2,0,0,0])])),
  chunk('sRGB',Buffer.from([0])),
  chunk('IDAT',deflateSync(raw,{level:9})),
  chunk('IEND')
]))
