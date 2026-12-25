// A self-contained fictional atlas. The level, shipping lanes, minimap and
// collision tests all read the same signed shoreline and elevation samples.
import {addBeachDistrict,addPortDistrict,capitalDistrict} from './city.js'

const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const point=(x,z)=>({x,z})
const w=17280,h=12960

export function quartetBoard(cols,rows){
  const dx=w/(cols-1),dz=h/(rows-1)
  const lanes=[1040,1540,1820,920].map((x,i)=>point(x,2600*i-3900))
  const ports=[-3720,-4880,-4590,-4050].map((x,i)=>point(x,lanes[i].z))
  const bases=[point(-5500,-1300),point(2600,-1300)]
  const docks=[point(-4870,-1010),point(1530,-1010)]
  const cityTarget=point(lanes[1].x+500,lanes[1].z)
  const focus=point(-2010,3500)
  // Keep the first two markers compatible with the two teams' shipyards.
  // The extra entries also give the renderer separate sets of earthworks.
  const beaches=[ports[1],lanes[1],lanes[0],lanes[2],lanes[3]]
  const approach=beaches.map(({x,z},i)=>point(x+(i?-61:61),z))
  const towns=lanes.map((b,i)=>i===1?cityTarget:point(b.x+450,b.z+(i===2?187:-187)))
  const field=new Float32Array(cols*rows),relief=new Float32Array(cols*rows)

  // The west coast has four deep bays separated by headlands. Preserve wide
  // working aprons at the quays and a channel to the north of the home port.
  for(let j=0;j<rows;j++){
    const z=j*dz-h/2
    let coast=-5660+280*Math.cos(z*.002)+275*Math.sin(z*.0049)
    for(const p of ports){
      const t=smooth((Math.abs(z-p.z)-375)/(p===ports[0]?900:755))
      coast=p.x+(coast-p.x)*t
    }
    for(let i=0;i<cols;i++)field[j*cols+i]=i*dx-w/2-coast
  }

  // Superimpose overlapping spurs. A third-order blend in narrow valleys
  // keeps their crests intact while the tide line curls around the coves.
  function spur(cx,cz,a,b,angle=0){
    const c=Math.cos(angle),s=Math.sin(angle),r=Math.min(a,b)
    const xExtent=Math.abs(a*c)+Math.abs(b*s)+1330
    const zExtent=Math.abs(a*s)+Math.abs(b*c)+1330
    const endX=Math.min(cols,(cx+xExtent+w/2)/dx)
    const endZ=Math.min(rows,(cz+zExtent+h/2)/dz)
    for(let j=Math.max(0,Math.floor((cz-zExtent+h/2)/dz));j<endZ;j++){
      const z=j*dz-h/2-cz
      for(let i=Math.max(0,Math.floor((cx-xExtent+w/2)/dx));i<endX;i++){
        const x=i*dx-w/2-cx,k=j*cols+i
        const u=(c*x+s*z)/a,v=(c*z-s*x)/b
        const raw=(Math.sqrt(u*u+v*v)-1)*r,old=field[k]
        const d=raw>0?Math.max(raw,Math.sqrt(x*x+z*z)-Math.max(a,b)):raw
        const t=Math.max(0,1-Math.abs(old-d)/112)
        field[k]=Math.min(d,old)-t*t*t*112/6
      }
    }
  }
  // North: a cold high spine and a hook sheltering the lee side.
  spur(2460,-3940,1460,861,-.09)
  spur(3110,-4460,1260,710,-.41)
  spur(4410,-4610,996,382,.49)
  spur(1390,-4480,582,300,-.62)
  // The capital terrace is flanked by a long chain of rolling uplands.
  spur(3060,-1300,1620,880,.04)
  spur(4540,-1170,1480,682,.05)
  spur(5780,-1560,1010,478,-.65)
  spur(2990,-1930,758,390,-.16)
  // Two smaller outlying islands, a forked headland and a lagoon.
  spur(3080,1310,1350,866,.05)
  spur(4370,1160,993,446,-.42)
  spur(4180,1740,775,353,.48)
  spur(2170,3950,1340,899,.23)
  spur(3040,4420,1220,704,.48)
  spur(3880,4940,1020,327,.81)
  spur(1370,3240,663,293,-.72)
  // Detached reefs leave room for a continuous crossing on every lane.
  for(const reef of [
    [-1500,3035,219,149,-.46],[-1810,2920,94,51],[-2450,3100,148,102,.71],
    [-431,222,290,176,-.27],[-810,375,94,110],[-1450,-2450,270,155,.75],
    [-1790,-2720,98,160],[-2130,-5520,661,243,.38],[-2980,-5860,201,95],
    [712,-5540,474,166,-.44],[6220,-3550,560,273,.37],[6980,-3090,234,160],
    [7110,612,556,241,.6],[6440,1150,186,218],[5360,3590,730,325,-.81],
    [5030,4140,232,123],[715,5430,391,239,.2],[-83,5670,154,138],
    [-2750,5710,440,170,.53],[-3310,5270,190,140]
  ])spur(...reef)

  for(let j=0;j<rows;j++){
    const z=j*dz-h/2,route=Math.max(0,Math.min(3,Math.round((z+3900)/2600)))
    const p=ports[route],b=lanes[route],v=Math.abs(z-b.z)
    const headland=smooth((v-254)/414)
    for(let i=0;i<cols;i++){
      const k=j*cols+i,x=i*dx-w/2
      const rough=56*Math.sin(.0081*x+.013*z)+33*Math.sin(.018*z-.021*x)+
        23*Math.cos(.034*x+.029*z)+13*Math.sin(.047*z-.058*x)
      let d=field[k]+rough*(1-smooth((field[k]-44)/275))
      // The broad, nearly level deltas and terminals are independent of the
      // decorative coastline warping. The port mouths and ramps meet exactly.
      if(x<p.x+1250){
        const notch=route===1&&z>p.z?smooth((v-322)/360):headland
        const mix=(1-notch)*(1-smooth((x-p.x-570)/680))
        d+=(x-p.x-d)*mix
      }
      const u=x-b.x
      if(u>-875&&u<1800&&v<705){
        const shelf=1-(route===1&&z>b.z?smooth((v-325)/413):smooth((v-234)/475))
        const apron=shelf*smooth((u+875)/400)*(1-smooth((u-1100)/700))
        d+=(Math.max(-480,-u)-d)*apron
      }
      field[k]=d
      if(d>=-18)continue
      const ridge=Math.sin(.002*x-.0022*z)+.63*Math.cos(.005*z+.0027*x)
      const spurs=Math.sin(.009*z-.005*x)*Math.cos(.008*x+.002*z)
      const hills=95+43*ridge+13*spurs+.043*rough
      // Broad grass terraces taper into the hills. The roads, flight
      // lines and town centres sit on the flat interior of each shelf.
      const a=x<0?(x-p.x+345)/642:(u-476)/(route===1?934:676)
      const broad=Math.sqrt(a*a+(v/617)**2)
      const slope=.89+.12*ridge+.15*Math.sin(.008*x+.004*z)
      const taper=smooth((broad-1.015)/slope)
      const inland=smooth((-d-18)/245)
      relief[k]=(x<0?0:1.8)*smooth((-d-18)/70)+
        inland*hills*taper
    }
  }
  // Erode residual high-frequency peaks. The renderer adaptively subdivides
  // warped quads, so excessive relief noise is costly on the full chart.
  const bed=new Float32Array(relief.length)
  for(let n=0;n<6;n++){
    bed.set(relief)
    for(let j=1;j<rows-1;j++)for(let i=1;i<cols-1;i++){
      const k=j*cols+i,h=bed[k]
      if(h<=2)continue
      const band=bed[k-1]+bed[k+1]+bed[k-cols]+bed[k+cols]
      const corner=bed[k-cols-1]+bed[k-cols+1]+bed[k+cols-1]+bed[k+cols+1]
      relief[k]=(h*4+band*2+corner)*.0625
    }
  }
  const geo={cols,rows,field,relief,desert:false}
  return {geo,bases,docks,beaches,approach,towns,lanes,ports,focus,cityTarget}
}

// Connect each working harbour to its rear district with continuous roads.
// Extra west-coast quays are assembly points, not additional trench lines.
export function quartetDistricts(map){
  const {lanes,ports}=map.scenario,pads=[]
  for(const [i,p] of ports.entries()){
    if(i!==1)pads.push(...addBeachDistrict(map,p,point(p.x+61,p.z),0))
    const b=lanes[i]
    const road=(x,tx,z,tz=z)=>map.roads.push({w:5,coastal:true,path:[[x,z],[tx,tz]]})
    road(p.x-160,p.x-(i===1?525:320),p.z)
    road(b.x+160,b.x+(i===1?298:636),b.z)
    if(i===1){
      road(b.x+702,b.x+967,b.z)
      addPortDistrict(map,p.x-330,p.z-195)
      road(p.x-330,p.x-330,p.z,p.z-93)
    }else road(b.x+450,b.x+450,b.z,b.z+(i===2?85:-85))
  }
  capitalDistrict(map)
  return pads
}
