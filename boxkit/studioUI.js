import * as T from 'three'
import {ico} from './icons.js'
import {renderer,world} from './world.js'
const paths={
car:'M3 16H2v-5l4-1 3-5h7l3 5 3 1v5h-2m-5 0H9M6 10h13m-7-5v5M8 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0m13 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
drill:'m6 14 8-11 7 5-8 10zM4 19l4-4m-5 6 2-1M11 7l7 5m-5 2 3-4',
axle:'M6 6v12m12 0V6M3 9v6m18-6v6M7 12h10',
rim:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Zm-6 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm-3-3V3m0 12v6m-3-9H3m12 0h6',
motor:'M5 5h12v14H5zm12 4h2v6h-2m2-3h3M2 8h3M2 16h3m4-8v8m4-8v8',
battery:'M2 6h17v12H2zm17 4h3v4h-3M5 12h4m3 0h4m-2-2v4',
switch:'M8 6h8a6 6 0 0 1 0 12H8A6 6 0 0 1 8 6zm0 3a3 3 0 1 1 0 6 3 3 0 1 1 0-6z',
wire:'M4 8V3m4 5V3M2 8h8v1a4 4 0 0 1-8 0zm4 5v3a4 4 0 0 0 8 0V8a4 4 0 0 1 8 0v5',
power:'M12 2v10M7 5a9 9 0 1 0 10 0',
spanner:'M13 11a6 6 0 0 1 7-8l-4 4 2 2 4-4a6 6 0 0 1-7 8L7 21a3 3 0 0 1-4-4z',
mask:'M3 3h18v18H3zM12 8c-5-5-11 2 0 9 11-7 5-14 0-9z',
drive:'M6 4l14 8-14 8z',
pause:'M7 4v16m10-16v16',
gear:'M12 3v3m0 12v3m-9-9h3m12 0h3M6 6l2 2m8 8 2 2M6 18l2-2m8-8 2-2M12 6a6 6 0 1 1-.01 0M12 10a2 2 0 1 1-.01 0',
rubber:'M3 14 14 3q1-1 2 0l5 5q1 1 0 2L10 21H8l-5-5q-1-1 0-2ZM7 10l7 7m-4 4h11',
room:'M2 11L12 3l10 8M5 10v11h14V10M9 21v-7h6v7',
move:'M3 12h18M12 3v18M6 9l-3 3 3 3M18 9l3 3-3 3M9 6l3-3 3 3M9 18l3 3 3-3',
glue:'M9 9V6l3-4 3 4v3m-8 0h10l2 5v7H5v-7ZM9 15h6m-3-2v4',
redo:'M21 9l-5-5m5 5-5 5M21 9H10q-7 0-7 6t7 5h5',
trash:'M4 6h16m-11 0V3h6v3M6 6l1 15h10l1-15m-8 5v6m4-6v6',
copy:'M8 8h12v13H8zM4 16V3h12',
rotate:'M19 9a8 8 0 1 0 .5 6M20 4v6h-6',
flip:'M12 3v18M9 6L3 16h6ZM15 6l6 10h-6Z',
plus:'M4 12h16M12 4v16',minus:'M4 12h16',
camera:'M2 7h5l2-3h6l2 3h5v13H2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
moon:'M20 15A9 9 0 0 1 9 3c-3 7 5 15 11 12Z',
leaf:'M20 3Q2 4 5 18q16 6 15-15M3 21 15 9',
ruler:'M3 15 16 2l6 6-13 13Zm3-3 3 3m0-6 2 2m1-5 3 3',
view:'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5M8 12h8m-4-4v8',
up:'M12 20V4M5 11l7-7 7 7',down:'M12 4v16m-7-7 7 7 7-7'
}
export function glyph(n){
 return paths[n]?'<svg aria-hidden="true" viewBox="0 0 24 24" class="ic" fill="none" stroke="currentColor" stroke-width="2.12" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[n]+'"/></svg>':ico(n)
}
export const $=s=>document.getElementById(s)
export const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
export const btn=(op,icon,text='',cls='',title='',off=false)=>'<button data-x="'+op+'" class="'+cls+'" '+(title?'title="'+title+'" aria-label="'+title+'"':'')+(off?' disabled':'')+'>'+(icon?glyph(icon):'')+text+'</button>'
export const card=(title,inner)=>'<section class="paper xcard"><span class="tape"></span><h2>'+title+'</h2>'+inner+'</section>'
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export const portrait=()=>innerWidth/innerHeight<1.04
export const read=(key,initial)=>{try{return JSON.parse(localStorage.getItem(key))??initial}catch{return initial}}
export const write=(key,obj)=>{try{localStorage.setItem(key,JSON.stringify(obj));return true}catch{return false}}
export const canvas=()=>$('stage')
export const ndc=e=>new T.Vector2(e.clientX*2/innerWidth-1,1-e.clientY*2/innerHeight)
export const ray=(e,camera)=>{const r=new T.Raycaster();r.setFromCamera(ndc(e),camera);return r}
export const camera=()=>{let c=new T.OrthographicCamera(-1,1,1,-1,.01,180);c.position.z=30;return c}
export function framing(cam,b,area,scale=1){
 const w=innerWidth,h=innerHeight,d=Math.min(area.w/b[0],area.h/b[1])*scale
 const cx=(area.x+area.w/2-w*.5)/d,cy=(area.y+area.h/2-h*.5)/d
 Object.assign(cam,{left:-w/2/d-cx,right:w/2/d-cx,top:h/2/d+cy,bottom:-h/2/d+cy})
 cam.updateProjectionMatrix();cam.updateMatrixWorld();return d
}
export function litScene(span=9){
 const scene=new T.Scene();scene.environment=world.environment;scene.environmentIntensity=.19
 const sun=new T.DirectionalLight(0xfff3e0,2.06);sun.position.set(-4,8,11)
 const sky=new T.HemisphereLight(0xfff9ed,0xf4cdbd,1.18)
 const rim=new T.DirectionalLight(0xfffbf2,.78);rim.position.set(3,5,-4)
 sun.castShadow=true
 sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.00028;sun.shadow.normalBias=.008
 Object.assign(sun.shadow.camera,{top:span,bottom:-span,left:-span,right:span,near:.15,far:50})
 sun.shadow.camera.updateProjectionMatrix();scene.add(sun,rim,sky)
 return {scene,sun,rim,sky}
}
export function saveView(scene,cam,name,background='#f7dbc0'){
 const old=scene.background
 scene.background=new T.Color(background)
 renderer.render(scene,cam)
 const link=document.createElement('a');link.href=canvas().toDataURL();link.download=name+'.png';link.click()
 scene.background=old;renderer.render(scene,cam)
}
export class History{
 constructor(limit=45){this.undo=[];this.redo=[];this.limit=limit}
 put(frame){this.undo.push(structuredClone(frame));if(this.undo.length>this.limit)this.undo.shift();this.redo=[]}
 step(dir,now){let a=this[dir],b=this[dir==='undo'?'redo':'undo'];if(!a.length)return null;b.push(structuredClone(now));return a.pop()}
 controls(){return btn('undo','undo','','','撤销',!this.undo.length)+btn('redo','redo','','','重做',!this.redo.length)}
}
