// Editorial track for the recorded LAN session. All phone views, item prices,
// the QR, the scores and receipt are frames from the same room.
import {chromium} from 'playwright'
import {readFileSync as read,writeFileSync as write,mkdirSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {logo} from '../../src/symbols.js'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const cuts=[
 [0,36,'stock',138,'特卖'],[36,84,'buyer',705,'一颗苹果？'],
 [84,197,'qr',0,'扫码入场'],[197,337,'choose',0,'三人选角'],[337,394,'task',0,'房主下达任务'],
 [394,489,'buyer',0,'采购鲜牛奶'],[489,534,'host',94,'法棍入车'],
 [534,570,'stock',138,'走近货架'],[570,631,'stock',174,'临时改价'],[631,703,'stock',235,'价签变动'],
 [703,788,'buyer',278,'按新单价装车'],[788,872,'till',363,'换台 • 双扫'],
 [872,957,'buyer',446,'送达收银台'],[957,988,'till',607,'等前一位顾客'],[988,1013,'buyer',670,'请求结账'],
 [1013,1125,'buyer',697,'核对小票'],[1125,1164,'buyer',800,'撤销错账'],
 [1164,1188,'till',839,'逐件结账'],[1188,1219,'host',863,'付款成功'],[1219,1265,'buyer',893,'小票结果'],[1265,1350,'hero',9,'片尾']
]
const demo=[[0,80,'host',13],[80,146,'stock',175],[146,188,'stock',235],[188,262,'host',286],[262,322,'buyer',447],[322,360,'till',847]]
const stills=['room','task','ready','join1','choose1','choose2','choose3','student','swift','clerk','picked1','picked2','picked3','ready1','ready2','ready3','hero-0050','winner','home']
const f=n=>String(n).padStart(4,'0')
const hub=process.argv.includes('--hub'),pilot=process.argv.includes('--pilot'),sheet=process.argv.includes('--stills')
const path=pilot?'proof':hub?'preview':'frames'
mkdirSync(path,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true})
const p=await browser.newPage()
try{
 const svg=logo().replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="1250" height="894" ')
 await p.evaluate(async ({pngs,svg,boxes,hub})=>{
  const can=document.createElement('canvas'),ctx=can.getContext('2d',{alpha:false})
  can.width=hub?1280:1920;can.height=hub?720:1080
  const c=ctx,W=1920,H=1080
  const one=async s=>{const a=new Image();a.src=s;await a.decode();return a}
  const photos={}
  await Promise.all(Object.entries(pngs).map(async ([k,s])=>photos[k]=await one('data:image/jpeg;base64,'+s)))
  const brand=await one('data:image/svg+xml;base64,'+svg)
  const cream='#fff9de',gold='#ffdd4a',red='#ef4d27',pine='#073e34',ink='#103830',mint='#0d957b'
  const clamp=(t,a=0,b=1)=>Math.max(a,Math.min(b,t))
  const ease=t=>{t=clamp(t);return t*t*(3-2*t)}
  const pop=t=>1+2.70158*(clamp(t)-1)**3+1.70158*(clamp(t)-1)**2
  const rr=(x,y,w,h,r,b,s,sw=1)=>{
   c.beginPath();c.roundRect(x,y,w,h,r)
   if(b){c.fillStyle=b;c.fill()}
   if(s){c.lineWidth=sw;c.strokeStyle=s;c.stroke()}
  }
  const line=(pts,col,width)=>{
   c.beginPath();for(const [i,[x,y]] of pts.entries())i?c.lineTo(x,y):c.moveTo(x,y)
   c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke()
  }
  const font=(n,bold=1000)=>{c.font=bold+' '+n+'px "Avenir Next","PingFang SC","Microsoft YaHei",sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'}
  const text=(s,x,y,n,color,bold=1000)=>{font(n,bold);c.fillStyle=color;c.fillText(s,x,y)}
  function sticker(s,x,y,n,fill=cream,angle=-.045,scale=1){
   c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);font(n)
   for(const [weight,bg,v] of [[.34,'#052d2970',.095],[.285,cream,.058],[.215,pine,.05],[.19,pine,0],[.025,fill,0]]){
    c.lineWidth=n*weight;c.strokeStyle=bg;c.strokeText(s,0,n*v)
   }
   c.fillStyle=fill;c.fillText(s,0,0);c.restore()
  }
  function sparkling(x,y,r,a=0){
   c.save();c.translate(x,y);c.rotate(a);c.scale(r,r)
   const star=new Path2D('M0 -1 Q.11 -.16 .86 0 Q.07 .1 0 1 Q-.08 .11 -.86 0 Q-.11 -.2 0 -1Z')
   c.fillStyle=gold;c.fill(star);c.strokeStyle=cream;c.lineWidth=.08;c.stroke(star);c.restore()
  }
  function chip(s,x,y,n,color=mint,rotate=0){
   c.save();c.translate(x,y);c.rotate(rotate);font(n,900)
   let w=c.measureText(s).width+n*1.6,h=n*1.78
   rr(-w/2,-h/2+5,w,h,h*.5,'#00292055');rr(-w/2,-h/2,w,h,h*.5,color,'#fff9e8',3)
   c.fillStyle='white';c.fillText(s,0,1);c.restore()
  }
  function circle(x,y,r,col,width=5){
   c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.lineWidth=width;c.strokeStyle=col;c.stroke()
  }
  function touch(x,y,t,size=1){
   if(t< -5||t>13)return
   const q=clamp((t+5)/18)
   c.save();c.globalAlpha=1-q**2
   circle(x,y,(12+q*54)*size,'#ff7432',9*size);circle(x,y,(17+q*54)*size,'#fff6d2',5*size)
   c.fillStyle='#fffaddc0';c.beginPath();c.arc(x,y,15*size,0,Math.PI*2);c.fill();c.restore()
  }
  function shade(side,v){
   let q=c.createLinearGradient(side?1920:0,0,side?850:1070,0);q.addColorStop(0,'rgba(4,45,39,'+v+')');q.addColorStop(1,'rgba(4,45,39,0)')
   c.fillStyle=q;c.fillRect(0,0,W,H)
  }
  function scene(img,k=1,x=960,y=540,dx=960,dy=540){
   const sx=clamp(dx-x*k,W-W*k,0),sy=clamp(dy-y*k,H-H*k,0)
   c.drawImage(img,sx,sy,W*k,H*k)
   return (px,py)=>[px*k+sx,py*k+sy]
  }
  const bg=document.createElement('canvas');bg.width=W;bg.height=H
  const z=bg.getContext('2d')
  let green=z.createRadialGradient(930,570,70,940,505,1150)
  green.addColorStop(0,'#16a382');green.addColorStop(.77,'#046355');green.addColorStop(1,'#094c47')
  z.fillStyle=green;z.fillRect(0,0,W,H)
  z.strokeStyle='#f0ffe913';z.lineWidth=2
  for(let k=-1300;k<3300;k+=80){z.beginPath();z.moveTo(k,0);z.lineTo(k+1080,1080);z.moveTo(k,0);z.lineTo(k-1080,1080);z.stroke()}
  for(let i=0;i<32;i++){
    z.fillStyle=i%2?'#fff6d9':'#ef5134'
    z.beginPath();z.roundRect(i*60,-44,60,80,[0,0,22,22]);z.fill()
  }
  function stage(t){
   c.drawImage(bg,0,0)
   for(const [i,[x,y,r]] of [[136,186,35],[1746,136,47],[92,852,22],[1773,920,31],[1168,255,25],[162,951,14],[1810,265,13]].entries()){
    sparkling(x,y,r*(1+.19*Math.sin(t*.12+i)),.29*Math.sin(i+t*.065))
   }
  }
  function phone(img,x,y,w,tilt,scan,keys=[],crop=1){
   const h=w*844/390,r=w*.109,m=w*.03
   c.save();c.translate(x,y);c.rotate(tilt)
   c.shadowColor='#002a26bb';c.shadowBlur=38;c.shadowOffsetY=21
   rr(-w/2-m,-h/2-m,w+2*m,h+2*m,r+m,'#13262a','#ede6c9',3);c.shadowColor='transparent'
   rr(-w/2-m+3,-h/2-m+3,w+2*m-6,h+2*m-6,r+m,'#112320','#7d948f',2)
   rr(-w/2,-h/2,w,h,r,'#124f47')
   c.save();c.clip()
   if(scan!=null){
    const s=1+.1*ease(scan/41),a=w*1.05*s
    c.drawImage(photos.room,345,12,380,825,-a/2,-a*1.05,a,a*825/380)
    let d=a*292/380,cy=-a*1.05+a*(381-12)/380
    const box=d*.93,b=box/2
    c.fillStyle='#001f1b80';c.fillRect(-w/2,-h/2,w,cy-b+h/2);c.fillRect(-w/2,cy+b,w,h/2-cy-b)
    c.fillStyle='#174b42';c.fillRect(-w/2,cy+b+28,w,128);c.fillStyle='#001f1b80'
    c.fillRect(-w/2,cy-b,w/2-b,box);c.fillRect(b,cy-b,w/2-b,box)
    for(const sign of [-1,1])for(const side of [-1,1])line([[sign*(b-30),cy+side*b],[sign*b,cy+side*b],[sign*b,cy+side*(b-30)]],'#ffe554',7)
    const sy=cy-b+box*ease(scan/31)
    c.shadowBlur=14;c.shadowColor='#00ff93';line([[-b+4,sy],[b-4,sy]],'#1fff8c',4);c.shadowColor='transparent'
    chip(scan>31?'识别成功':'扫描房间码',0,cy+b+76,26,scan>31?mint:pine)
   }else{
    c.drawImage(img,-w*crop/2,-h*crop/2,w*crop,h*crop)
    for(const [name,key,t] of keys){
      const [u,v,b,d]=boxes[name][key]
      touch((u+b/2-195)*w/390*crop,(v+d/2-422)*h/844*crop,t,.78)
    }
   }
   c.restore()
   rr(-w*.11,-h/2+5,w*.22,w*.044,w*.033,'#0e1919')
   rr(-w*.17,h/2-10,w*.34,5,3,'#fffc')
   c.restore()
  }
  const roleData=[['采购员','小满','#008870'],['理货员','阿梅','#ec522b'],['收银员','老周','#346cd6']]
  function role(i,x,y,a){
   const [job,n,col]=roleData[i]
   c.save();c.translate(x-470*(1-pop(a/10)),y);c.rotate(-.028)
   rr(0,6,385,86,43,'#002d2966')
   rr(0,0,385,86,43,'#fff9e5',pine,4)
   rr(5,5,112,76,38,col);text('P'+(i+1),61,46,40,'white')
   text(job,196,44,40,pine);text(n,318,45,36,col)
   c.restore()
  }
  function info(title,hi,x,y,n,t){
   const s=.72+.28*pop(t/7)
   c.save();c.globalAlpha=clamp((t+1)/5)
   sticker(title,x,y,n,cream,-.055,s)
   if(t>2)sticker(hi,x+12,y+n*1.24,n*1.1,gold,-.055,.78+.22*pop((t-2)/8))
   c.restore()
  }
  function editor(t,cut,img){
   const [start,end,cam,ix]=cut,a=t-start,u=a/(end-start),k=ix+a
   if(hub){
    if(cam==='stock'&&ix===175)scene(img,1.45+u*.12)
    else if(cam==='stock')scene(img,1.48+u*.1,1080,465)
    else if(cam==='till')scene(img,1.26,960,665)
    else scene(img,1.24+.12*Math.sin(u*Math.PI),955,500)
    return
   }
   if(t<36){
    scene(img,1.58+.27*ease(a/34),1100,418,1180,449);shade(false,.66)
    info('一颗红苹果','特卖 ¥3.9',466,406,111,t+3)
    sparkling(1720,309,34,.12+t*.008)
   }else if(t<84){
    const project=scene(img,1.68+.1*u,960,540,610,540)
    shade(true,.65)
    const [x,y]=project(960,658)
    rr(x-230*(1.68+.1*u),y-43*(1.68+.1*u),460*(1.68+.1*u),86*(1.68+.1*u),24,null,'#f44623',8)
    info('怎么变成了','¥17.6 ？',1445,396,111,a+3)
   }else if(t<197){
    stage(a)
    const x=574+19*Math.sin(u*2.8),y=527+9*Math.cos(u*4)
    c.save();c.translate(x,y);c.rotate(-.034)
    const k=.94+.06*pop(a/10)
    c.scale(k,k)
    c.drawImage(brand,-443,-370,417,298)
    chip('局域网联机',204,-201,44,red,.014)
    sticker('手机扫码进房',-5,75,126,cream,0)
    sticker('连上同一 Wi-Fi',-5,244,72,gold,0)
    c.restore()
    const prog=ease((a-36)/12)
    phone(a<47?null:a<95?photos.join1:photos.choose1,1418+120*(1-pop(a/14)),547,428,.045-.055*prog,a<47?a-5:null,[['join1','net:join',a-94]],a<95?1.02:1)
   }else if(t<337){
    stage(a)
    for(let i=0;i<3;i++){
     const d=a-i*4
     const tags=[['choose1','net:id:student',a-22],['student','net:cart:swift',a-40],['choose2','net:job:stock',a-60],['choose3','net:job:cashier',a-80]]
     const key=a>=102+i*6?'ready'+(i+1):i===0?(a<23?'choose1':a<41?'student':a<81?'swift':'picked1'):i===1?(a<61?'choose2':a<81?'clerk':'picked2'):(a<81?'choose3':'picked3')
     const taps=i===0?tags.slice(0,2):[tags[i+1]]
     taps.push(['picked'+(i+1),'net:ready',a-101-i*6])
     let center=960+(i-1)*543
     const width=375+24*Math.sin(Math.PI*clamp((a-10-i*24)/55))
     c.save();c.translate(0,60*(1-pop(d/10)))
     phone(photos[key],center,603+6*Math.sin(.065*a+i),width,(i-1)*.023+.008*Math.sin(a*.055+i),null,taps)
     role(i,center-194,73,Math.max(0,d+5))
     c.restore()
    }
   }else if(t<394){
    const project=scene(photos.task,1.08+.12*ease(u),960,540,1257,540)
    shade(false,.65)
    info('房主下单','抢这三样！',323,441,83,a+3)
    touch(...project(1290,857),t-389,1.25)
   }else if(t<489){
    scene(img)
    role(0,590,134,a+2)
    touch(165,174,k-10)
    if(a>54&&a<94)sticker('抢到特卖鲜奶！',1467,766,70,gold,-.038,.74+.26*pop((a-54)/8))
   }else if(t<534){
    scene(img,1.34+.24*ease(u),961,511)
    sticker('再拿一根法棍',1420,823,75,cream,-.05,.8+.2*pop(a/8))
   }else if(t<570){
    scene(img)
    role(1,1460,122,a+2)
    touch(960,998,t-570)
   }else if(t<631){
    const project=scene(img,1+.63*ease(a/9),960,550,1216,550)
    shade(false,.47*ease(a/7))
    if(a>4)info('趁她不在','偷偷改价',384,406,88,a-4)
    for(const [x,y,hit] of [[1141,566,198],[1141,566,215],[1110,663,232]])touch(...project(x,y),k-hit)
   }else if(t<703){
    scene(img,1.34+.42*ease(a/21),1088,493,1174,550)
    shade(false,.47)
    chip('理货员  ·  阿梅',336,337,37,red,-.052)
    sticker('¥3.9',319,480,107,cream,-.05)
    if(a>8){
      line([[143,537],[488,418]],'#e93820',14)
      sticker('¥8.8',349,649,157,gold,-.064,.68+.32*pop((a-9)/7))
    }
   }else if(t<788){
    scene(img)
    touch(165,110,a-1)
    if(a>25){
      const s=clamp((a-25)/10)
      rr(1692,83,83,122,19,null,'#ee4b26',6*s+.1)
      c.save();c.globalAlpha=s;chip('入车锁价  ¥8.8',1582,261,39,red,-.022);c.restore()
    }
   }else if(t<872){
    const q=ease((a-12)/18),project=scene(img,1+q*.42,929,840,960,817)
    role(2,84,430,a+5)
    touch(...project(1672,148),k-363);touch(...project(843,903),k-400,1.25)
    if(a>17)info('收银员','多扫一次！',1510,216,78,a-17)
   }else if(t<957){
    scene(img);touch(165,303,k-446);touch(960,999,k-511)
    if(a<66)sticker('买齐了，推去结账！',960,191,71,gold,-.026,.78+.22*pop(a/7))
   }else if(t<988){
    scene(img,1.31+.15*u,1115,733,1070,683)
    sticker('前面还有人！',1346,295,75,cream,-.047,.76+.24*pop(a/6))
   }else if(t<1013){
    scene(img);touch(960,999,k-695)
   }else if(t<1125){
    const s=ease((a-5)/11),z=1+.73*s
    const project=scene(img,z,960,540,960-316*s,540)
    const [x,y]=project(960,658)
    shade(true,.59*s)
    if(a>10){
      chip('采购员  ·  小满',1464,279,41,mint,-.035)
      if(a<55)info('哪一行','扫错了？',1452,458,96,a-10)
      else{
       info('红苹果','多收 ¥8.8',1452,449,90,a-54)
       rr(x-230*z,y-43*z,460*z,86*z,24,null,'#f34f25',8)
      }
    }
    touch(x,y,t-1123,1.4)
   }else if(t<1164){
    scene(img)
    chip('错账已撤销',960,191,44,mint,-.026)
    touch(960,999,t-1162)
   }else if(t<1219){
    if(t<1188)scene(img,1.45+.06*u,897,770,961,716)
    else scene(img,1.49+.11*u,1172,741,974,661)
    chip('确认付款',368,162,46,mint,-.015)
   }else if(t<1265){
    scene(img,1+.13*ease(a/9))
    if(a>5)sticker('实付 ¥25.2',1520,787,84,gold,-.096,.66+.34*pop((a-6)/7))
   }else{
    scene(img,1+.046*u,1000,520)
    shade(false,.62)
    const scale=.84+.16*pop((a+1)/11)
    c.save();c.translate(516,408);c.scale(scale,scale);c.rotate(-.03+.018*u)
    c.drawImage(brand,-420,-301,840,602);c.restore()
    chip('局域网联机版',511,796,59,red,-.04)
    sticker('叫上朋友，来抢年货！',521,939,57,cream,-.034,.9+.1*pop((a-4)/9))
    sparkling(893,713,43+9*Math.sin(a*.21),-.33)
   }
  }
  window.make=async (t,cut,s)=>{
   c.setTransform(1,0,0,1,0,0)
   if(hub)c.scale(2/3,2/3)
   c.imageSmoothingQuality='high'
   const img=s?await one('data:image/jpeg;base64,'+s):null
   editor(t,cut,img)
   return can.toDataURL('image/jpeg',.973).split(',')[1]
  }
  window.cover=async (w,h)=>{
   can.width=w;can.height=h
   const img=photos['hero-0050']
   c.imageSmoothingQuality='high'
   if(w===h)c.drawImage(img,858,44,1010,1010,0,0,w,h)
   else c.drawImage(img,0,0,w,h)
   return can.toDataURL('image/webp',.914).split(',')[1]
  }
 },{pngs:Object.fromEntries(stills.map(k=>[k,read('raw/'+k+'.jpg','base64')])),svg:Buffer.from(svg).toString('base64'),boxes:JSON.parse(read('work/boxes.json')),hub})
 if(sheet){
  for(const [nm,w,h] of [['art',1920,1080],['thumb',512,512]])write('work/'+nm+'.webp',Buffer.from(await p.evaluate(([w,h])=>window.cover(w,h),[w,h]),'base64'))
 }else{
 const timeline=hub?demo:cuts
 write('work/'+path+'-cuts.json',JSON.stringify(timeline,null,2))
 const pick=process.env.PICK?.split(',').map(Number)
 for(const cut of timeline){
  const [start,end,cam,ix]=cut
  console.log(start,cam)
  for(let t=start;t<end;t++){
   if(pick&&!pick.includes(t))continue
   if(!pick&&pilot&&t%16!==8&&t!==start+4)continue
   const time=start===1013?Math.floor((t-start)*103/112)+697:t-start+ix
   const name='raw/'+cam+'-'+f(time)+'.jpg'
   const data=['qr','choose','task'].includes(cam)?'':read(name,'base64')
   const dest=path+'/'+f(t)+'.jpg'
   if(process.env.RESUME&&existsSync(dest))continue
   write(dest,Buffer.from(await p.evaluate(([t,cut,s])=>window.make(t,cut,s),[t,cut,data]),'base64'))
  }
 }
 }
}finally{await browser.close()}
