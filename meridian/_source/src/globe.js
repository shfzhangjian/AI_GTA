import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {publicBase} from './assets.js'
const rad = Math.PI/180
const clamp = T.MathUtils.clamp
const loader = new GLTFLoader()
const locale = n=>n.toFixed(1).replace('-','')
const coords = (x,y)=>locale(y)+'° '+(y<0?'S':'N')+'　'+locale(x)+'° '+(x<0?'W':'E')
const geo = (lon,lat)=>new T.Vector3(Math.sin(lon*rad)*Math.cos(lat*rad), Math.sin(lat*rad), Math.cos(lon*rad)*Math.cos(lat*rad))
const vertexShader = `
varying vec2 vUv;
varying vec3 n;
void main(){
 vUv=uv; n=normalize(normalMatrix*normal);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const fragmentShader = `
varying vec2 vUv;
varying vec3 n;
uniform sampler2D day, night, clouds, water, normalTex, chart;
uniform float drift;
uniform bool tactical;
void main(){
 vec3 p=normalize(n);
 float view=max(0.,p.z);
 vec3 sun=normalize(vec3(-.87,.59,.035));
 vec3 rgb=texture2D(day,vUv).rgb;
 float wet=texture2D(water,vUv).r;
 vec3 norm=texture2D(normalTex,vUv).xyz*2.-1.;
 float light=dot(p,sun);
 float slope=clamp(dot(norm.xy,vec2(-1.2,1.1)),-.6,.56);
 float cloudsA=texture2D(clouds,vUv+vec2(drift,0.)).r;
 float cloudsB=texture2D(clouds,vUv+vec2(drift+.0015,-.001)).r;
 vec3 lamps=texture2D(night,vUv).rgb;
 vec4 line=texture2D(chart,vUv);
 float dayMix=smoothstep(-.44,.61,light);
 vec3 land=rgb*vec3(.73,.87,1.02)+vec3(.036,.059,.082);
 land*=1.+slope*.97;
 vec3 sea=vec3(.014,.093,.16)+rgb*vec3(.14,.56,.68);
 float spec=pow(max(0.,dot(p,normalize(sun+vec3(0.,0.,1.)))),20.);
 sea+=vec3(.06,.21,.32)*spec;
 vec3 lit=mix(land,sea,wet);
 vec3 low=mix(vec3(.036,.086,.13)+rgb*.13,vec3(.012,.043,.095),wet);
 vec3 col=mix(low,lit,dayMix);
 col+=lamps*vec3(1.64,1.35,.82)*(.06+1.35*(1.-dayMix));
 col*=1.-cloudsB*.26;
 col+=vec3(.73,.85,1.)*cloudsA*(.14+.48*dayMix);
 if(tactical) col=col*.60+vec3(.02,.08,.13);
 col=mix(col,line.rgb,line.a);
 float rim=1.-view;
 col+=vec3(.08,.32,.67)*pow(rim,3.6)*(.53+dayMix);
 col+=vec3(.32,.63,1.)*pow(rim,10.)*(.25+dayMix);
 gl_FragColor=vec4(col,1.);
}`
function borderCanvas(world){
 const canvas=document.createElement('canvas')
 canvas.width=4096;canvas.height=2048
 const g=canvas.getContext('2d')
 const tex=new T.CanvasTexture(canvas)
 const path=lines=>{
  let p=new Path2D()
  for(const ring of lines){
   let last=-1000
   for(const [x,y] of ring){
    p[Math.abs(last-x)>180?'moveTo':'lineTo']((180+x)/360*canvas.width,(90-y)/180*canvas.height)
    last=x
   }
  }
  return p
 }
 const all=path(world.lines)
 return {tex,draw(country,tactical){
   g.clearRect(0,0,4096,2048)
   g.lineJoin='round'
   if(tactical){
    g.strokeStyle='#75d4fa40';g.lineWidth=1
    g.beginPath()
    for(let i=0;i<=36;i++){
      g.moveTo(i*4096/36,0);g.lineTo(i*4096/36,2048)
      g.moveTo(0,i*4096/36);g.lineTo(4096,i*4096/36)
    }
    g.stroke()
   }
   g.strokeStyle=tactical?'#a5ecffb5':'#cef1ff70';g.lineWidth=tactical?2:1.35;g.stroke(all)
   const p=path(country.outline||[])
   g.fillStyle='#f6b24a31';g.fill(p)
   g.shadowColor='#ff9225';g.shadowBlur=9;g.strokeStyle='#ffda84';g.lineWidth=3.6;g.stroke(p)
   g.shadowBlur=0;tex.needsUpdate=true
 }}
}
function makeOrbit(tilt,aspect,distance,color){
 const q=new T.Quaternion().setFromEuler(new T.Euler(Math.acos(aspect),0,tilt,'ZXY'))
 const point=t=>new T.Vector3(Math.cos(t)*distance,Math.sin(t)*distance,0).applyQuaternion(q)
 const geometry=new T.BufferGeometry().setFromPoints(Array.from({length:400},(_,i)=>point(i*Math.PI/200)))
 const ring=new T.LineLoop(geometry,new T.LineBasicMaterial({color,transparent:true,opacity:.43}))
 return {ring,point}
}
function inside(x,y,r){
 let ok=false
 for(let i=0,j=r.length-1;i<r.length;j=i++){
  const [a,b]=r[i], [c,d]=r[j]
  if((b>y)!=(d>y)&&x<(c-a)*(y-b)/(d-b)+a)ok=!ok
 }
 return ok
}
export async function createGlobe(stage,pins,world,onSelect){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})
 const canvas=renderer.domElement
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
 stage.append(canvas)
 const scene=new T.Scene(), camera=new T.OrthographicCamera(0,1,1,0,.1,30000)
 camera.position.z=10000
 const root=new T.Group(), globe=new T.Group()
 scene.add(root);root.add(globe)
 const loader2=new T.TextureLoader()
 const [day,night,clouds,water,normalTex,sat]=await Promise.all([
   ...['day.jpg','night.jpg','clouds.jpg','water.png','normal.jpg'].map(name=>loader2.loadAsync(publicBase+'geo/'+name)),
   loader.loadAsync(publicBase+'models/satellite.glb').then(a=>a.scene)
 ])
 const chart=borderCanvas(world)
 const uniforms={}
 for(const [k,v] of Object.entries({day,night,clouds,water,normalTex,chart:chart.tex,drift:0,tactical:false}))uniforms[k]={value:v}
 const ball=new T.Mesh(new T.SphereGeometry(1,160,96),new T.ShaderMaterial({uniforms,vertexShader,fragmentShader}))
 ball.rotation.y=-Math.PI/2;globe.add(ball)
 const sky=new T.Mesh(new T.SphereGeometry(1.135,128,90),new T.ShaderMaterial({
  vertexShader,fragmentShader:`
   varying vec3 n;
   void main(){
     float r=length(normalize(n).xy)*1.135;
     float amount=max(0.,r-1.);
     float bright=.68-.36*n.x+.34*n.y;
     vec3 color=vec3(.09,.43,.99)*exp(-amount*30.)+vec3(.38,.73,1.)*exp(-amount*100.);
     gl_FragColor=vec4(color*bright/exp(-amount*23.),exp(-amount*23.));
   }`,side:T.BackSide,transparent:true,depthWrite:false}))
 root.add(sky)
 const key=new T.DirectionalLight(0xfff6d9,3.15);key.position.set(-2,5,3)
 scene.add(key,new T.HemisphereLight(0xeaedff,0x203458,1.55))
 const orbits=[makeOrbit(-.45,.39,1.29,0xa2d5fa),makeOrbit(.61,.47,1.22,0x8dc6f3),makeOrbit(1.83,.5,1.39,0xf9c874)]
 for(const {ring} of orbits) root.add(ring)
 root.add(sat);sat.rotation.set(-.73,.26,-.48)
 const fleet=[sat.clone(),sat.clone()]
 root.add(...fleet)
 const dot=new T.Mesh(new T.SphereGeometry(.009,12,8),new T.MeshBasicMaterial({color:0xb5eeff}))
 root.add(dot)
 let W,H,x,y,base,zoom=1,tZoom=1,lon=110,lat=32,toLon=110,toLat=32,targets=[],country,selected,mode='world',cityScene,hidden=false,extra=false
 function resize(){
  W=stage.clientWidth;H=stage.clientHeight
  const small=W<=760
  const right=small?0:(document.querySelector('#dossier').offsetWidth+Math.max(W*.022,18))
  x=small?W*.5:(W-right+84)/2
  y=H*(small?.381:.512)
  base=small?Math.min(W*.435,H*.235):Math.min((W-right-98)*.435,H*.393)
  renderer.setSize(W,H)
  camera.right=W;camera.top=H;camera.updateProjectionMatrix()
  root.position.set(x,H-y,0)
  cityScene?.resize(W,H,x,y)
 }
 window.addEventListener('resize',resize);resize()
 const focus=(c,index=0,overview=false)=>{
   selected=index;country=c
   const city=c.cities[index]
   const target=overview&&c.id==='CHN'?[110,32]:[city.lon,city.lat]
   toLon=lon+T.MathUtils.euclideanModulo(target[0]-lon+180,360)-180
   toLat=target[1]
   chart.draw(c,mode==='orbit')
   pins.replaceChildren();targets=[]
   const mark=(o,i)=>{
    const loc=o.cities[i], capital=i===0,own=c===o,active=own&&i===index
    const el=document.createElement('button')
    el.className='pin'+(own?' own':'')+(active?' chosen':'')
    el.title=o.name+' · '+loc.name
    el.innerHTML='<i>'+(active?'★':'')+'</i><span>'+loc.name+'</span>'
    el.onclick=()=>onSelect(o.id,i)
    pins.append(el)
    targets.push({position:geo(loc.lon,loc.lat),el,own,active,w:loc.name.length*14+(active?54:22)})
   }
   mark(c,index)
  const priority='JPN IND MNG RUS KOR IDN THA PHL VNM AUS KAZ USA BRA GBR FRA EGY CAN SAU IRN PAK ITA DEU MEX NGA ZAF ARG ESP UKR NZL TUR ETH'.split(' ')
   const others=world.countries.filter(o=>o!==c)
   const rank=o=>{const k=priority.indexOf(o.id);return k<0?100-o.cities.length:k}
   others.sort((a,b)=>rank(a)-rank(b))
   const major=(from,to)=>c.cities.forEach((l,i)=>{if(index!==i&&i>=from&&i<to)mark(c,i)})
   major(0,5)
   for (const o of others.slice(0,8))mark(o,0)
   major(5,100)
   for (const o of others.slice(8))mark(o,0)
 }
 function showPins(r){
  const rects=[]
  let count=0
  const tmp=new T.Vector3()
  for (const t of targets){
    const v=tmp.copy(t.position).applyQuaternion(globe.quaternion)
    const px=x+v.x*r,py=y-v.y*r
    if(v.z<.31||px<10||px>W-16||py<65||py>H-49||count>(W<=760?7:mode==='orbit'?28:18)){
      if(!t.el.hidden)t.el.hidden=true
      continue
    }
    const w=t.w,h=t.active?43:29, pad=t.own?10:21
    if(rects.some(([a,b,c,d])=>px<a+c+pad&&px+w+pad>a&&py<b+d/2+h/2&&py>b-d/2-h/2)){
     if(!t.el.hidden)t.el.hidden=true
     continue
    }
    rects.push([px,py,w,h]);count++
    if(t.el.hidden)t.el.hidden=false
    t.el.style.transform='translate3d('+px.toFixed(1)+'px,'+py.toFixed(1)+'px,0)'
  }
 }
 function pick(px,py){
  const r=base*zoom, a=(px-x)/r,b=(y-py)/r
  if(a*a+b*b>1)return
  const v=new T.Vector3(a,b,Math.sqrt(1-a*a-b*b)).applyQuaternion(globe.quaternion.clone().invert())
  const xx=Math.atan2(v.x,v.z)/rad, yy=Math.asin(v.y)/rad
  let nearest=.006, out=null
  for(const o of world.countries){
    if((o.outline||[]).some(ring=>inside(xx,yy,ring))){onSelect(o.id,0);return}
    const loc=o.cities[0],dist=geo(loc.lon,loc.lat).distanceToSquared(v)
    if(dist<nearest){nearest=dist;out=o}
  }
  if(out)onSelect(out.id,0)
 }
 let drag, fingers=new Map(), span=0
 const pinch=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
 canvas.onpointerdown=e=>{
  fingers.set(e.pointerId,e);canvas.setPointerCapture(e.pointerId)
  if(fingers.size===2) {drag=null;span=pinch();return}
  drag={x:e.x,y:e.y,lon,lat,moved:false}
 }
 canvas.onpointermove=e=>{
  if(!fingers.has(e.pointerId))return
  if(fingers.size===2){
    fingers.set(e.pointerId,e);const d=pinch()
    if(span>0)scroll(d/span);span=d
    return
  }
  if(!drag)return
  let dx=e.x-drag.x,dy=e.y-drag.y
  if(Math.hypot(dx,dy)>4)drag.moved=true
  if(!drag.moved)return
  if(mode==='city'){cityScene?.move(e.x-fingers.get(e.pointerId).x);fingers.set(e.pointerId,e);return}
  toLon=lon=drag.lon-dx*64/(base*zoom)
  toLat=lat=clamp(drag.lat+dy*64/(base*zoom),-88,88)
 }
 canvas.onpointerup=e=>{
   if(drag&&!drag.moved&&mode!=='city')pick(e.x,e.y)
   fingers.delete(e.pointerId);drag=null
 }
 canvas.onpointercancel=()=>{drag=null;fingers.clear()}
 function scroll(amount){
  if(mode==='city')cityScene?.scroll(amount)
  else tZoom=clamp(tZoom*amount,.54,4.6)
 }
 canvas.addEventListener('wheel',e=>{e.preventDefault();scroll(Math.exp(-clamp(e.deltaY,-140,140)*.0016))},{passive:false})
 let last=0,lastPos=''
 function animate(t){
   requestAnimationFrame(animate)
   if(hidden||document.hidden||t-last<24)return
   const dt=Math.min(t-last,90);last=t
   if(mode==='city'&&cityScene){cityScene.draw(t);return}
   const lerp=1-Math.exp(-dt*.009)
   lon+=(toLon-lon)*lerp;lat+=(toLat-lat)*lerp;zoom+=(tZoom-zoom)*lerp
   const r=base*zoom
   root.scale.setScalar(r)
   globe.rotation.set(lat*rad,-lon*rad,0)
   const pos=[r,lon,lat,W,H,targets.length,selected,country?.id,mode].map(v=>typeof v==='number'?v.toFixed(4):v).join('_')
   if(lastPos!==pos){
    showPins(r);lastPos=pos
   }
   const p=document.getElementById('coords')
   const s=coords(T.MathUtils.euclideanModulo(lon+180,360)-180,lat)
   if(p&&p.textContent!==s)p.textContent=s
   uniforms.drift.value=t*.00000041
   const isOrbit=mode==='orbit'
   orbits[2].ring.visible=extra
   for (const {ring} of orbits)ring.material.opacity=isOrbit?.65:.28
   sat.scale.setScalar(isOrbit?.052:.03)
   sat.position.copy(orbits[0].point(isOrbit?t*.00015:3.02+Math.sin(t*.00013)*.12))
   fleet.forEach((m,k)=>{
     m.visible=extra
     m.scale.setScalar(isOrbit?.032:.018)
     m.position.copy(orbits[k+1].point(t*.00013+2.4+k*2.2))
     m.rotation.z=[.6,1.83][k]
   })
   dot.position.copy(orbits[1].point(t*.00009+.4))
   renderer.render(scene,camera)
 }
 requestAnimationFrame(animate)
 let pending
 return {focus,scroll,hide(v){hidden=v},async mode(m,upgraded=false,levels=[]){
  mode=m;extra=upgraded
  tZoom=m==='orbit'?.76:1
  pins.hidden=mode==='city'
  uniforms.tactical.value=mode==='orbit'
  if(country)chart.draw(country,mode==='orbit')
  lastPos=''
  if(m==='city'){
   pending??=import('./city.js').then(mod=>mod.createCity(renderer,loader))
   cityScene=await pending
   cityScene.update(country.cities[selected],levels)
   resize()
  }
 },reset(){tZoom=mode==='orbit'?.76:1;focus(country,selected,true);cityScene?.reset()}}
}
