import * as T from 'three'
import {stencils} from './stencils.js'
import {outline,maskSegments} from './facemask.js'
export {outline,homeMask as stencil} from './facemask.js'
import {btn,esc,clamp} from './studioUI.js'
import {play} from './audio.js'
export function iconGrid(){
 return '<div class="pattern-grid">'+stencils.map(({name,points},i)=>btn('pattern:'+i,'','<svg viewBox="-1.15 -1.15 2.3 2.3" aria-hidden="true"><polygon transform="scale(1 -1)" points="'+points.map(p=>p.join(',')).join(' ')+'"/></svg>'+esc(name),'',name)).join('')+'</div>'
}
export function templateMesh(m,p){
 const cv=document.createElement('canvas');cv.width=960;cv.height=720
 const ctx=cv.getContext('2d')
 ctx.setTransform(150,0,0,-150,480,360)
 const path=pts=>{ctx.moveTo(...pts[0]);for(let v of pts)ctx.lineTo(...v);ctx.closePath()}
 ctx.beginPath();p.r.forEach(path);ctx.clip('evenodd')
 ctx.fillStyle='#15485488';ctx.fillRect(-3.2,-2.4,6.4,4.8)
 ctx.lineWidth=.015;ctx.strokeStyle='#efffff27';ctx.beginPath()
 for(let i=-9;i<5;i+=.15){ctx.moveTo(i,-2.4);ctx.lineTo(i+4.8,2.4)}
 ctx.stroke();ctx.beginPath();path(outline(m))
 ctx.globalCompositeOperation='destination-out';ctx.fillStyle='#000';ctx.fill('evenodd')
 ctx.globalCompositeOperation='source-over';ctx.lineJoin='round'
 ctx.lineWidth=.052;ctx.strokeStyle='#fefbe3';ctx.stroke()
 ctx.lineWidth=.023;ctx.strokeStyle='#166961';ctx.setLineDash([.08,.055]);ctx.stroke()
 const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace
 // A cut-to-shape, one-sided overlay stays on its own folded panel.
 const rings=p.r.map(r=>r.map(v=>new T.Vector2(...v)))
 const region=new T.Shape(rings[0])
 region.holes=rings.slice(1).map(r=>new T.Path(r))
 const geom=new T.ShapeGeometry(region)
 const {uv,position}=geom.attributes
 for(let i=0;i<position.count;i++)uv.setXY(i,.5+position.getX(i)/6.4,.5+position.getY(i)/4.8)
 const o=new T.Mesh(geom,new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,side:m.face===1?T.FrontSide:T.BackSide}))
 o.matrixAutoUpdate=false;o.matrix.fromArray(p.m).multiply(new T.Matrix4().makeTranslation(0,0,.034*m.face));return o
}
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export function guideLine(p,points,face,color=0xfffbea,dash=true,segments=false){
 const geo=new T.BufferGeometry().setFromPoints(points.map(([x,y])=>new T.Vector3(x,y,face*.051)))
 const Lines=segments?T.LineSegments:T.Line
 const o=new Lines(geo,dash?new T.LineDashedMaterial({color,dashSize:.1,gapSize:.057}):new T.LineBasicMaterial({color}))
 o.computeLineDistances();o.matrixAutoUpdate=false;o.matrix.fromArray(p.m);return o
}
export function pathFor(pts,close){
 if(pts.length<2)return pts
 return (close&&pts.length>2||pts.length>=4&&length(pts[0],pts.at(-1))<.186)&&length(pts[0],pts.at(-1))>.001?[...pts,pts[0]]:pts
}
export function cuttingRun(p,face,pts,close,masked=!!pts.maskSurface){
 const path=pathFor(pts,close),dist=[0]
 const spans=masked?maskSegments(p.r,path):null
 if(spans){
   for(const [a,b] of spans)dist.push(dist.at(-1)+length(a,b))
 }else for(let j=1;j<path.length;j++)dist.push(dist.at(-1)+length(path[j-1],path[j]))
 return {p,face,path,pts,close,spans,dist,start:performance.now(),duration:clamp(dist.at(-1)*205,1150,4900),sound:-1}
}
export function advanceCut(w){
 const r=w.running,{p,face,path,dist,spans}=r
 if(spans&&(!spans.length||w.part?.id!==p.id||w.mask&&(w.mask.id!==p.id||w.mask.face!==face))){
   w.action('stopcut')
   w.ctx.toast('请把蒙版轮廓移到选中的纸面上')
   return
 }
 let t=clamp((performance.now()-r.start)/r.duration,0,1)
 if(t>=1){
   w.running=null;w.hand.holder.visible=false;w.plan=null;w.mask=null
   w.cut(r.pts,r.close,face);w.refresh();return
 }
 const s=dist.at(-1)*t
 let i=1
 while(i<dist.length-1&&dist[i]<s)i++
 const q=(s-dist[i-1])/(dist[i]-dist[i-1]||1),[a,b]=spans?spans[i-1]:[path[i-1],path[i]]
 const tip=a.map((v,j)=>v+(b[j]-v)*q)
 w.select()
 const cut=spans?[...spans.slice(0,i-1).flat(),a,tip]:[...path.slice(0,i),tip]
 const rest=spans?[tip,b,...spans.slice(i).flat()]:[tip,...path.slice(i)]
 w.marks.add(guideLine(p,cut,face,0x472619,false,!!spans),guideLine(p,rest,face,0xfffbea,true,!!spans))
 const tool=w.hand.holder
 tool.visible=true;tool.position.copy(w.targetScreen(tip,p,face));tool.position.z+=.13
 const v=w.targetScreen(b,p,face).sub(w.targetScreen(a,p,face))
 tool.rotation.z=Math.atan2(-v.x,v.y)
 w.hand.blades.forEach((k,j)=>k.rotation.y=(j?1:-1)*(.105+.092*Math.sin(s*9)))
 const beat=Math.floor(s*1.52)
 if(beat!==r.sound){r.sound=beat;play('cut')}
 const bar=document.getElementById('cutPct')
 if(bar)bar.style.width=(100*t)+'%'
}
