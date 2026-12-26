import * as T from 'three'
import {path,spawn,step,mix,smooth,clamp} from './flight.mjs'
import {noise} from './terrain.mjs'
import {sunlight} from './world.js'

const {min,max,abs,floor}=Math
const passages=[
 // The glacier opens on the left. A succession of buttresses intrudes
 // from the right while the valley floor falls away under the pilot.
 [1,[[1710,435],[1785,99],[1842,36],[1874,5],[1887,1.3],[1917,15],[1947,.4],[1965,3],[1983,8],[2003,.1],[2046,0],[2066,4],[2079,.8],[2100,1.2],[2117,.45],[2140,12],[2160,6],[2180,1],[2200,.25],[2224,.15],[2250,9],[2297,25],[2336,9],[2380,8],[2405,2],[2425,.18],[2438,1.3],[2472,6],[2498,.64],[2514,0],[2538,6],[2563,10],[2590,27],[2625,63],[2745,410]]],
 [-1,[[2010,282],[2120,60],[2150,16],[2174,10],[2195,.82],[2211,.15],[2230,4.8],[2242,.33],[2259,1.16],[2277,8.1],[2294,5.1],[2319,2.3],[2337,.1],[2360,7],[2382,21],[2399,11],[2441,.88],[2454,0],[2475,2],[2499,5],[2522,14],[2558,31],[2596,11],[2620,4],[2641,.22],[2659,.8],[2676,4.4],[2695,13],[2725,67],[2840,345]]],
 // Opposing spurs in the gorge. These patterns are deliberately out of phase.
 [-1,[[3230,180],[3300,53],[3337,6],[3354,.05],[3364,.8],[3378,7],[3407,14],[3424,9],[3440,23],[3477,4],[3495,0],[3520,.25],[3540,2],[3554,.1],[3569,.25],[3587,5],[3628,10],[3652,1],[3680,14],[3720,22],[3780,166]]],
 [1,[[3260,205],[3310,41],[3350,19],[3377,1],[3395,.35],[3400,2],[3418,0],[3430,.75],[3455,18],[3469,22],[3497,6],[3518,.4],[3534,0],[3547,.25],[3574,6],[3592,.2],[3627,0],[3645,5],[3676,1],[3708,.1],[3724,3],[3770,72],[3815,173]]]
]

// Find the envelope of the same three flights the game can make with no input.
// Interpolate at fixed world stations to avoid quantisation in the rock mesh.
function envelope(){
 const bounds=[new Float32Array(3821).fill(-1e4),new Float32Array(3821).fill(-1e4)]
 for(let gear=0;gear<3;gear++){
  const p=spawn(gear)
  let k=1710
  while(k<=3820&&p.time<190){
   const x=p.x,s=p.s
   step(p,{assist:true})
   while(k<=3820&&p.s>=k){
    const u=mix(x,p.x,(k-s)/(p.s-s))
    bounds[0][k]=max(bounds[0][k],-u)
    bounds[1][k]=max(bounds[1][k],u)
    k++
   }
  }
 }
 return bounds
}

function profile(keys,s){
 let i=1
 while(i<keys.length-1&&keys[i][0]<s)i++
 const [a,r]=keys[i-1],[b,t]=keys[i]
 const f=clamp((s-a)/(b-a))
 return mix(r,t,.62*smooth(0,1,f)+.38*f)
}

// The same triangles drive contact, proximity and rendering. Sample finer bins
// at body height. The ends and the lips dive into the native mountain surface.
function spur(side,keys,lane,mat){
 const start=keys[0][0],end=keys.at(-1)[0],ice=start<2300
 const levels=[]
 for(let h=-144;h< -24;h+=ice?6:12)levels.push(h)
 for(let h=-24;h< -8;h+=2)levels.push(h)
 for(let h=-8;h<8;h+=.5)levels.push(h)
 for(let h=8;h<30;h+=1.375)levels.push(h)
 for(let h=30;h<=170;h+=5)levels.push(h)
 const rows=levels.length,count=(end-start)*2+1
 const xyz=new Float32Array(rows*count*3)
 const shade=new Float32Array(rows*count),crease=new Float32Array(rows*count)
 const indices=[]
 const low=new Float32Array(count)
 const offset=side*49.27
 for(let i=0;i<count;i++){
  const s=start+.5*i,k=floor(s)
  const y0=low[i]=path(s)
  const bound=side*mix(lane[k],lane[k+1],s-k)
  const d=profile(keys,s)
  const rim=ice?64:48
  const ledge=rim+19*noise(s/36,offset)+9*noise(s/13,offset)
  let exposure=.5
  for(let j=0;j<rows;j++){
   const h=levels[j],n=i*rows+j,y=y0+h
   const sideFolds=smooth(3,28,abs(h))
   // A steeply inclined joint set cut by smaller strata. Preserve the
   // hard lips while breaking up the exposed facets at three smaller scales.
   const warp=noise(y*.053,s*.084+offset)
   const across=(s-.28*y)+warp*.56,along=(.91*y+.36*s)+warp*.36
   const shear=abs(noise(across/16,along/47+offset))
   const fold=abs(noise(across/6.5+offset,along/22))
   const flake=abs(noise(across/2.6,along/3.9+offset))
   const notch=abs(noise((s+.31*y)/9,along/2.5+offset))
   const chip=noise(s*1.01+offset,y*.87)
   const fault=5.5*max(.0,.17-notch)**1.55
   const detail=(.65*shear+.9*fold+.46*flake+.15*chip+fault)
   const scratch=abs(noise(.033*across,.015*along+offset))
   let gap=1.36+d+detail*(.81+.22*min(4,d)+3.8*sideFolds)
   gap+=sideFolds*(scratch*7+warp*2.8+3.1)
   gap+=smooth(ledge-23,ledge+78,h)*(ice?395:163)
   gap+=max(0,h-ledge-24)*(ice?.87:.42)
   if(h<0)gap+=smooth(8,89,-h)*(.08*d+9*noise(s/45,offset+2)+2)
   const x=bound+side*gap
   if(i%18===0&&(j%10===0||j===rows-1))exposure=sunlight(x,y,s)
   xyz[n*3]=x;xyz[n*3+1]=y;xyz[n*3+2]=-s
   if(i%18===0)shade[n]=exposure
   else shade[n]=shade[n-rows]
   const shadeToe=smooth(ice?-85:-17,ice?-42:3,h)
   crease[n]=clamp(.92+.11*chip+.07*warp-.23*shear-.16*flake-.76*fault,.28,1)*(.43+.57*shadeToe)
   if(i&&j){
    const a=n-rows-1,b=n-rows,c=n-1
    if(side>0)indices.push(a,b,n,a,n,c)
    else indices.push(a,n,b,a,c,n)
   }
  }
 }
 // Coarse horizon samples are inexpensive but must be continuous in both axes.
 for(let i=0;i<count;i+=18){
  for(let j=0;j<rows-1;j+=10){
   const a=i*rows+j,b=i*rows+min(j+10,rows-1)
   for(let k=a+1;k<b;k++)shade[k]=mix(shade[a],shade[b],(k-a)/(b-a))
  }
 }
 for(let i=0;i<count;i++){
  for(let j=0;j<rows;j++){
   const a=i-i%18,b=min(a+18,count-1),n=i*rows+j
   shade[n]=mix(shade[a*rows+j],shade[b*rows+j],(i-a)/(b-a||1))
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.BufferAttribute(xyz,3))
 geometry.setAttribute('shade',new T.BufferAttribute(shade,1))
 geometry.setAttribute('cavity',new T.BufferAttribute(crease,1))
 geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingSphere()
 const mesh=new T.Mesh(geometry,mat)
 mesh.name='Cliff '+(side>0?'R':'L')+' '+start
 function gap(x,y,s){
  if(s<start||s>end)return 1e3
  const t=(s-start)*2,i=min(count-2,floor(t)),u=t-i
  const h=y-mix(low[i],low[i+1],u)
  if(h<levels[0]||h>levels.at(-1))return 1e3
  let l=0,r=rows-1
  while(r-l>1){const m=(l+r)>>1;if(levels[m]<h)l=m;else r=m}
  const v=(h-levels[l])/(levels[r]-levels[l]),a=(i*rows+l)*3,b=a+rows*3
  const edge=xyz[a]*(1-max(u,v))+xyz[b+3]*min(u,v)+(u>v?xyz[b]:xyz[a+3])*abs(u-v)
  return side*(edge-x)
 }
 return {mesh,gap}
}

export function createWalls(scene){
 const rock=scene.children.find(o=>o.userData.bake).material
 // The bottleneck is sheltered from the direct beam. Modulate the native
 // valley floor as the cliff closes in, keeping the rock face at sky exposure.
 const old=rock.onBeforeCompile
 rock.onBeforeCompile=function(shader,...args){
  old.call(this,shader,...args)
  shader.fragmentShader=shader.fragmentShader.replace('gl_FragColor=vec4(mist(col,P),1.);',`
    float canyon=smoothstep(3290.,3370.,-P.z)*(1.-smoothstep(3680.,3780.,-P.z));
    float shadow=canyon*(1.-smoothstep(22.,76.,abs(P.x+55.)))*smoothstep(.28,.75,n.y);
    col*=mix(vec3(1.),vec3(.35,.45,.58),shadow);
    gl_FragColor=vec4(mist(col,P),1.);`)
 }
 const mat=rock.clone()
 mat.name='Jointed granite';mat.uniforms=rock.uniforms
 mat.vertexShader='attribute float cavity;\n'+mat.vertexShader.replace('occlusion=.81+.19*shade;','occlusion=cavity;')
 mat.fragmentShader=mat.fragmentShader
  .replace('grasses=smoothstep','grasses=.095*smoothstep')
  .replace('float dif=max','float dif=.023+.887*max')
  .replace('vec3 amb=vec3(.285,.427,.594)*ao;', 'vec3 amb=vec3(.322,.47,.65)*ao;')
  .replace('vec3 col=base*','base*=mix(vec3(.73,.89,1.11),vec3(.97,.99,1.02),lightVal); vec3 col=base*')
 const lanes=envelope()
 const walls=passages.map(([side,keys])=>spur(side,keys,lanes[side>0?1:0],mat))
 for(const wall of walls)scene.add(wall.mesh)
 function gap(x,y,s){
  return min(walls[0].gap(x,y,s),walls[1].gap(x,y,s),walls[2].gap(x,y,s),walls[3].gap(x,y,s))
 }
 function hit(x,y,s){return gap(x,y,s)<.72?'岩壁':null}
 hit.gap=gap
 return hit
}
