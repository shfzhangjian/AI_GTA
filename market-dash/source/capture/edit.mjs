import {chromium} from 'playwright'
import {mkdirSync,readFileSync,writeFileSync,copyFileSync,linkSync,existsSync,unlinkSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const long=process.argv.includes('--promo')
const work=long?'capture/promoFrames':'capture/frames'
const clips=long?[['frames',0,41],['intro',5,163],['frames',41,541],['intro',173,315],['frames',541,1050]]:[["solo",0,41],["solo",43,91],["solo",94,228],["solo",268,354],["solo",413,503],["solo",524,596],["solo",765,835],["staff",0,39],["staff",77,166],["staff",299,365],["staff",565,638],["staff",735,816],["solo",860,1021]]
// Short, punchy inserts. All source material was captured from the rendered app.
const titles=long?[[41,124,'楼层、货架、价格','你来定'],[126,199,'发清单','还能限预算'],[702,826,'同机四人','分屏开抢！']]:[
 [102,159,'先抢特卖','红苹果  ¥3.9'],
 [171,221,'急转弯！','苹果滚了'],
 [320,395,'上二楼','拿蛋糕'],
 [419,471,'已经买齐','还得去结账！'],
 [585,666,'双人捣乱','理货员改价'],
 [672,730,'红苹果','怎么换成了蜜橘？'],
 [736,806,'有人排队','换台！'],
 [815,878,'只买了一个','怎么扫了两次？'],
 [890,951,'送到收银台','确认结账']
]
const browser=await chromium.launch({channel:'chrome',headless:true})
const p=await browser.newPage()
mkdirSync(work,{recursive:true})
const mark=[]
let tick=0
try{
 await p.evaluate(()=>{
   window.out=document.createElement('canvas');out.width=1920;out.height=1080
   window.c=out.getContext('2d',{alpha:false});c.imageSmoothingQuality='high'
 })
 for(const [source,start,end] of clips){
  console.log(tick,source,start,end)
  mark.push({frame:tick,source,start,end})
  for(let i=start;i<end;i++,tick++){
    const name='capture/'+source+'/'+String(i).padStart(4,'0')+'.jpg'
    const dst=work+'/'+String(tick).padStart(4,'0')+'.jpg'
    const title=titles.find(([a,b])=>tick>=a&&tick<b)
    if(existsSync(dst))unlinkSync(dst)
    if(!title){linkSync(name,dst);continue}
    const frame=await p.evaluate(async ([base64,frame,[inT,outT,l,r],long])=>{
      const img=new Image()
      img.src='data:image/jpeg;base64,'+base64
      await img.decode()
      const progress=(frame-inT)/(outT-inT)
      const ease=k=>k*k*(3-2*k)
      const zoom=long?0:frame>=171&&frame<221?.26:frame>=815&&frame<878?.36:0
      const z=1+zoom*ease(Math.min(1,progress*4))
      const cx=frame>=815&&frame<878?425:960,cy=frame>=171&&frame<221?710:540
      c.save();c.translate(cx,cy);c.scale(z,z);c.translate(-cx,-cy)
      c.drawImage(img,0,0);c.restore()
      const scale=(progress<.14?.72+.28*ease(progress/.14):1)+.05*Math.exp(-Math.pow((progress-.14)/.08,2))
      c.save();c.translate(960,long?(frame<200?74:533):175);c.rotate(-.031);c.scale(scale,scale)
      c.globalAlpha=Math.max(0,Math.min(1,(frame-inT+1)/4,(outT-frame)/5))
      c.font='1000 62px "PingFang SC",sans-serif';c.textBaseline='middle';c.lineJoin='round'
      const width=c.measureText(l).width+c.measureText(r).width+19
      function word(str,x,color){
        for(const [thick,outline,y] of [[20,'#fff4cd',5],[15,'#104437',5],[14,'#104437',0],[2,color,0]]){
          c.lineWidth=thick;c.strokeStyle=outline;c.strokeText(str,x,y)
        }
        c.fillStyle=color;c.fillText(str,x,0)
      }
      word(l,-width/2,'#fff8e2');word(r,-width/2+c.measureText(l).width+19,'#ffda44')
      c.restore();return out.toDataURL('image/jpeg',.964).split(',')[1]
    },[readFileSync(name,'base64'),tick,title,long])
    writeFileSync(dst,Buffer.from(frame,'base64'))
  }
 }
 if(tick!==(long?1350:1050))throw Error('bad edit')
 writeFileSync(long?'capture/promo.json':'capture/timeline.json',JSON.stringify({fps:30,frames:tick,cuts:mark,titles},null,2))
}finally{await browser.close()}
