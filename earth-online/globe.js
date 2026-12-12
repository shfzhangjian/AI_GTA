import * as T from 'three';
import {json2satrec} from './node_modules/satellite.js/dist/io.js';
import {propagate,gstime} from './node_modules/satellite.js/dist/propagation.js';
import {eciToEcf} from './node_modules/satellite.js/dist/transforms.js';
import {sunPos} from './node_modules/satellite.js/dist/sun.js';
import {jday} from './node_modules/satellite.js/dist/ext.js';
import {EARTH_RADIUS,MOON_RADIUS,MOON_DISTANCE,HOME,countries,cities,roads,hubs,
  featuredFlights,seaLinks,ports,satellites,landmarks,oceans,shanghai,wrap,angles} from './data.js';
import {icon} from './icons.js';
import earthImage from './assets/earth.webp';
import nightImage from './assets/lights.webp';
import cloudImage from './assets/clouds.webp';
import moonImage from './assets/moon.webp';

const D=Math.PI/180, TAU=2*Math.PI;
const vertex = `
varying vec2 vUv; varying vec3 n; varying vec3 wp;
void main(){ vUv=uv; n=normalize(mat3(modelMatrix)*normal); wp=(modelMatrix*vec4(position,1.)).xyz;
gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const surface = `
varying vec2 vUv; varying vec3 n; varying vec3 wp;
uniform sampler2D ground; uniform sampler2D lights; uniform sampler2D clouds; uniform vec3 sun;
uniform float cloudShift; uniform float moon; uniform float air;
void main(){
  vec3 N=normalize(n), v=normalize(cameraPosition-wp); float d=dot(N,sun);
  vec3 raw=texture2D(ground,vUv).rgb;
  if(moon>.5){ gl_FragColor=vec4(raw*(.17+.95*max(d,0.)),1.);return; }
  float water=smoothstep(.025,.22,raw.b-max(raw.r,raw.g*.77));
  float y=dot(raw,vec3(.27,.55,.18));
  vec3 land=mix(raw,vec3(y*.84,y*1.10,y*1.10),.31);
  vec3 ocean=mix(raw*vec3(.58,.93,1.20),vec3(.023,.132,.195),.52);
  vec3 col=mix(land,ocean,water);
  float c=texture2D(clouds,vec2(fract(vUv.x+cloudShift),vUv.y)).r;
  col=mix(col,vec3(.77,.87,.91),pow(c,1.23)*.55);
  float f=smoothstep(-.21,.64,d);
  vec3 shadow=col*vec3(.19,.31,.43)+vec3(.004,.013,.019);
  float light=texture2D(lights,vUv).r;
  shadow+=vec3(1.,.71,.36)*pow(light,1.6)*.72;
  col=mix(shadow,col,f);
  float rim=pow(1.-max(0.,dot(N,v)),3.4);
  col+=vec3(.07,.35,.58)*rim*(.22+.78*smoothstep(-.20,.44,d))*air;
  gl_FragColor=vec4(col,1.);
}`;
const atmosphere = `
varying vec3 n; varying vec3 wp; uniform vec3 sun;
void main(){ vec3 N=normalize(n), v=normalize(cameraPosition-wp);
float rim=pow(max(0.,1.-abs(dot(N,v))),5.);
float lit=.24+.76*smoothstep(-.4,.4,dot(N,sun));
gl_FragColor=vec4(vec3(.12,.54,.86)*lit,rim*.56); }`;

export function globeVector(lat,lon,r=1) {
  const a=lat*D,b=lon*D,c=Math.cos(a);
  return new T.Vector3(r*c*Math.cos(b),r*Math.sin(a),-r*c*Math.sin(b));
}
function latlon(v) {
  return {lat:Math.asin(v.y/v.length())/D,lon:wrap(Math.atan2(-v.z,v.x)/D)};
}
function fromEcf(v) { return new T.Vector3(v.x/EARTH_RADIUS,v.z/EARTH_RADIUS,-v.y/EARTH_RADIUS); }
function headingOffset(point,km,bearing) {
  const a=point.lat*D,b=point.lon*D,h=bearing*D,s=km/EARTH_RADIUS;
  const lat=Math.asin(Math.sin(a)*Math.cos(s)+Math.cos(a)*Math.sin(s)*Math.cos(h));
  const lon=b+Math.atan2(Math.sin(h)*Math.sin(s)*Math.cos(a),Math.cos(s)-Math.sin(a)*Math.sin(lat));
  return globeVector(lat/D,lon/D);
}
function unitMix(a,b,t) {
  const omega=Math.acos(T.MathUtils.clamp(a.dot(b),-1,1)), sin=Math.sin(omega);
  if(sin < 1e-5) return a.clone().lerp(b,t).normalize();
  return a.clone().multiplyScalar(Math.sin((1-t)*omega)/sin).addScaledVector(b,Math.sin(t*omega)/sin);
}
function flightPoint(route,t,altitudeMix=1) {
  const {a,b,start,end}=route;
  const height=route.height*altitudeMix+(.00166)*(1-altitudeMix);
  const approach=.11;
  if(t<approach && a.heading!==null) return unitMix(globeVector(a.lat,a.lon),start,t/approach).multiplyScalar(1.00025+height*.24*(t/approach)**2);
  if(t>1-approach && b.heading!==null) return unitMix(globeVector(b.lat,b.lon),end,(1-t)/approach).multiplyScalar(1.00025+height*.24*((1-t)/approach)**2);
  const u=T.MathUtils.clamp((t-approach)/(1-2*approach),0,1);
  return unitMix(start,end,u).multiplyScalar(1.00025+height*(.24+.76*Math.sin(Math.PI*u)));
}
function flightData({a,b},i) {
  const av=globeVector(a.lat,a.lon),bv=globeVector(b.lat,b.lon);
  const angle=av.angleTo(bv);
  return { kind:'flight', id:a.code+'-'+b.code, name:a.code+' → '+b.code, en:a.city+' → '+b.city,
    code:'EO '+(741+i), a,b, distance:Math.round(angle*EARTH_RADIUS), phase:(i*.287+.23)%1,
    start:a.heading!==null?headingOffset(a,Math.min(44,angle*510),a.heading):av,
    end:b.heading!==null?headingOffset(b,Math.min(44,angle*510),b.heading+180):bv,
    height:Math.min(.155,angle*.158+.011) };
}
function lineGeometry(segments) {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(segments,3));
  return geometry;
}
function lines(segments,color,opacity) {
  return new T.LineSegments(lineGeometry(segments),new T.LineBasicMaterial({color,opacity,transparent:true,depthWrite:false}));
}
function connect(target,a,b) { target.push(a.x,a.y,a.z,b.x,b.y,b.z); }
function geoSegments(all,radius,limit=180) {
  const out=[];
  for(const line of all) for(let i=1;i<line.length;i++){
    const [x,y]=line[i-1], [u,v]=line[i];
    const span=Math.max(Math.abs(wrap(u-x)),Math.abs(v-y));
    if(span>limit)continue;
    const start=globeVector(y,x),end=globeVector(v,u);
    const samples=Math.ceil(span/1.9)||1;
    let previous=start.clone().multiplyScalar(radius);
    for(let j=1;j<=samples;j++){
      const next=unitMix(start,end,j/samples).multiplyScalar(radius);
      connect(out,previous,next);previous=next;
    }
  }
  return out;
}
function orbitPath(record,date) {
  const out=[], frames=160;
  let prev=null;
  const gmst=gstime(date);
  for(let i=0;i<=frames;i++){
    const state=propagate(record.satrec,new Date(+date+i/frames*record.period*60000));
    const p=state?.position&&fromEcf(eciToEcf(state.position,gmst));
    if(p&&prev)connect(out,prev,p);
    prev=p;
  }
  return out;
}

const featuredCities=['Shanghai','Beijing','Tokyo','Seoul','Manila','Bangkok','Singapore','New Delhi','Jakarta',
  'Sydney','Perth','Auckland','Dubai','Istanbul','Paris','London','Cairo','Nairobi','Cape Town','Moscow','New York',
  'Toronto','Los Angeles','Mexico City','Lima','São Paulo','Bogotá','Santiago','Buenos Aires','Almaty','Ulaanbaatar'];
const heroCities=featuredCities.map(name=>cities.find(city=>city.en===name)).filter(Boolean);
const borders=countries.flatMap(c=>c.polygons.flat());
let seed=29;
function noise(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}

export class Globe {
  constructor(ui) {
    this.ui=ui;
    this.stage=document.getElementById('stage');
    this.root=document.getElementById('viewport');
    this.guide=document.getElementById('guides');
    this.starCanvas=document.getElementById('stars');
    this.markers=document.getElementById('markers');
    this.locator=document.getElementById('locator');
    this.camera=new T.PerspectiveCamera(39,1,.0007,1300);
    this.scene=new T.Scene();
    this.planet=new T.Group();
    this.scene.add(this.planet);
    this.moonGroup=new T.Group();
    this.scene.add(this.moonGroup);
    this.moonGroup.visible=false;
    this.moonPosition=new T.Vector3(MOON_DISTANCE/EARTH_RADIUS,0,0);
    this.settings={...HOME};
    this.goal={...HOME};
    this.mode='earth';
    this.current=shanghai;
    this.flags={borders:true,cities:true,roads:false,air:true,marine:true,orbit:true};
    this.tmp=new T.Vector3();
    this.extraFlights=[];
    this.remote=[];
    this.movers=[];
    this.activeSat=null;
    this.sun=new T.Vector3(0,.57,-.84).normalize();
    this.frame=0;
    this.initRenderer();
    this.initObjects();
    this.makeLocator();
    this.initInput();
    this.size();
    this.resizeObserver=new ResizeObserver(()=>this.size());
    this.resizeObserver.observe(this.stage);
  }
  initRenderer(){
    const message=document.getElementById('scene-message');
    try{
      this.renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
      this.renderer.setClearColor(0x000000,0);
      this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
      this.root.append(this.renderer.domElement);
      this.renderer.domElement.addEventListener('webglcontextlost',event=>{
        event.preventDefault();
        message.hidden=false;
        message.textContent='3D 渲染暂时中断，正在恢复。';
      });
      this.renderer.domElement.addEventListener('webglcontextrestored',()=>{message.hidden=true;});
    }catch{
      message.hidden=false;
      message.textContent='浏览器当前无法渲染 WebGL。可用全球定位、地点搜索和战场入口继续探索。';
    }
  }
  // Use the same textures and globe renderer in the match, with separate lighting.
  strategyPlanet(){
    const group=new T.Group(),sun={value:new T.Vector3(-.69,.56,.35).normalize()};
    const uniforms={...this.uniforms,sun,cloudShift:{value:0}};
    const globe=new T.Mesh(this.surface.geometry,new T.ShaderMaterial({vertexShader:vertex,fragmentShader:surface,uniforms}));
    const air=this.glow.clone();
    air.material=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:atmosphere,uniforms:{sun},
      side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
    group.add(globe,air);
    return group;
  }
  initObjects(){
    const loader=new T.TextureLoader();
    this.uniforms={
      ground:{value:loader.load(earthImage)},lights:{value:loader.load(nightImage)},clouds:{value:loader.load(cloudImage)},
      sun:{value:this.sun},moon:{value:0},air:{value:1},cloudShift:{value:0},
    };
    this.uniforms.ground.value.anisotropy=this.renderer?.capabilities.getMaxAnisotropy()||1;
    const globeGeometry=new T.SphereGeometry(1,120,80);
    this.surface=new T.Mesh(globeGeometry,new T.ShaderMaterial({vertexShader:vertex,fragmentShader:surface,uniforms:this.uniforms}));
    this.planet.add(this.surface);
    const glow=new T.Mesh(new T.SphereGeometry(1.017,96,48),new T.ShaderMaterial({
      vertexShader:vertex,fragmentShader:atmosphere,uniforms:{sun:this.uniforms.sun},side:T.BackSide,transparent:true,
      depthWrite:false,blending:T.AdditiveBlending
    }));
    this.glow=glow;this.planet.add(glow);
    this.borders=lines(geoSegments(borders,1.0018),'#75dbcb',.51);
    this.planet.add(this.borders);
    const grid=[];
    for(let a=-75;a<=75;a+=15) for(let b=-180;b<180;b+=2) connect(grid,globeVector(a,b,1.001),globeVector(a,b+2,1.001));
    for(let b=-180;b<180;b+=15) for(let a=-88;a<88;a+=2) connect(grid,globeVector(a,b,1.001),globeVector(a+2,b,1.001));
    this.planet.add(lines(grid,'#448291',.20));
    const points=cities.flatMap(p=>globeVector(p.lat,p.lon,1.003).toArray());
    this.cityPoints=new T.Points(lineGeometry(points),new T.PointsMaterial({color:'#fac693',size:1.95,sizeAttenuation:false,transparent:true,opacity:.72,depthWrite:false}));
    this.planet.add(this.cityPoints);
    this.flightGroup=new T.Group(); this.seaGroup=new T.Group(); this.satGroup=new T.Group();
    this.scene.add(this.flightGroup,this.seaGroup,this.satGroup);
    this.flightData=featuredFlights.map(flightData);
    this.airPaths=this.buildFlights(this.flightGroup,this.flightData,.47);
    const shipLines=[];
    for(const route of seaLinks){
      shipLines.push(...geoSegments([route.points],1.0045));
      route.path=route.points.map(([lon,lat])=>globeVector(lat,lon,1.006));
      route.lengths=[0];
      for(let i=1;i<route.path.length;i++)route.lengths.push(route.lengths[i-1]+route.path[i].distanceTo(route.path[i-1]));
    }
    this.seaGroup.add(lines(shipLines,'#6cdacd',.57));
    this.seaPoints=this.makeMovingPoints(this.seaGroup,seaLinks.length,'#79ffe1',3.5);
    this.satellites=satellites.filter(record=>{
      try{record.satrec=json2satrec(record.element);return !!record.satrec;}catch{return false;}
    });
    const satTrails=[];
    for(const id of ['25544','48274','33591','27453','40069','41866']){
      const sat=this.satellites.find(r=>r.id===id);
      if(sat) satTrails.push(...orbitPath(sat,sat.epoch));
    }
    this.satTrails=lines(satTrails,'#a79ae5',.33);
    this.satGroup.add(this.satTrails);
    this.satPoints=this.makeMovingPoints(this.satGroup,this.satellites.length,'#c7b6ff',3.6);
    this.moonMesh=new T.Mesh(new T.SphereGeometry(MOON_RADIUS/EARTH_RADIUS,88,52),new T.ShaderMaterial({
      vertexShader:vertex,fragmentShader:surface,uniforms:{...this.uniforms,ground:{value:loader.load(moonImage)},moon:{value:1}}
    }));
    this.moonMesh.position.copy(this.moonPosition);
    this.moonGroup.add(this.moonMesh);
    const axis=[];
    for(let i=0;i<53;i++) connect(axis,new T.Vector3(1.15+i*1.1,0,0),new T.Vector3(1.15+i*1.1+.45,0,0));
    this.moonGroup.add(lines(axis,'#6c9caa',.65));
    this.markerItems=[];
    for(const item of [...heroCities,...oceans,...landmarks,...hubs,...ports])this.addMarker(item);
    this.dynamicMarker=this.addMarker(shanghai,'active');
    this.dynamicMarker.selected=true;
    for(const route of this.flightData) this.addMarker(route,'air');
    for(const route of seaLinks) this.addMarker(route,'marine');
    for(const sat of this.satellites.filter(s=>s.period<150).slice(0,18))this.addMarker(sat,'satellite');
  }
  makeMovingPoints(group,count,color,size){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage));
    const object=new T.Points(g,new T.PointsMaterial({color,size,sizeAttenuation:false,transparent:true,opacity:.95,depthWrite:false}));
    object.frustumCulled=false;group.add(object);return object;
  }
  buildFlights(group,routes,opacity) {
    const seg=[];
    for(const route of routes) {
      let prev=flightPoint(route,0);
      for(let k=1;k<=32;k++){const next=flightPoint(route,k/32);connect(seg,prev,next);prev=next;}
    }
    const path=lines(seg,'#fb9859',opacity);path.userData.flightPath=true;group.add(path);
    return this.makeMovingPoints(group,routes.length,'#ffd09b',4);
  }
  addMarker(item,style='') {
    const el=document.createElement('button');
    el.className='marker '+style+(item.kind==='ocean'?' ocean':'');
    el.hidden=true;
    const entry={item,el,style,selected:false};
    this.styleMarker(entry);
    el.addEventListener('click',()=>this.ui.select(entry.item,{focus:!['flight','vessel','satellite'].includes(entry.item.kind)}));
    this.markers.append(el);
    this.markerItems.push(entry);return entry;
  }
  styleMarker(entry) {
    const {item,el}=entry;
    const symbols={city:'pin',landmark:'landmark',airport:'plane',flight:'plane',port:'ship',vessel:'ship',satellite:'orbit',location:'target',country:'pin',remote:'users',moon:'moon'};
    el.replaceChildren();
    if(item.kind!=='ocean')el.innerHTML=icon(symbols[item.kind],11);
    if(!['flight','vessel','satellite'].includes(item.kind)||entry.selected||item.id==='25544'){
      const label=document.createElement('span');label.textContent=item.kind==='ocean'?item.en:item.name;el.append(label);
    }
    el.title=item.name;
    el.setAttribute('aria-label',item.name);
  }
  setLayer(key,value){
    this.flags[key]=value;
    if(key==='roads'){
      if(value&&!this.roadObject){this.roadObject=lines(geoSegments(roads,1.0027),'#f1bc87',.6);this.planet.add(this.roadObject);}
      if(this.roadObject)this.roadObject.visible=value;
    }
    if(key==='borders')this.borders.visible=value;
    if(key==='cities')this.cityPoints.visible=value;
    if(key==='air')this.flightGroup.visible=value;
    if(key==='marine')this.seaGroup.visible=value;
    if(key==='orbit')this.satGroup.visible=value;
  }
  setCurrent(item) {
    this.current=item;
    this.dynamicMarker.item=item;
    this.styleMarker(this.dynamicMarker);
    if(this.activeSat){this.satGroup.remove(this.activeSat);this.activeSat.geometry.dispose();this.activeSat.material.dispose();this.activeSat=null;}
    if(item.kind==='satellite'&&item.satrec){
      this.activeSat=lines(orbitPath(item,item.epoch),'#e5cdff',.83);this.satGroup.add(this.activeSat);
    }
  }
  setAirportRoutes(links,airport){
    if(this.airportGroup){
      this.flightGroup.remove(this.airportGroup);
      for(const object of this.airportGroup.children){object.geometry.dispose();object.material.dispose();}
    }
    for(const entry of this.extraMarkers||[]){entry.el.remove();this.markerItems.splice(this.markerItems.indexOf(entry),1);}
    this.extraFlights=links.map(flightData).filter(a=>!this.flightData.some(b=>a.id===b.id));
    this.airportGroup=new T.Group();this.flightGroup.add(this.airportGroup);
    this.extraPoints=this.buildFlights(this.airportGroup,this.extraFlights,.65);
    if(airport&&airport.heading!==null){
      const center={lat:airport.lat,lon:airport.lon};
      const p=headingOffset(center,2.05,airport.heading), q=headingOffset(center,2.05,airport.heading+180);
      this.airportGroup.add(lines([...p.multiplyScalar(1.00045).toArray(),...q.multiplyScalar(1.00045).toArray()],'#ffdda5',.95));
    }
    this.extraMarkers=this.extraFlights.map(route=>this.addMarker(route,'air'));
  }
  prepareFlight(link,airport){
    this.setAirportRoutes([link],airport);
    return [...this.flightData,...this.extraFlights].find(route=>route.a===link.a&&route.b===link.b);
  }
  setPeers(peers) {
    for(const remote of this.remote){remote.el.remove();this.markerItems.splice(this.markerItems.indexOf(remote),1);}
    this.remote=peers.filter(p=>Number.isFinite(p.lat)&&Number.isFinite(p.lon)).map(p=>{
      const item={id:p.id,name:p.name,lat:p.lat,lon:p.lon,kind:'remote'};
      const entry=this.addMarker(item,'remote');
      entry.el.disabled=true;
      return entry;
    });
  }
  setView(mode) {
    this.mode=mode;this.moonGroup.visible=mode!=='earth';
    this.flightGroup.visible=mode==='earth'&&this.flags.air;
    this.seaGroup.visible=mode==='earth'&&this.flags.marine;
    this.satGroup.visible=mode==='earth'&&this.flags.orbit;
    this.size();
  }
  focus(lat,lon,distance=2.12) {
    this.setView('earth');
    this.goal.lat=T.MathUtils.clamp(lat,-88,88);
    this.goal.lon=wrap(lon);
    this.goal.distance=distance;
  }
  zoom(factor) {
    if(this.mode!=='earth'){this.setView(this.mode==='system'?'lunar':'system');this.ui.view(this.mode);return;}
    this.goal.distance=T.MathUtils.clamp(1+(this.goal.distance-1)*factor,1.025,7.5);
  }
  makeLocator(){
    this.locatorMap=document.createElement('canvas');
    this.locatorMap.width=this.locator.width;this.locatorMap.height=this.locator.height;
    const ctx=this.locatorMap.getContext('2d'),w=this.locator.width,h=this.locator.height;
    ctx.fillStyle='#0b141c';ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#1a2e38';ctx.lineWidth=1;ctx.beginPath();
    for(let x=0;x<w;x+=30){ctx.moveTo(x,0);ctx.lineTo(x,h);}
    for(let y=0;y<h;y+=24){ctx.moveTo(0,y);ctx.lineTo(w,y);}ctx.stroke();
    ctx.lineWidth=.7;
    for(const country of countries){
      ctx.beginPath();
      for(const [outer] of country.polygons){
        for(let i=0;i<outer.length;i++){
          const [x,y]=outer[i];
          ctx[i?'lineTo':'moveTo']((x+180)/360*w,(90-y)/180*h);
        }
      }
      ctx.fillStyle='#263b47';ctx.fill();ctx.strokeStyle='#39616c';ctx.stroke();
    }
  }
  size(){
    this.w=this.stage.clientWidth;this.h=this.stage.clientHeight;
    if(!this.w||!this.h)return;
    this.camera.aspect=this.w/this.h;this.camera.updateProjectionMatrix();
    this.renderer?.setSize(this.w,this.h,false);
    for(const canvas of [this.guide,this.starCanvas]){canvas.width=Math.round(this.w* Math.min(devicePixelRatio,2));canvas.height=Math.round(this.h*Math.min(devicePixelRatio,2));}
    const ctx=this.starCanvas.getContext('2d');
    ctx.scale(this.starCanvas.width/this.w,this.starCanvas.height/this.h);
    seed=59437;
    for(let i=0;i<Math.min(930,this.w*this.h/1380);i++){
      const x=noise()*this.w,y=noise()*this.h, radius=noise()>.989?1.35:noise()*.69+.16;
      ctx.beginPath();ctx.fillStyle=`rgba(${noise()>.86?'235,192,163':'155,187,211'},${noise()*.48+.09})`;ctx.arc(x,y,radius,0,TAU);ctx.fill();
    }
  }
  initInput(){
    const stage=this.stage, pointers=new Map();
    let start=null,pinch=0,travel=0;
    stage.addEventListener('pointerdown',e=>{
      if(e.target.closest('button'))return;
      stage.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);
      if(pointers.size===1){start=[e.clientX,e.clientY];pinch=0;travel=0;}
      if(pointers.size===2){pinch=0;travel=99;}
    });
    stage.addEventListener('pointermove',e=>{
      const previous=pointers.get(e.pointerId);
      if(!previous||this.mode!=='earth')return;
      pointers.set(e.pointerId,[e.clientX,e.clientY]);
      if(pointers.size===2){
        const [a,b]=[...pointers.values()];
        const next=Math.hypot(a[0]-b[0],a[1]-b[1]);
        if(pinch>0)this.zoom(pinch/next);
        pinch=next; return;
      }
      if(start)travel=Math.max(travel,Math.hypot(e.clientX-start[0],e.clientY-start[1]));
      if(travel<4)return;
      const scale=Math.min(.32,Math.max(.03,(this.goal.distance-1)*.1));
      this.goal.lon=wrap(this.goal.lon-(e.clientX-previous[0])*scale);
      this.goal.lat=T.MathUtils.clamp(this.goal.lat+(e.clientY-previous[1])*scale,-88,88);
      stage.classList.add('dragging');
    });
    stage.addEventListener('pointerup',e=>{
      if(pointers.has(e.pointerId)&&travel<5&&this.mode==='earth')this.pick(e);
      pointers.delete(e.pointerId);if(!pointers.size)stage.classList.remove('dragging');
    });
    stage.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);stage.classList.remove('dragging');});
    stage.addEventListener('wheel',e=>{e.preventDefault();this.zoom(Math.exp(Math.sign(e.deltaY)*.25));},{passive:false});
    stage.addEventListener('keydown',e=>{
      const directions={ArrowLeft:[0,-9],ArrowRight:[0,9],ArrowUp:[7,0],ArrowDown:[-7,0]};
      if(directions[e.key]){e.preventDefault();const [a,b]=directions[e.key];this.focus(this.goal.lat+a,this.goal.lon+b,this.goal.distance);}
      if(e.key==='+'||e.key==='=')this.zoom(.74);
      if(e.key==='-')this.zoom(1.35);
      if(e.key==='Enter'&&e.target===stage)this.ui.pick(this.goal.lat,this.goal.lon);
    });
    this.locator.addEventListener('click',e=>{
      const r=this.locator.getBoundingClientRect();
      const lat=90-(e.clientY-r.top)/r.height*180,lon=(e.clientX-r.left)/r.width*360-180;
      this.ui.pick(lat,lon,true);
    });
    this.locator.addEventListener('keydown',e=>{if(e.key==='Enter'){this.ui.pick(this.goal.lat,this.goal.lon,true);}});
  }
  pick(e) {
    const rect=this.stage.getBoundingClientRect();
    const mouse=new T.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);
    const ray=new T.Raycaster();ray.setFromCamera(mouse,this.camera);
    const point=ray.ray.intersectSphere(new T.Sphere(new T.Vector3(),1),new T.Vector3());
    if(point){const {lat,lon}=latlon(point);this.ui.pick(lat,lon);}
  }
  motion(seconds,date,solar){
    this.uniforms.cloudShift.value=(seconds/3600000)%1;
    const rotation=-seconds/86164.09*TAU;
    this.satTrails.rotation.y=rotation;
    if(this.activeSat)this.activeSat.rotation.y=rotation;
    if(this.mode!=='earth') this.sun.set(-.42,.58,.71).normalize();
    else if(solar){
      if(this.frame%6===0){
        const p=sunPos(jday(date)).rsun;
        this.sun.copy(fromEcf(eciToEcf(p,gstime(date)))).normalize();
      }
    }else this.sun.set(.16,.53,-.83).normalize();
    function paint(points,routes,evaluate){
      const array=points.geometry.attributes.position.array;
      routes.forEach((route,i)=>{
        const p=evaluate(route,i);
        if(p){p.toArray(array,i*3);route.position=p;}
        else {array.fill(0,i*3,i*3+3);route.position=null;}
      });
      points.geometry.attributes.position.needsUpdate=true;
    }
    if(this.mode==='earth'&&this.frame%2===0){
      const posFlight=(route)=>{
        const duration=Math.max(120,route.distance/850*3600);
        const replay=this.replay?.flight===route?this.replay:null;
        const progress=replay?T.MathUtils.clamp(replay.phase+(seconds-replay.start)/Math.min(5000,duration),0,1):((seconds/duration+route.phase)%1+1)%1;
        route.progress=progress;
        const altitudeMix=T.MathUtils.smoothstep(this.settings.distance,1.22,2.68);
        return flightPoint(route,T.MathUtils.clamp((progress-.04)/.91,0,1),altitudeMix);
      };
      if(this.flightGroup.visible){
        this.flightGroup.traverse(o=>{if(o.userData.flightPath)o.visible=this.settings.distance>1.24;});
        paint(this.airPaths,this.flightData,posFlight);
        if(this.extraPoints)paint(this.extraPoints,this.extraFlights,posFlight);
      }
      if(this.seaGroup.visible)paint(this.seaPoints,seaLinks,(route,i)=>{
        const t=((seconds/Math.max(400,route.distance/34*3600)+i*.27)%1+1)%1;
        const length=t*route.lengths.at(-1);
        let index=route.lengths.findIndex(value=>value>=length);
        index=Math.max(1,index);
        return route.path[index-1].clone().lerp(route.path[index],(length-route.lengths[index-1])/(route.lengths[index]-route.lengths[index-1]||1));
      });
      if(this.satGroup.visible&&this.frame%6===0)paint(this.satPoints,this.satellites,record=>{
        // The visual replay follows the archived elements instead of presenting stale forecasts as telemetry.
        const when=new Date(+record.epoch+seconds*1000);
        const sample=propagate(record.satrec,when);
        return sample?.position&&fromEcf(eciToEcf(sample.position,gstime(when)));
      });
    }
  }
  project(position){
    const p=this.tmp.copy(position).project(this.camera);
    return {x:(p.x+1)*this.w/2,y:(1-p.y)*this.h/2,depth:p.z};
  }
  markerPositions(){
    const occupied=[];
    const candidates=[this.dynamicMarker,...this.remote,...this.markerItems.filter(it=>it!==this.dynamicMarker&&!this.remote.includes(it))];
    const scale=this.settings.distance, width=this.w, height=this.h, moonView=this.mode!=='earth';
    const edge=width>860?(width>1150?256:205):8, right=width-(width>860?(width>1150?305:265):8);
    let dynamic=0;
    for(const entry of candidates){
      const {item,el,selected}=entry;
      const k=item.kind;
      const off=moonView||k==='moon'||(!selected&&(
        item===this.current||k==='city'&&!this.flags.cities||k==='landmark'&&(!this.flags.cities||scale>2.25)||
        k==='airport'&&(!this.flags.air||scale>1.95)||k==='port'&&(!this.flags.marine||scale>1.8)||
        k==='flight'&&(!this.flags.air||dynamic>=8)||k==='vessel'&&(!this.flags.marine||dynamic>=13)||
        k==='satellite'&&!this.flags.orbit));
      const position=item.position??(Number.isFinite(item.lat)?globeVector(item.lat,item.lon,1.006):null);
      if(off||!position){el.hidden=true;continue;}
      const dir=new T.Vector3().subVectors(position,this.camera.position);
      const denom=dir.lengthSq(), t=-this.camera.position.dot(dir)/denom;
      if(t>0&&t<.997&&this.camera.position.clone().addScaledVector(dir,t).lengthSq()<.9998){el.hidden=true;continue;}
      const {x,y,depth}=this.project(position);
      if(depth>1||x<edge||x>right||y<36||y>height-43){el.hidden=true;continue;}
      const w=selected?91:k==='ocean'?107:['flight','vessel','satellite'].includes(k)?22:57;
      const offset=selected?7:k==='ocean'?-w/2:4;
      if(!selected&&occupied.some(a=>a[0]<x+offset+w+3&&a[0]+a[2]+3>x+offset&&Math.abs(a[1]-y)<19)){el.hidden=true;continue;}
      el.hidden=false;el.style.transform=`translate(${Math.round(x+offset)}px,${Math.round(y-9)}px)`;
      occupied.push([x+offset,y,w]);
      if(['flight','vessel'].includes(k))dynamic++;
    }
  }
  guides(){
    const ctx=this.guide.getContext('2d'), width=this.w,height=this.h;
    ctx.setTransform(this.guide.width/width,0,0,this.guide.height/height,0,0);
    ctx.clearRect(0,0,width,height);
    if(this.mode==='lunar')return;
    if(this.mode==='system'){
      for(const [world,text] of [[new T.Vector3(),'EARTH / 12,742 KM'],[this.moonPosition,'MOON / 3,475 KM']]){
        const p=this.project(world);
        ctx.strokeStyle='#567987';ctx.beginPath();ctx.moveTo(p.x,p.y+15);ctx.lineTo(p.x,p.y+30);ctx.stroke();
        ctx.fillStyle='#b6c9cc';ctx.font='10px monospace';ctx.textAlign='center';ctx.fillText(text,p.x,p.y+44);
      }
      ctx.fillStyle='#ffad7c';ctx.fillText('384,400 KM  ·  MEAN DISTANCE',width/2,height/2-25);return;
    }
    if(this.settings.distance<2.2)return;
    const center=this.project(new T.Vector3());
    const radius=Math.tan(Math.asin(1/this.settings.distance))*height/(2*Math.tan(this.camera.fov*D/2));
    for(const [extra,color] of [[16,'#6386a64a'],[29,'#62879e25']]){
      ctx.strokeStyle=color;ctx.lineWidth=1;
      ctx.beginPath();ctx.arc(center.x,center.y,radius+extra,0,TAU);ctx.stroke();
    }
    ctx.beginPath();
    for(let i=0;i<120;i++){
      const a=i/120*TAU,r=radius+24,k=i%10===0?10:i%5===0?6:3.5;
      ctx.moveTo(center.x+Math.cos(a)*r,center.y+Math.sin(a)*r);
      ctx.lineTo(center.x+Math.cos(a)*(r+k),center.y+Math.sin(a)*(r+k));
    }
    ctx.strokeStyle='#9eb6c252';ctx.stroke();
    ctx.strokeStyle='#fa9c6f96';ctx.beginPath();
    for(const a of [-2.48,-.69,.49,2.48]){
      ctx.moveTo(center.x+Math.cos(a)*(radius+16),center.y+Math.sin(a)*(radius+16));
      ctx.arc(center.x,center.y,radius+16,a,a+.083);
    }
    ctx.stroke();
  }
  locatorFrame(){
    const canvas=this.locator,ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    const {lat,lon}=this.settings,x=(lon+180)/360*w,y=(90-lat)/180*h;
    ctx.drawImage(this.locatorMap,0,0);
    ctx.strokeStyle='#ea9d735f';ctx.lineWidth=1;ctx.setLineDash([2,3]);
    ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();ctx.setLineDash([]);
    ctx.strokeStyle='#fea471';ctx.strokeRect(x-13,y-8,26,16);
    ctx.fillStyle='#ffb283';ctx.fillRect(x-1,y-1,2,2);
    const readout=angles(lat,lon);
    document.getElementById('locator-coords').textContent=readout.join(' / ');
    document.getElementById('scene-coords').textContent=this.mode==='earth'?readout.join(' · '):
      this.mode==='system'?'同一比例尺 · 384,400 KM':'月球平均半径 · 1,737.4 KM';
  }
  render(delta,seconds,date,solar){
    if(!this.stage.clientWidth)return;
    this.frame++;
    const k=1-Math.exp(-delta*10);
    this.settings.lat+= (this.goal.lat-this.settings.lat)*k;
    this.settings.lon=wrap(this.settings.lon+wrap(this.goal.lon-this.settings.lon)*k);
    this.settings.distance+=(this.goal.distance-this.settings.distance)*k;
    if(this.mode==='earth'){
      const mobileFactor=Math.max(1,(1.16/this.camera.aspect)**.7);
      const distance=1+(this.settings.distance-1)*(1+(mobileFactor-1)*1.45);
      this.camera.fov=this.camera.aspect<1.3?43:39;
      this.camera.position.copy(globeVector(this.settings.lat,this.settings.lon,distance));
      this.camera.lookAt(0,0,0);
    }else if(this.mode==='system'){
      this.camera.fov=39;
      const area=this.w-(this.w>1150?600:this.w>860?490:44);
      const distance=this.moonPosition.x*this.h/(2*Math.tan(39*D/2)*area*.78);
      const mid=this.moonPosition.x*.5+(this.w>860?2.2:0);
      this.camera.position.set(mid,3,distance);
      this.camera.lookAt(mid,0,0);
    }else{
      this.camera.fov=39;this.camera.position.copy(this.moonPosition).add(new T.Vector3(.12,.22,.94));
      this.camera.lookAt(this.moonPosition);
    }
    this.camera.updateProjectionMatrix();this.camera.updateMatrixWorld();
    this.motion(seconds,date,solar);
    this.renderer?.render(this.scene,this.camera);
    if(this.frame%2===0)this.markerPositions();
    if(this.frame%2===0)this.guides();
    if(this.frame%7===0)this.locatorFrame();
  }
}
