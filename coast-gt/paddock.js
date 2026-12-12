import {fleet,paintColors,parts,carSpec} from './garage.js'
import {tracks,trackDistance,traceMap,mapProjection,drawMapFeatures} from './tracks.js'
import {showroom} from './showroom.js'

const stageHeading='<div class="stage-caption"><div><span id="model-type"></span><h3 id="model-name"></h3></div><span class="swatch" id="model-color" aria-hidden="true"></span></div>'
const statList=[['power','动力'],['grip','抓地'],['braking','制动']]
export const garageMarkup=()=>`<div class="garage-grid">
 <div class="garage-left">
  <div class="car-stage" id="car-stage">
   ${stageHeading}
   <p id="preview-error" hidden>当前浏览器暂时无法显示三维预览。</p>
   <div class="stage-controls" hidden><button id="turn-left" aria-label="向左旋转车辆">‹</button><button id="turn-right" aria-label="向右旋转车辆">›</button></div>
  </div>
  <p class="model-description" id="model-desc"></p>
  <div class="car-options" role="group" aria-label="选择车辆">${fleet.map(model=>`<button data-model="${model.id}" style="--model-color:${model.color}"><i></i><b>${model.name}</b><span>${model.type}</span></button>`).join('')}</div>
 </div>
 <div class="build-sheet">
  <p class="stat-baseline">原厂极岸 GT 为 100%</p>
  <dl class="car-stats" aria-label="相对于原厂极岸 GT 的性能">${statList.map(([key,label])=>`<div><dt>${label}</dt><dd id="stat-${key}"></dd></div>`).join('')}</dl>
  <div class="build-rows">
   <div class="build-row"><strong id="paint-label">车漆</strong><div class="paint-options" role="group" aria-labelledby="paint-label">${paintColors.map(([value,name])=>`<button data-part="paint" data-value="${value}" style="--paint:${value}" aria-label="${name}" title="${name}"></button>`).join('')}</div></div>
   ${Object.entries(parts).map(([key,part])=>`<div class="build-row"><strong id="part-${key}">${part.label}</strong><div class="part-options" role="group" aria-labelledby="part-${key}">${part.choices.map(([value,name,description])=>`<button class="choice" data-part="${key}" data-value="${value}" title="${description}">${name}</button>`).join('')}</div></div>`).join('')}
  </div>
  <p class="part-description" id="part-description" aria-live="polite"></p>
  <div class="garage-actions"><button class="action" id="restore-build">恢复原厂</button><button class="primary" id="garage-done">完成</button></div>
 </div>
 </div>`

let preview
export function bindGarage(content,selection,setModel,setPart,restore,close){
 const $=id=>content.querySelector('#'+id)
 const models=[...content.querySelectorAll('[data-model]')],upgrades=[...content.querySelectorAll('[data-part]')]
 const stage=$('car-stage'), controls=stage.querySelector('.stage-controls')
 try{
  preview??=showroom()
  preview.mount(stage);controls.hidden=false
 }catch{
  $('preview-error').hidden=false
 }
 function update(changed='engine'){
  const {model,build}=selection(),spec=carSpec(model,build)
  $('model-name').textContent=model.name
  $('model-type').textContent=model.type
  $('part-engine').textContent=model.electric?'电机':'引擎'
  $('model-desc').textContent=model.description
  $('model-color').style.setProperty('--paint',build.paint)
  for(const [key] of statList)$('stat-'+key).textContent=Math.round(spec[key]*100)+'%'
  const description=changed==='paint'?paintColors.find(([value])=>value===build.paint)?.[1]:
   parts[changed].choices.find(([value])=>value===build[changed])[2]
  $('part-description').textContent=description
  for(const button of models)button.setAttribute('aria-pressed',button.dataset.model===model.id)
  for(const button of upgrades)button.setAttribute('aria-pressed',button.dataset.value===build[button.dataset.part])
  preview?.update(model,build)
 }
 for(const button of models)button.onclick=()=>{setModel(button.dataset.model);update()}
 for(const button of upgrades)button.onclick=()=>{
  const {part,value}=button.dataset;setPart(part,value);update(part)
 }
 $('restore-build').onclick=()=>{restore();update()}
 $('garage-done').onclick=close
 $('turn-left').onclick=()=>preview?.turn(-Math.PI/3)
 $('turn-right').onclick=()=>preview?.turn(Math.PI/3)
 update()
 return ()=>preview?.unmount()
}

export const tracksMarkup=()=>`<div class="track-options" role="group" aria-label="可选赛道">
 ${tracks.map(track=>`<button class="track-option" data-track="${track.id}" style="--route:${track.color};--route-base:${track.base}">
   <div class="track-image"><canvas width="420" height="210" aria-hidden="true"></canvas><span>${track.weather}</span></div>
   <div class="track-copy"><span>${track.region} · ${trackDistance(track)}</span><strong>${track.name}</strong><span class="track-description">${track.description}</span></div>
  </button>`).join('')}
 </div><button class="primary track-done" id="track-done">完成</button>`
export function bindTracks(content,getTrack,selectTrack,close){
 const buttons=[...content.querySelectorAll('[data-track]')]
 function update(){for(const button of buttons)button.setAttribute('aria-pressed',getTrack().id===button.dataset.track)}
 for(const [index,button] of buttons.entries()){
  const track=tracks[index],canvas=button.querySelector('canvas'),ctx=canvas.getContext('2d')
  const projection=mapProjection(track,canvas.width,canvas.height,24),start=track.road[0]
  traceMap(ctx,track,projection);ctx.lineJoin='round';ctx.lineWidth=14;ctx.strokeStyle='#04070b8f';ctx.stroke()
  ctx.lineWidth=5;ctx.strokeStyle=track.bridges||track.tunnels.length?'#cdd3d3':track.color;ctx.stroke()
  drawMapFeatures(ctx,track,projection)
  ctx.translate(projection.x(start.x),projection.z(start.z));ctx.rotate(start.yaw)
  ctx.fillStyle='#fff';ctx.fillRect(-8,-2,16,4);ctx.fillStyle='#23292e'
  ctx.fillRect(-4,-2,4,2);ctx.fillRect(0,0,4,2)
  button.onclick=()=>{selectTrack(track.id);update()}
 }
 content.querySelector('#track-done').onclick=close
 update()
}
