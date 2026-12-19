// Compare small luminance patches around the arms. Never leave the current page.
export class ArmMotion {
  reset(){this.frames=[];this.anchor=null;this.rest=null;this.before=null;this.calm=0}
  constructor(){this.reset()}
  measure(gray,width,height,cx,cy,span,now){
    const x=cx*width,y=cy*height,r=span*height
    if(!this.anchor||now-this.frames.at(-1)?.t>460){this.anchor={x,y,r};this.rest=gray}
    const ref=this.frames.find(f=>now-f.t<=285&&now-f.t>=65)
    this.frames=this.frames.filter(f=>now-f.t<285)
    this.frames.push({gray,t:now})
    if(!ref||ref.gray.length!==gray.length)return null
    const anchor=this.anchor
    for(const [k,v] of Object.entries({x,y,r}))anchor[k]+=.08*(v-anchor[k])
    function diff(side,y0,y1,frame,inner=0){
      let sum=0,count=0
      const lo=Math.round(anchor.y+y0*anchor.r),hi=Math.round(anchor.y+y1*anchor.r)
      for(let py=Math.max(0,lo);py<Math.min(hi,height);py++){
        for(let m=1+Math.round(inner*anchor.r);m<anchor.r*.75;m++){
          const px=Math.round(anchor.x)+m*side
          if(px<0||px>=width)continue
          const offset=py*width+px
          sum+=Math.min(100,Math.max(0,Math.abs(gray[offset]-frame[offset])-9))
          count++
        }
      }
      return sum/Math.max(count,1)
    }
    const amount=(side,frame)=>diff(side,-.77,.15,frame)*.35+diff(side,.21,.87,frame,.22)*.65
    const flow=[1,-1].map(side=>amount(side,ref.gray))
    flow.away=[1,-1].map(side=>amount(side,this.rest))
    flow.rise=flow.away.map((value,i)=>value-(this.before?.[i]??0))
    this.before=flow.away
    if(Math.max(...flow)>2.5)this.calm=0
    else if(!this.calm)this.calm=now
    else if(now-this.calm>300){this.rest=gray;this.before=null}
    return flow
  }
}
export function watchVideo(video){
  const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
  const history=new ArmMotion()
  return (cx,cy,span,now)=>{
    const h=160,w=Math.round(h*(video.videoWidth||video.width)/(video.videoHeight||video.height))
    if(w!==ctx.canvas.width||h!==ctx.canvas.height){
      ctx.canvas.width=w;ctx.canvas.height=h;history.reset()
    }
    ctx.drawImage(video,0,0,w,h)
    const rgba=ctx.getImageData(0,0,w,h).data
    const gray=new Uint8Array(w*h)
    for(let i=0;i<gray.length;i++)gray[i]=(rgba[i*4]+2*rgba[i*4+1]+rgba[i*4+2])>>2
    return history.measure(gray,w,h,cx,cy,span,now)
  }
}
