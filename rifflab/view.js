/* Drawing uses CSS-pixel coordinates. The unstrung photo and fingerboard
   are cached separately from the moving strings and practice markers. */
(() => {
'use strict'
const $ = id => document.getElementById(id)
const tuning=['e','B','G','D','A','E'], keys=['A','S','D','J','K','L']
const amber='#ff702e', mint='#63dfb0', font='"Segoe UI","Microsoft YaHei UI",sans-serif'
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
function size(canvas,w=canvas.clientWidth,h=canvas.clientHeight){
  const k=Math.min(devicePixelRatio||1,3)
  if(canvas.width!==Math.round(w*k)) canvas.width=Math.round(w*k)
  if(canvas.height!==Math.round(h*k)) canvas.height=Math.round(h*k)
  const c=canvas.getContext('2d')
  c.setTransform(k,0,0,k,0,0)
  c.textBaseline='middle'; c.textAlign='center'
  c.clearRect(0,0,w,h)
  return c
}
function rect(c,x,y,w,h,r,color) {
  c.fillStyle=color; c.beginPath(); c.roundRect(x,y,w,h,r); c.fill()
}
function label(c,t,x,y,color='#eee',sz=14,weight=600) {
  c.fillStyle=color;c.font=weight+' '+sz+'px '+font;c.fillText(t,x,y)
}
function circle(c,x,y,r,color) {
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
function line(c,x,y,X,Y,color,w=1) {
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
}
function grad(c,x,y,x1,y1,colors){
  const g=c.createLinearGradient(x,y,x1,y1)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  return g
}
function keycap(c,k,x,y,h,on){
  const w=h+4
  rect(c,x-w/2,y-h/2,w,h,5,on?'#ff985b':'#4b4c53')
  rect(c,x-w/2+1,y-h/2+1,w-2,h-2,4,on?'#ff702e':'#2c2d32')
  label(c,k,x,y+.2,on?'#fff':'#e3e3e8',h<20?11:13,600)
}
class GuitarView{
  constructor(){
    this.body = new Image()
    this.body.onload=()=>{this.cacheKey='';this.dirty=true}
    this.body.src='assets/body.png'
    this.background=document.createElement('canvas')
    this.strikes=Array(6).fill(null)
    this.dirty=true
    const watch=new ResizeObserver(()=>this.dirty=true)
    for (const id of ['board','staff','waveform'])watch.observe($(id))
    this.waveHover=-1
  }
  strike(s,f,hit=false){
    this.strikes[s]={t:performance.now(),s,f,hit}
    this.dirty=true
  }
  draw(a,now=performance.now()){
    this.dirty=false
    this.staff(a,now)
    this.board(a,now)
    this.wave(a)
  }
  staff(a,now){
    const el=$('staff'),w=el.clientWidth,h=el.clientHeight,c=size(el)
    const small=w<680, left=small?60:92
    const top=clamp(h*.236,35,62), row=(h-top-clamp(h*.112,18,42))/5
    const low=top+5*row,head=left+clamp((w-left)*.112,36,185)
    const nh=clamp(row*.86,17,small?22:27),nw=Math.round(nh*(small?1.08:1.28))
    const dx=clamp((w-head-28)/12,(nw+6)*(a.song.id==='ember'?3:2),136)
    const pos=a.beat, X=b=>head+(b-pos)*dx
    const end=pos+(w-head)/dx, start=pos-(head-left)/dx
    const hasTarget=a.mode!=='free', active=hasTarget?a.target:null
    const y0=top-nh*.65
    const y1=low+nh*.65
    this.tab={w,h,head,left,top,row,dx,pos,nw,targets:[]}
    c.save();c.beginPath();c.rect(left,0,w-left,h);c.clip()
    c.fillStyle=grad(c,0,0,0,h,['#1c1d21','#1a1b1f','#191a1e']);c.fillRect(left,0,w-left,h)
    // Beat divisions and chord changes are locked to the audio clock.
    for(let b=Math.max(0,Math.ceil(start));b<=Math.min(end,a.total);b++){
      const x=Math.round(X(b))+.5
      if(b%4===0){
        line(c,x,top-9,x,low+9,'#484951',1.25)
      }else{
        c.setLineDash([3,5]);line(c,x,top-6,x,low+6,'#ffffff15');c.setLineDash([])
        circle(c,x,Math.max(14,top*.39),1.75,'#585960')
      }
    }
    for(let i=0;i<6;i++){
      const y=Math.round(top+row*i)+.5
      line(c,left,y,w,y,'#515259',.83+i*.135)
    }
    c.fillStyle='#0c0d113d';c.fillRect(left,0,head-left,h)
    const xbar=Math.round(head)+.5
    const glow=c.createLinearGradient(head-31,0,head+31,0)
    glow.addColorStop(0,'#ff702e00');glow.addColorStop(.5,'#ff702e24');glow.addColorStop(1,'#ff702e00')
    c.fillStyle=glow;c.fillRect(head-31,y0-3,62,y1-y0+6)
    c.shadowColor='#ff712ead';c.shadowBlur=10
    line(c,xbar,y0,xbar,y1,amber,2.4)
    c.beginPath();c.moveTo(head-6,y0-2);c.lineTo(head+6,y0-2);c.lineTo(head,y0+5);c.closePath();c.fillStyle=amber;c.fill()
    c.shadowBlur=0
    for(const chord of a.song.chords){
      if(chord.beat<start-.4)continue
      if(chord.beat>end+.4)break
      const x=X(chord.beat), current=pos>=chord.beat && pos<chord.beat+4
      label(c,chord.name,x,Math.max(12,top*.38),current?'#ff894e':'#d2d2da',small?13:16,650)
    }
    for(const n of a.song.notes){
      if(n.beat+n.d<start-.4)continue
      if(n.beat>end+.4)break
      const x=X(n.beat),y=top+n.s*row
      const past=n.beat<pos-.04
      const current=n===active&&n.beat-pos<.28
      const status=a.marks.get(n)
      const color=status==='hit'?mint:status==='miss'?'#a3625a':current?amber:past?'#575861':'#e2e3e9'
      if(n.d*dx>nw+11){
        const len=Math.max(nw*.5,n.d*dx-13)
        c.fillStyle=grad(c,x,y,x+len,y,[current?'#ff8749ba':past?'#787a8433':'#a7a9b560',current?'#ff712e2b':'#a2a5b015'])
        c.beginPath();c.roundRect(x,y-3,len,6,3);c.fill()
      }
      if(current&&!status){c.shadowColor='#ff672694';c.shadowBlur=18}
      rect(c,x-nw/2,y-nh/2+1.5,nw,nh,6,'#0006')
      rect(c,x-nw/2,y-nh/2,nw,nh,6,color);c.shadowBlur=0
      label(c,n.f,x,y+.3,current&&!status?'white':'#15161a',clamp(nh*.665,12,17),750)
      this.tab.targets.push({x,y,n})
    }
    c.fillStyle=grad(c,w-28,0,w,0,['#191a1e00','#191a1eb8']);c.fillRect(w-28,0,28,h)
    c.restore()
    const cap=clamp(row*.79,16,24)
    for(let s=0;s<6;s++){
      const y=top+s*row, highlight=s===active?.s || now-(this.strikes[s]?.t||-300)<190
      keycap(c,keys[s],small?19:37,y,cap,highlight)
      label(c,tuning[s],small?46:72,y,highlight?'#ff884c':'#b9bac3',small?12:15,650)
    }
  }
  board(a,now){
    const el=$('board'),w=el.clientWidth,h=el.clientHeight,c=size(el), small=w<680
    const cap=small?26:42, nut=small?51:Math.min(110,w*.086)
    const bodyW=w<680?0:Math.min(w*.412,h*2.16,660)
    const right=w-bodyW*.421, end=right-6
    const row=(h-$('tone').parentElement.offsetHeight-(small?27:36))/6
    const top=$('tone').parentElement.offsetHeight+row*.5, y0=top-.5*row, y1=y0+6*row
    const edges=Array.from({length:13},(_,i)=>nut+(end-nut)*(1-2**(-i/15))/(1-2**(-12/15)))
    const X=f=> f ? (edges[f]+edges[f-1])*.5 : (nut+cap)*.5
    this.neck={top,y0,y1,w,cap,nut,edges,row,right,X}
    const k=[w,h,devicePixelRatio].join(',')
    if(k!==this.cacheKey){
      this.cacheKey=k
      const g=size(this.background,w,h)
      const img=this.body,ready=img.complete&&img.naturalWidth
      const neckHeight=y1-y0
      // Extend the photo horizontally with samples of the actual fingerboard wood.
      if(ready&&bodyW){
        const cy=y0+neckHeight/2, bodyH=row*5/.311
        g.drawImage(img,0,0,img.width,img.height,w-bodyW,cy-.492*bodyH,bodyW,bodyH)
      }
      g.shadowColor='#000a';g.shadowBlur=18;g.shadowOffsetY=6
      rect(g,-10,y0,right+10,neckHeight,6,'#190f0a')
      g.shadowBlur=0;g.shadowOffsetY=0
      g.save();g.beginPath();g.roundRect(-10,y0,right+10,neckHeight,6);g.clip()
      if(ready){
        for(let i=0;i<=12;i++){
          const x=i?edges[i-1]:0, wid=edges[i]-x+7
          const src=[34,177,304,426,551][i%5]
          g.drawImage(img,src,443,87,370,x,y0,wid,neckHeight)
        }
      }
      g.fillStyle=grad(g,0,y0,0,y1,['#4e321d4f','#5d44351a','#0805033a','#29140055','#08050370'])
      g.fillRect(0,y0,right,neckHeight)
      for(let i=0;i<4;i++){
        line(g,0,y0+i,right,y0+i,['#e7c299','#89684e','#483223','#1d140c'][i])
        line(g,0,y1-i,right,y1-i,['#37281c','#b09174','#614733','#100909'][i])
      }
      g.fillStyle=grad(g,0,0,nut,0,['#101115','#17181ae6','#160f0e9e'])
      g.fillRect(0,y0,nut,neckHeight)
      for(const [f,x] of edges.entries()){
        const fw=f ? small?2.4:5.2 : small?6:11
        g.shadowColor='#000';g.shadowBlur=3;g.shadowOffsetX=1.7
        rect(g,x-fw*.5,y0+1,fw,neckHeight-2,1,grad(g,x-fw*.5,0,x+fw*.5,0,
            f?['#58524f','#cdc6bf','#fffcf5','#a59e96','#484441']:['#887867','#f4e5cd','#f8ecd9','#e7d5ba','#88796b']))
        g.shadowBlur=0;g.shadowOffsetX=0
        if(f && !small) {
          rect(g,x-fw*.42,y0+2,fw*.84,3,1,'#fff9')
          rect(g,x-fw*.42,y1-5,fw*.84,3,1,'#4a494683')
        }
      }
      for(const f of [3,5,7,9,12]){
        for(const yy of f===12?[1.5,3.5]:[2.5]){
          const x=X(f),y=top+row*yy,r=clamp(row*.27,4.6,9.5)
          circle(g,x,y,r+1,'#130c09')
          circle(g,x,y,r,grad(g,x-r,y-r,x+r,y+r,['#c8b9a7','#e6e5dc','#b4afa6','#ded8c9','#ada497']))
        }
      }
      g.restore()
      for(let i=0;i<=12;i++){
        const metallic=bodyW&&i>10
        if(metallic){
          const y=y1+(h-y1)/2-1
          rect(g,X(i)-13,y-10,26,20,6,'#110d0bbe')
        }
        label(g,i,X(i),y1+(h-y1)/2-1,metallic?'#f8f3e9':[3,5,7,9,12].includes(i)?'#e0e1e6':'#a3a3ac',small?11:13,550)
      }
    }
    c.drawImage(this.background,0,0,w,h)
    if(a.meter&&w>710){
      const width=Math.min(180,w*.14),x=w*.424-width*.5
      const columns=Math.floor(width/4),stride=Math.floor(128/columns)
      for(let i=0;i<columns;i++){
        const level=a.meter[i*stride]/255, v=level**2
        if(v<.02)continue
        const amp=v*y0*.64+1
        c.globalAlpha=.48+.5*v
        rect(c,x+4*i,(y0-amp)*.5,2.5,amp,1.25,'#ff8041')
      }
      c.globalAlpha=1
    }
    const active=a.mode==='free'?null:a.target
    for(let s=0;s<6;s++){
      const y=top+row*s, width=[1,1.32,1.6,2.1,2.55,3.25][s]*(small?.88:1)
      const p=this.strikes[s],age=p?now-p.t:9999
      const vibrate=age<650, amp=vibrate?Math.exp(-age/189)*7:0
      if(vibrate)this.dirty=true
      const path=new Path2D(),stop=p?Math.max(nut,edges[p.f]):nut
      path.moveTo(0,y);path.lineTo(stop,y)
      if(vibrate){
        for(let x=stop+3;x<w;x+=3){
          const z=(x-stop)/(w-stop)
          path.lineTo(x,y+amp*Math.sin(z*Math.PI)*(.72*Math.sin(age*.07)+.3*Math.sin(age*.09+z*14)))
        }
      }
      path.lineTo(w,y)
      function stroke(d,W,color){c.save();c.translate(0,d);c.lineWidth=W;c.strokeStyle=color;c.stroke(path);c.restore()}
      stroke(1.6,width+1.5,'#070303a9')
      stroke(0,width+.9,'#524c46')
      stroke(0,width,'#9d988f')
      stroke(-width*.22,width*.42+.45,'#e5e3d9')
      if(s>=3&&!small){
        c.setLineDash([.45,1.25]);stroke(0,width,'#221d173c');c.setLineDash([])
      }
      if(active?.s===s||vibrate){
        c.shadowColor=amber;c.shadowBlur=8
        stroke(0,width+.65,vibrate&&p.hit?mint:'#ff883f')
        stroke(-.38,.8,'#ffe4b3')
        c.shadowBlur=0
      }
      if(!small) keycap(c,keys[s],30,y,clamp(row*.78,16,23),active?.s===s||age<200)
      else keycap(c,keys[s],13,y,16,active?.s===s||age<200)
    }
    const marker=(s,f,color,n,outline=false)=>{
      const x=X(f),y=top+s*row,r=clamp(row*.55,small?8:11,small?Math.max(8,(w-34)/31):19)
      c.shadowColor=color;c.shadowBlur=17
      circle(c,x,y,r+1.8,outline?color:'#fff2df');c.shadowBlur=0
      circle(c,x,y,r,outline?'#34271c':color)
      label(c,n,x,y,outline?color:'white',Math.max(12,r*1.07),720)
    }
    if(this.hover)marker(this.hover.s,this.hover.f,'#ffc499',this.hover.f,true)
    if(active)marker(active.s,active.f,amber,active.f)
    for(const p of this.strikes){
      if(!p||now-p.t>280)continue
      c.globalAlpha=Math.min(1,(280-now+p.t)/90)
      marker(p.s,p.f,p.hit?'#22b784':amber,p.f)
      c.globalAlpha=1
    }
  }
  wave(a){
    const el=$('waveform'),w=el.clientWidth,h=el.clientHeight,c=size(el)
    const peaks=a.song.peaks||window.guitarPeaks[a.song.id]
    const n=Math.floor(w/(w<520?3:4)),step=w/n,at=a.beat/a.total*w
    if(a.loop){
      const from=a.loop[0]/a.total*w,end=a.loop[1]/a.total*w
      rect(c,from,0,end-from,h,2,'#ff702e23')
      for(const x of [from,end])line(c,x,0,x,h,amber,1.4)
    }
    for(let i=0;i<n;i++){
      const x=(i+.5)*step
      const start=Math.floor(i*peaks.length/n),end=Math.floor((i+1)*peaks.length/n)
      let sum=0
      for(let j=start;j<end;j++)sum+=peaks[j]
      const height=Math.max(2,h*clamp(.04+.55*(sum/(end-start||1))+.69*peaks[start],0,.92))
      rect(c,x-step*.31,(h-height)/2,step*.62,height,1.25,x<=at?amber:x<=this.waveHover?'#9b9da8':'#5b5d66')
    }
    line(c,Math.max(1,at),0,Math.max(1,at),h,amber,2.2)
    if(this.waveHover>=0)line(c,this.waveHover,0,this.waveHover,h,'#eee',1.4)
  }
}
window.GuitarView=GuitarView
})()
