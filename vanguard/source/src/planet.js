// The same map identifiers are used for campaign saves and for the RTS.
import * as T from 'three'
import {day,night,cloud} from './planet-textures.js'

const rad=Math.PI/180,tau=Math.PI*2
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
const delta=x=>Math.atan2(Math.sin(x),Math.cos(x))
const surface=(lon,lat)=>new T.Vector3(Math.cos(lat*rad)*Math.sin(lon*rad),
  Math.sin(lat*rad),Math.cos(lat*rad)*Math.cos(lon*rad))
const friendly='#4ce8ff',hostile='#ff7768',gold='#ffd379'

// This globe has a self-contained display transform. Samples are in the
// source imagery's display encoding, independent of the tactical renderer.
const vertexShader=`
  varying vec3 worldN,localN;
  void main(){
    localN=normal;
    worldN=normalMatrix*normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`
const fragmentShader=`
  uniform sampler2D land,lights,vapour;
  uniform float time;
  varying vec3 worldN,localN;
  const vec3 sun=vec3(-.855,.468,.227);
  void main(){
    vec3 n=normalize(worldN),p=normalize(localN);
    vec2 uv=vec2(atan(p.x,p.z)*.15915494,asin(clamp(p.y,-1.,1.))*.31830989)+.5;
    vec3 map=texture2D(land,uv).rgb;
    vec3 city=texture2D(lights,uv).rgb;
    float sea=smoothstep(.018,.083,map.b-map.r)*smoothstep(.003,.06,map.b-map.g);
    float incidence=dot(n,sun);
    float solar=smoothstep(-.26,.42,incidence);
    float edge=1.-smoothstep(.0,.89,n.z);
    vec2 flow=uv-vec2(.00082*time,0.);
    float clouds=texture2D(vapour,flow).r;
    float shade=texture2D(vapour,flow+vec2(-.0019,.0011)).r;
    float high=texture2D(vapour,flow*1.93+vec2(-.00016*time,.15)).r;
    float wisp=smoothstep(.07,.91,clouds*.89+high*.19);
    vec3 blue=mix(vec3(.013,.081,.18),vec3(.022,.416,.597),clamp(.82*map.g+.69*map.b,0.,1.));
    vec3 terrain=mix(map*vec3(1.05,1.11,1.16),blue,sea*.82);
    vec3 daylight=terrain*(.72+.51*max(0.,incidence));
    float glint=pow(max(0.,dot(n,normalize(sun+vec3(0.,0.,1.)))),44.);
    daylight+=sea*glint*vec3(.33,.46,.53);
    daylight*=1.-.29*shade;
    vec3 dark=vec3(.017,.042,.102)+map*vec3(.044,.062,.099)+city*vec3(.148,.191,.282);
    float lamps=clamp((city.r-.077)*2.3,0.,1.);
    vec3 light=texture2D(lights,uv,2.).rgb;
    dark+=vec3(1.15,.718,.326)*(lamps+.52*smoothstep(.08,.35,light.r));
    vec3 col=mix(dark,daylight,solar);
    vec3 vapourTint=mix(vec3(.091,.172,.25),vec3(.937,.966,1.),solar);
    col=mix(col,vapourTint,wisp*(.28+.45*solar));
    // Geodetic ticks every fifteen degrees, supersampled at the horizon.
    vec2 grid=uv*vec2(24.,12.);
    vec2 g=abs(fract(grid-.5)-.5)/max(fwidth(grid),vec2(.0002));
    col+=vec3(.068,.15,.18)*(1.-smoothstep(.15,1.08,min(g.x,g.y)))*(.39+.28*solar)*smoothstep(.12,.4,n.z);
    float rim=pow(max(.0,1.-n.z),3.3);
    col+=vec3(.082,.284,.51)*edge*(.34+.62*solar);
    col=mix(col,vec3(.125,.628,1.),rim*.71);
    col+=vec3(.36,.63,.82)*pow(1.-clamp(n.z,0.,1.),13.)*(.52+.51*solar);
    gl_FragColor=vec4(col,1.);
  }
`
function stars(){
  const c=document.createElement('canvas')
  c.width=1600;c.height=1024
  const ctx=c.getContext('2d')
  let s=11736
  const rand=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)
  const nebula=(x,y,r,tint)=>{
    const g=ctx.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,tint);g.addColorStop(1,'rgba(0,14,38,0)')
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
  }
  ctx.fillStyle='#020812';ctx.fillRect(0,0,c.width,c.height)
  nebula(910,155,940,'#0b2442')
  nebula(365,850,635,'#092239')
  for(let i=0;i<2800;i++){
    const x=rand()*1600,y=rand()*1024
    const f=rand()**6
    ctx.globalAlpha=.16+f*.74
    if(f>.92)nebula(x,y,6+rand()*7,'#39a5ff70')
    ctx.fillStyle=i%7?'#bee5ff':'#ffefd9'
    const size=.72+f*2
    ctx.fillRect(x,y,size,size)
  }
  const tex=new T.CanvasTexture(c)
  tex.colorSpace=T.SRGBColorSpace
  return tex
}

function circle(ctx,x,y,r,color,fill=false,width=1){
  ctx.beginPath();ctx.arc(x,y,r,0,tau)
  if(fill){ctx.fillStyle=color;ctx.fill()}
  else{ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()}
}
function rounded(ctx,x,y,w,h,r,color,stroke){
  ctx.beginPath()
  if(ctx.roundRect)ctx.roundRect(x,y,w,h,r)
  else ctx.rect(x,y,w,h)
  ctx.fillStyle=color;ctx.fill()
  ctx.lineWidth=1;ctx.strokeStyle=stroke;ctx.stroke()
}

// Labels and pins stay individually selectable when several missions
// occupy the same stretch of coastline or the same point on the globe.
function separatePins(ctx,sites,width,height,small){
  const visible=sites.filter(s=>s.visible)
  const gap=small?18:24
  for(const s of visible){s.anchorX=s.x;s.anchorY=s.y}
  for(let k=0;k<6;k++){
    for(let i=0;i<visible.length;i++)for(let j=0;j<i;j++){
      const a=visible[i],b=visible[j],dx=a.x-b.x,dy=a.y-b.y,r=Math.hypot(dx,dy)
      if(r>=gap)continue
      const offset=(gap-r)*.5
      const x=offset*(r?dx/r:a.side),y=offset*(r?dy/r:0)
      a.x=clamp(a.x+x,8,width-8);b.x=clamp(b.x-x,8,width-8)
      a.y=clamp(a.y+y,8,height-8);b.y=clamp(b.y-y,8,height-8)
    }
  }
  for(const s of visible)if(Math.hypot(s.x-s.anchorX,s.y-s.anchorY)>4){
    ctx.beginPath();ctx.moveTo(s.anchorX,s.anchorY);ctx.lineTo(s.x,s.y)
    ctx.lineWidth=1;ctx.strokeStyle=s.color+'b9';ctx.stroke()
    circle(ctx,s.anchorX,s.anchorY,1.6,'#d5f6ff',true)
  }
}

// Campaign routes are great circles. Markers share the exact sphere rotation
// and hide on the reverse hemisphere. Labels fan out on compact displays.
function campaignOverlay(ctx,width,height,r,q,sites,routes,selected,hover,t,owned,clustered){
  const cx=width*.5,cy=height*.5,small=width<460||height<330
  const v=new T.Vector3()
  const project=(p,point)=>{
    v.copy(point).applyQuaternion(q)
    p.depth=v.z
    p.x=cx+v.x*r;p.y=cy-v.y*r
    p.visible=v.z>.025&&p.x>3&&p.x<width-3&&p.y>3&&p.y<height-3
  }
  ctx.clearRect(0,0,width,height)
  ctx.lineJoin=ctx.lineCap='round'
  ctx.setLineDash([1,5])
  circle(ctx,cx,cy,r+11,'#75d8fa66')
  ctx.setLineDash([])
  for(let i=0;i<72;i++){
    const a=tau*i/72,len=i%6?2.3:6.5
    ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*(r+8),cy+Math.sin(a)*(r+8))
    ctx.lineTo(cx+Math.cos(a)*(r+8+len),cy+Math.sin(a)*(r+8+len))
    ctx.strokeStyle=i%6?'#82d6ff34':'#91eafa91';ctx.lineWidth=1;ctx.stroke()
  }
  for(const s of sites){
    project(s,s.point)
    s.taken=owned.has(s.id)
    s.color=selected===s.id?gold:s.taken?friendly:hostile
    s.rect=null
  }
  for(const route of routes){
    const {a,b,points}=route
    const origin=a.taken||!b.taken?a:b
    const active=a.id===selected||b.id===selected
    const front=a.taken!==b.taken
    const tint=origin.taken?friendly:hostile
    let line=false
    ctx.beginPath()
    for(const p of points){
      project(p,p.position)
      if(p.depth<0){line=false;continue}
      if(!line)ctx.moveTo(p.x,p.y)
      else ctx.lineTo(p.x,p.y)
      line=true
    }
    ctx.lineWidth=active?3.6:2.7;ctx.strokeStyle='#020d1e9e';ctx.stroke()
    if(front||!origin.taken)ctx.setLineDash([4,4])
    ctx.lineDashOffset=(origin===a?-1:1)*t*(front?11:3)
    ctx.lineWidth=active?1.83:1.28;ctx.strokeStyle=(active&&!front?gold:tint)+(active?'ee':'bc');ctx.stroke()
    ctx.setLineDash([])
    if(active||origin.taken){
      const u=(t*.29+a.id*.137)%1
      const p=points[Math.floor((origin===a?u:1-u)*(points.length-1))]
      if(p.depth>0){
        circle(ctx,p.x,p.y,3.3,tint+'55',true)
        circle(ctx,p.x,p.y,1.7,'#e1ffff',true)
      }
    }
  }
  if(clustered)separatePins(ctx,sites,width,height,small)
  const visible=sites.filter(s=>s.visible)
  const fontSize=small?10.5:Math.min(14,Math.max(12,width/68))
  const badgeHeight=small?21:26,lineHeight=badgeHeight+(small?5:9)
  const pad=small?5:12
  ctx.font='600 '+fontSize+'px system-ui, "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.textBaseline='middle'
  for(const side of [-1,1]){
    const group=visible.filter(s=>s.side===side).sort((a,b)=>a.y-b.y)
    if(!group.length)continue
    const total=(group.length-1)*lineHeight
    const mean=group.reduce((sum,s)=>sum+s.y,0)/group.length
    let prev=pad+badgeHeight/2-lineHeight
    for(const [i,s] of group.entries()){
      const textW=ctx.measureText(s.name).width
      const w=Math.ceil(textW)+(small?23:31)
      const desired=mean+(i-(group.length-1)*.5)*lineHeight
      const yy=clamp((desired+s.y)*.5,prev+lineHeight,height-pad-badgeHeight/2-total+i*lineHeight)
      prev=yy
      const fixed=side<0?pad:width-pad-w
      const rim=cx+side*r*.76
      const xx=side<0?Math.max(fixed,Math.min(s.x-32-w,rim-w)):
        Math.min(fixed,Math.max(s.x+32,rim))
      s.rect={x:xx,y:yy-badgeHeight/2,w,h:badgeHeight}
      const end=side===-1?xx+w:xx
      const sel=s.id===selected||s.id===hover
      ctx.beginPath();ctx.moveTo(s.x,s.y)
      ctx.lineTo(end-side*(small?6:11),yy);ctx.lineTo(end,yy)
      ctx.strokeStyle='#010a19aa';ctx.lineWidth=2.8;ctx.stroke()
      ctx.strokeStyle=s.color+(sel?'ff':'b6');ctx.lineWidth=sel?1.6:1;ctx.stroke()
    }
  }
  for(const s of visible){
    const {x,y,color}=s
    const active=s.id===selected,over=s.id===hover
    const size=small?3.1:4.25
    if(s.taken||active){
      const wave=(t*.63+s.id*.21)%1
      ctx.globalAlpha=1-wave
      circle(ctx,x,y,size+2+wave*(active?17:10),color,false,1.4)
      ctx.globalAlpha=1
    }
    const halo=ctx.createRadialGradient(x,y,0,x,y,active?26:16)
    halo.addColorStop(0,color+'c0');halo.addColorStop(1,color+'00')
    circle(ctx,x,y,active?26:16,halo,true)
    circle(ctx,x,y,size+1.5,'#041120',true)
    circle(ctx,x,y,size,color,true)
    if(active||over)circle(ctx,x,y,size+3.6,color,false,1.4)
    circle(ctx,x,y,1.45,'#ffffff',true)
  }
  for(const s of visible){
    const {x,y,w,h}=s.rect,color=s.color
    const active=s.id===selected,over=s.id===hover
    rounded(ctx,x,y,w,h,4,active?'#422e0ff5':over?'#19374cf5':'#041322e8',color+(active||over?'ff':'78'))
    const iconX=x+(small?9:12),iconY=y+h*.5
    if(s.taken){
      ctx.beginPath();ctx.moveTo(iconX-3,iconY);ctx.lineTo(iconX-.5,iconY+2.6);ctx.lineTo(iconX+4,iconY-3.3)
      ctx.strokeStyle=friendly;ctx.lineWidth=1.9;ctx.stroke()
    }else{
      ctx.save();ctx.translate(iconX,iconY);ctx.rotate(Math.PI/4)
      ctx.fillStyle=color;ctx.fillRect(-2.65,-2.65,5.3,5.3)
      ctx.restore()
    }
    ctx.fillStyle=active?'#ffde94':over?'#ffffff':'#dceffa'
    ctx.fillText(s.name,x+(small?16:22),iconY+.4)
  }
}

function flightPaths(sites,edges){
  const find=id=>sites.find(s=>s.id===id)
  return edges.map(([i,j])=>{
    const a=find(i),b=find(j)
    const count=Math.max(18,Math.ceil(a.point.angleTo(b.point)*82))
    const points=Array.from({length:count+1},(_,k)=>({position:a.point.clone().lerp(b.point,k/count).normalize()}))
    return {a,b,points}
  })
}

export function planet(canvas,chapter,selected,owned,onPick){
  let sites,routes,claims,clustered
  const find=id=>sites.find(s=>s.id===id)
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'})
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,3100)
  camera.position.z=1150
  scene.background=stars()
  const images=[],time={value:0}
  function map(data){
    const texture=new T.TextureLoader().load(data)
    texture.wrapS=T.RepeatWrapping
    texture.anisotropy=2
    images.push(texture)
    return {value:texture}
  }
  const earth=new T.Mesh(new T.SphereGeometry(1,128,96),new T.ShaderMaterial({
    uniforms:{land:map(day),lights:map(night),vapour:map(cloud),time},vertexShader,fragmentShader
  }))
  const atmosphere=new T.Mesh(new T.PlaneGeometry(2.5,2.5),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 q;
    void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 q;
    void main(){
      float x=abs(length(q)-1.);
      float sun=clamp(.72+dot(q,vec2(-.44,.32)),.25,1.36);
      vec3 glow=vec3(.027,.22,.58)*exp(-x*23.)+vec3(.124,.38,.6)*exp(-x*122.);
      gl_FragColor=vec4(glow*sun,1.);
    }`
  }))
  atmosphere.position.z=-2
  const overlay=document.createElement('canvas'),ctx=overlay.getContext('2d')
  const layer=new T.CanvasTexture(overlay)
  layer.colorSpace=T.SRGBColorSpace
  layer.minFilter=T.LinearFilter;layer.generateMipmaps=false
  const ui=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
    map:layer,transparent:true,depthWrite:false,depthTest:false
  }))
  ui.renderOrder=10
  scene.add(earth,atmosphere,ui)
  let width=0,height=0,ratio=1,raf,disposed=false,hover=-1,dirty=true
  let lon=30*rad,lat=27*rad,targetLon=lon,targetLat=lat,zoom=1,targetZoom=1
  let last=performance.now(),idle=last,start=last
  const resize=()=>{
    if(disposed)return
    width=Math.max(1,canvas.clientWidth);height=Math.max(1,canvas.clientHeight)
    ratio=Math.min(2,window.devicePixelRatio||1,Math.sqrt(1450000/(width*height)))
    renderer.setPixelRatio(ratio);renderer.setSize(width,height,false)
    overlay.width=Math.round(width*ratio);overlay.height=Math.round(height*ratio)
    ctx.setTransform(ratio,0,0,ratio,0,0)
    ui.scale.set(width,height,1)
    camera.left=-width/2;camera.right=width/2;camera.top=height/2;camera.bottom=-height/2
    camera.position.z=Math.max(1150,height*1.6);camera.far=camera.position.z*3
    camera.updateProjectionMatrix();dirty=true
  }
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize()
  const pointers=new Map()
  const pick=(x,y)=>{
    let best=null,gap=23
    for(const s of sites)if(s.visible){
      const r=s.rect
      if(r&&x>=r.x-3&&x<=r.x+r.w+3&&y>=r.y-2&&y<=r.y+r.h+2)return s
      const dist=Math.hypot(x-s.x,y-s.y)
      if(dist<gap){gap=dist;best=s}
    }
    return best
  }
  const focus=id=>{
    const s=find(id)
    if(!s||disposed)return
    selected=id
    targetLon=s.lon*rad;targetLat=s.lat*rad
    targetZoom=Math.max(targetZoom,1.08)
    idle=performance.now();dirty=true
  }
  // Reuse the same texture cache, WebGL context, observers and input
  // handlers on chapter changes, including on memory-constrained phones.
  const showChapter=(c,id,held)=>{
    if(disposed)return
    selected=id;claims=new Set(held)
    sites=c.sites.map(s=>({...s,point:surface(s.lon,s.lat)}))
    routes=flightPaths(sites,c.edges)
    clustered=sites.some(s=>s.id>=9)
    const [east,north,scale]=id===8?[69,21,1]:c.view
    lon=targetLon=east*rad;lat=targetLat=north*rad
    zoom=targetZoom=scale
    hover=-1;idle=performance.now();dirty=true
  }
  showChapter(chapter,selected,owned)
  const oldTouch=canvas.style.touchAction,oldCursor=canvas.style.cursor
  canvas.style.touchAction='none';canvas.style.cursor='grab'
  const listeners=[]
  const bind=(name,handler)=>{
    listeners.push([name,handler])
    canvas.addEventListener(name,handler,{passive:false})
  }
  const xy=e=>{
    const r=canvas.getBoundingClientRect()
    return {x:(e.clientX-r.left)*width/r.width,y:(e.clientY-r.top)*height/r.height}
  }
  const adjust=f=>{targetZoom=clamp(targetZoom*f,.77,2.52);dirty=true;idle=performance.now()}
  let dragged=false
  bind('pointerdown',e=>{
    if(e.button>0)return
    e.preventDefault();e.stopPropagation()
    canvas.setPointerCapture(e.pointerId)
    const p=xy(e)
    pointers.set(e.pointerId,{...p,down:p})
    dragged=pointers.size>1
    canvas.style.cursor='grabbing'
    targetLat=lat;targetLon=lon
    idle=performance.now()
  })
  bind('pointermove',e=>{
    const p=pointers.get(e.pointerId),q=xy(e)
    if(!p){
      hover=pick(q.x,q.y)?.id??-1
      canvas.style.cursor=hover>=0?'pointer':'grab'
      return
    }
    e.preventDefault();e.stopPropagation()
    if(Math.hypot(q.x-p.down.x,q.y-p.down.y)>4)dragged=true
    if(pointers.size>1){
      const other=[...pointers.values()].find(v=>v!==p)
      const old=Math.hypot(p.x-other.x,p.y-other.y),now=Math.hypot(q.x-other.x,q.y-other.y)
      if(old>3&&now>3)adjust(now/old)
    }else if(dragged){
      const factor=1.19/(Math.min(width,height)*.42*zoom)
      targetLon-=(q.x-p.x)*factor
      targetLat=clamp(targetLat+(q.y-p.y)*factor,-1.53,1.53)
    }
    p.x=q.x;p.y=q.y;dirty=true;idle=performance.now()
  })
  const release=e=>{
    if(!pointers.delete(e.pointerId))return
    if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId)
    if(!pointers.size)canvas.style.cursor='grab'
    if(e.type==='pointerup'&&!dragged){
      const {x,y}=xy(e),s=pick(x,y)
      if(s){focus(s.id);onPick?.(s.id)}
    }
    idle=performance.now()
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])bind(type,release)
  bind('pointerleave',()=>{hover=-1})
  bind('wheel',e=>{
    e.preventDefault();e.stopPropagation()
    adjust(Math.exp(-clamp(e.deltaY,-175,175)*.0018))
  })
  const frame=()=>{
    if(disposed)return
    raf=requestAnimationFrame(frame)
    const now=performance.now()
    if(!dirty&&now-last<28)return
    const dt=clamp((now-last)/1000,.001,.09)
    dirty=false;last=now
    if(!width||!height)return
    time.value=(now-start)/1000
    const drift=!pointers.size&&hover===-1?Math.sin(Math.max(0,now-idle-800)*.00016)*.185:0
    const a=1-Math.exp(-dt*(pointers.size?24:7))
    lon+=delta(targetLon+drift-lon)*a;lat+=(targetLat-lat)*a
    zoom+=(targetZoom-zoom)*a
    const r=Math.min(width,height)*.421*zoom
    earth.scale.setScalar(r)
    atmosphere.scale.setScalar(r)
    earth.rotation.set(lat,-lon,0,'XYZ')
    campaignOverlay(ctx,width,height,r,earth.quaternion,sites,routes,selected,hover,time.value,claims,clustered)
    layer.needsUpdate=true
    renderer.render(scene,camera)
  }
  frame()
  return {
    focus,showChapter,
    dispose(){
      if(disposed)return
      disposed=true;cancelAnimationFrame(raf);observer.disconnect()
      for(const [name,handler] of listeners)canvas.removeEventListener(name,handler)
      for(const id of pointers.keys())if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id)
      canvas.style.touchAction=oldTouch;canvas.style.cursor=oldCursor
      for(const mesh of [earth,atmosphere,ui]){mesh.material.dispose();mesh.geometry.dispose()}
      for(const t of [...images,layer,scene.background])t.dispose()
      renderer.dispose()
    }
  }
}
