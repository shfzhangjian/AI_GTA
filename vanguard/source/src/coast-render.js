import * as T from 'three'
import {assembly,part,finish,lit} from './model-forge.js'
import {groundHeight} from './islands.js'
import {trenchDistance} from './city.js'

const steel=0x46515a,iron=0x333839,black=0x20292c,concrete=0x9c9b8c,cement=0x7d7b70
const brass=0xc8a461,rust=0x8a6344,umber=0x614d38
const sides=[-1,1]
const pillboxes=[]

// Build once per faction and keep the game's existing traversing gun, muzzle,
// firing effects, team markings and damage state. +Z faces the water.
export function addBunker(root){
  const {team}=root.userData
  if(!pillboxes[team])pillboxes[team]=casemate(team)
  root.getObjectByName('body').visible=false
  root.add(pillboxes[team].clone())
}
function casemate(team){
  const root=assembly(),m=part(root,'casemate')
  const stripe=team?0xb43123:0x2a69b0
  m.shell(cement,0,0,[[-1.29,6.61,6.27,1.35],[.23,6.61,6.27,1.35],[.35,6.39,6.05,1.16]])
  m.shell(concrete,0,0,[[.35,6.26,6.02,1.22],[1.04,5.93,5.66,1.03]])
  m.box(black,0,1.29,0,4.59,.59,4.12,.77)
  for(const s of sides){
    m.box(cement,0,1.31,s*2.223,.37,.59,.94,.09)
    for(const t of sides){
      m.box(concrete,s*2.16,1.285,t*2.035,1.34,.50,1.33,.45,.03)
      m.box(steel,s*1.49,1.26,t*2.45,.18,.47,.42)
    }
    m.box(steel,s,1.22,2.05,.37,.18,.52,.035)
    m.rod(iron,[s,1.24,2.29],[s,1.24,3.01],.065)
    m.rod(black,[s,1.24,2.92],[s,1.24,3.07],.09)
    m.box(iron,s,1.31,-2.01,.67,.46,.56)
  }
  m.shell(cement,0,0,[[1.49,5.97,5.71,1.17],[1.56,6.42,6.02,1.24]])
  m.shell(0xb4b2a6,0,0,[[1.56,6.43,6.04,1.24],[1.99,6.43,6.04,1.24],[2.12,6.14,5.76,1.09]])
  m.cyl(iron,0,2.14,0,2,.24,16)
  m.cyl(stripe,0,2.27,0,1.89,.078,16)
  for(const s of sides){
    m.box(stripe,0,1.74,s*3.03,1.74,.24,.05)
    m.box(stripe,s*3.22,1.74,0,.06,.24,1.94)
    m.box(steel,0,.63,s*2.98,1,.43,.13)
    m.box(black,0,.66,s*3.06,.86,.28,.057)
    for(let i=0;i<5;i++)m.box(concrete,-.34+i*.17,.655,s*3.10,.06,.27,.03)
    for(let i=0;i<3;i++){
      m.box(iron,s*2.65,2.15,(i-1)*.8,.42,.092,.75,.04)
      for(let j=0;j<4;j++)m.box(steel,s*2.65,2.22,(i-1)*.8+(j-1.5)*.17,.4,.045,.086)
    }
    m.box(iron,1.2*s,1.55,2.989,.63,.154,.17)
    m.box(lit(0xffad3f,1.2),1.2*s,1.55,3.08,.52,.074,.035)
    m.box(iron,s*1.08,.97,-2.91,.065,2.24,.13)
    m.box(steel,s*2.5,2.24,-1.46,.74,.26,.56,.08,.025)
    m.rod(iron,[s*2.5,2.34,-1.46],[s*2.5,3.68,-1.46],.035,6,.018)
    for(let i=0;i<4;i++)m.box(stripe,s*2.51,.69,(i-1.5)*.25,.13,1.27,.09)
  }
  for(let i=0;i<7;i++)m.box(steel,0,.22+i*.28,-3.04,2.18,.069,.087)
  const housing=finish(root).children[0]
  housing.material=finishMaterial(true)
  return housing
}

// Grain stays attached to each object even as selection or camera zoom
// changes. Anti-alias the weave before it becomes a subpixel pattern.
function finishMaterial(masonry=false){
  const mat=new T.MeshLambertMaterial({vertexColors:true})
  mat.customProgramCacheKey=()=>masonry?'coastal-concrete':'coastal-fabric'
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 surfacePosition;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n surfacePosition=position;')
    shader.fragmentShader='varying vec3 surfacePosition;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
      vec3 cell=surfacePosition;
      float pix=max(length(dFdx(cell)),length(dFdy(cell)));
      vec3 dust=fract(floor(cell*81.)*vec3(.1031,.1235,.1013));
      dust+=dot(dust,dust.zyx+11.751);
      float noise=fract((dust.x+dust.z)*dust.y);
      float level=1.-smoothstep(.015,.072,pix);
      vec3 mottles=fract(floor(cell*9.)*.1031);
      mottles+=dot(mottles,mottles.zyx+33.33);
      float grit=fract((mottles.x+mottles.z)*mottles.y);
      diffuseColor.rgb*=1.+(.32*noise-.16)*level+(.082*grit-.041)*(1.-smoothstep(.052,.23,pix));
      ${masonry?`
        float joint=abs(fract(cell.y*4.2)-.5);
        float grout=1.-smoothstep(.008,.024+min(.08,pix*2.),joint);
        diffuseColor.rgb*=1.-.24*grout*(1.-smoothstep(.012,.048,pix));
        diffuseColor.rgb*=.66+.34*smoothstep(.0,1.43,cell.y);
      `:`
        diffuseColor.rgb*=1.+.11*sin(147.*cell.z+8.*sin(cell.x*4.))*(1.-smoothstep(.006,.034,pix));
      `}`)
  }
  return mat
}

function master(name,paint){
  const root=assembly()
  paint(part(root,name))
  return finish(root).children[0].geometry
}
function sandbag(m){
  m.shell(0xffffff,0,0,[[-.125,.59,.24,.062],[-.078,.729,.43,.104],
    [.036,.761,.454,.122],[.097,.697,.398,.092],[.128,.45,.247,.09]])
  for(const side of sides)m.box(0xbdb6a2,0,.018,side*.227,.53,.019,.012)
  m.box(0xd0c5b0,.37,.008,0,.066,.075,.207,.029)
}
function obstacle(m){
  // Three rolled-steel beams with distinct flanges and bolted gussets.
  for(const [rx,ry,rz] of [[0,0,.82],[0,0,-.82],[1.38,.1,0]]){
    m.at(0,.64,0,rx,ry,rz,()=>{
      m.box(0x543f31,0,0,0,.23,2.49,.068)
      for(const sign of sides)m.box(rust,sign*.115,0,0,.053,2.5,.242)
      for(const sign of sides)m.box(0x392f2d,0,1.219*sign,0,.20,.048,.18)
    })
  }
  for(const sign of sides){
    m.box(iron,0,.64,sign*.254,.58,.48,.086,.04)
    for(const i of sides)for(const j of sides){
      m.rod(rust,[i*.167,.64+j*.131,sign*.295],[i*.167,.64+j*.131,sign*.329],.045,6)
    }
  }
}
function concertina(m){
  const length=2.84,turns=5,steps=60
  // Thin double-sided ribbons instead of many individual wire meshes.
  const vertex=(i,a,r)=>[i*length/steps-length*.5,.405+Math.sin(a)*r,Math.cos(a)*r]
  let last
  for(let i=0;i<=steps;i++){
    const angle=i*2*Math.PI*turns/steps
    const next=[vertex(i,angle,.326),vertex(i,angle,.36)]
    if(last)m.face(steel,[last[0],last[1],next[1],next[0]])
    if(i%9===0){
      const [x,y,z]=next[1]
      m.face(iron,[[x-.06,y,z],[x+.04,y,z],[x+.036,y+Math.sin(angle)*.127,z+Math.cos(angle)*.127]])
    }
    last=next
  }
  m.box(umber,-length*.5,.335,0,.11,1.32,.122)
  m.box(rust,-length*.5,.77,0,.117,.088,.126)
  for(const y of [.275,.672])m.box(steel,0,y,0,length,.022,.025)
}
function supplies(m){
  m.box(0x586042,0,.32,0,1.15,.69,.84,.054,.038)
  m.box(0x858360,0,.677,0,1.18,.096,.86,.043)
  for(const s of sides){
    m.box(iron,s*.38,.329,0,.061,.78,.91)
    m.box(brass,s*.35,.557,.459,.118,.112,.039)
  }
  m.box(0xb3a875,0,.377,.427,.25,.142,.017)
}
const temp=new T.Object3D(),tint=new T.Color()
function instances(group,geometry,material,name,poses,shadow=false){
  if(!poses.length)return
  const mesh=new T.InstancedMesh(geometry,material,poses.length)
  mesh.name=name
  mesh.castShadow=shadow
  mesh.receiveShadow=true
  poses.forEach(([x,y,z,yaw,width=1,height=1,depth=1,color=0xffffff,rise=0],i)=>{
    temp.rotation.set(0,yaw,rise,'YXZ')
    temp.position.set(x,y,z)
    temp.scale.set(width,height,depth)
    temp.updateMatrix()
    mesh.setMatrixAt(i,temp.matrix)
    mesh.setColorAt(i,tint.set(color))
  })
  group.add(mesh)
  return mesh
}

// Group instances by beach for culling. A camera over the strait cannot see
// thousands of tiny fittings on both islands.
export function addEarthworks(root,map,contacts){
  const {lanes,posts}=map.geo
  if(!lanes.length)return ()=>{}
  const groups=[]
  const mat=finishMaterial()
  const double=new T.MeshLambertMaterial({vertexColors:true})
  double.side=T.DoubleSide
  const bag=master('Sandbag',sandbag),gate=master('Shore obstacle',obstacle)
  const wire=master('Concertina',concertina),box=master('Equipment',supplies)
  const coarse=master('Distant sacks',m=>m.box(0xffffff,0,0,0,.77,.24,.435))
  const plank=master('Revetment',m=>m.box(0xffffff,0,0,0,1,1,1))
  const sacks=[0xa79161,0x918050,0xc2aa77,0xb99f73,0x857957,0x9f8d69]
  const height=(x,z)=>groundHeight(map,x,z)
  for(const team of new Set(lanes.map(l=>l.team))){
    const bags=[],gates=[],coils=[],crates=[],wall=[],boards=[]
    const group=new T.Group(),fine=new T.Group()
    group.name='Shore works'
    group.add(fine)
    root.add(group)
    const shore=map.scenario.beaches[team]
    const approach=map.scenario.approach[team]
    const axis=Math.atan2(shore.x-approach.x,shore.z-approach.z)
    const ca=Math.cos(axis),sa=Math.sin(axis)
    // Paired guide posts and sandbag checkpoints keep the central road legible.
    for(const side of sides){
      for(const d of [28,42,56,68]){
        const x=shore.x+ca*side*4.58+sa*d,z=shore.z-sa*side*4.58+ca*d
        const y=height(x,z)
        boards.push([x,y+.36,z,axis,.18,.88,.18,0xd5c9a8])
        boards.push([x,y+.652,z,axis,.19,.164,.19,0x8a3427])
      }
      const v=side>0?48:56
      for(let i=0;i<11;i++){
        const u=side*(7.4+.75*i),d=v+(i>7?(i-7)*.53:0)
        const x=shore.x+ca*u+sa*d,z=shore.z-sa*u+ca*d
        const y=height(x,z)
        for(let j=0;j<(i%6===1?3:4);j++){
          const stagger=.17*(j%2)
          bags.push([x+ca*stagger,y+.10+.211*j,z-sa*stagger,axis+(i>7?-.54*side:0),1,1,1,sacks[(i+2*j)%6]])
        }
        contacts.push([x,z,1.45,.72])
      }
      for(let i=0;i<4;i++){
        const u=side*(9+i*1.3),d=v+1.56
        const x=shore.x+ca*u+sa*d,z=shore.z-sa*u+ca*d
        crates.push([x,height(x,z),z,axis])
      }
    }

    for(const lane of lanes.filter(l=>l.team===team)){
      let n=0
      for(const line of lane.segments){
        const length=Math.hypot(line.dx,line.dz),count=Math.round(length/.764)
        const step=length/count,dx=line.dx/length,dz=line.dz/length
        const yaw=Math.atan2(-dz,dx)
        const sample=(d,o)=>[line.x+dx*d-dz*o,line.z+dz*d+dx*o]
        for(let i=0;i<count;i++,n++){
          const d=(i+.5)*step
          const [cx,cz]=sample(d,0),[ax,az]=sample(d-.5*step,0),[bx,bz]=sample(d+.5*step,0)
          const rise=Math.atan2(height(bx,bz)-height(ax,az),step)
          const floor=height(cx,cz)
          boards.push([cx,floor+.024,cz,yaw,step-.03,.074,1.25,n%3?umber:0x745e42,rise])
          for(const side of sides){
            const [x,z]=sample(d,1.6*side)
            if(trenchDistance(map.geo,x,z,1.29)<1.29)continue
            const forward=side!==lane.side
            const y=height(x,z)
            const [u,v]=sample(d,.879*side)
            const crown=Math.min(y,floor+.77)
            const h=Math.max(.38,crown-floor+.22)
            wall.push([u,crown-.5*h,v,yaw,step+.04,h,.14,n%2?0x67563e:0x7e6849,rise])
            if(n%2===0){
              const [p,q]=sample(d,.78*side)
              boards.push([p,crown-.5*h+.059,q,yaw,.112,h+.15,.112,0x4d3f2d,rise])
            }
            if(!forward&&n%11>3)continue
            const level=y+.103,tone=sacks[(3*i+n+team)%sacks.length]
            bags.push([x,level,z,yaw+.046*Math.sin(3*n),step/.78,1,1,tone,rise])
            if(n%8<3){
              const [px,pz]=sample(d+.28,side*1.57)
              bags.push([px,level+.209,pz,yaw-.047*Math.cos(n),step/.78,1,1,sacks[n%sacks.length],rise])
            }
          }
        }
      }
    }
    for(const post of posts.filter(p=>p.team===team)){
      const {yaw,v}=post,c=Math.cos(yaw),s=Math.sin(yaw)
      const pose=(u,d,angle=0)=>{
        const x=post.x+c*u+s*d,z=post.z-s*u+c*d
        contacts.push([x,z,1.5,.68])
        return [x,height(x,z),z,yaw+angle]
      }
      if(v===39||v===81){
        for(let i=-2;i<=2;i++){
          const [x,y,z,dir]=pose(i*2.84,-2.56)
          coils.push([x,y,z,dir,1,1,1,0xffffff,
            Math.atan2(height(x+c*1.42,z-s*1.42)-height(x-c*1.42,z+s*1.42),2.84)])
        }
        for(let i=-2;i<=2;i++)gates.push(pose(3.27*i,Math.sin(i*2.2)*.68,.74*Math.cos(i*4.77)))
      }else{
        for(const u of [-1.81,-.53,.75,2.03])crates.push(pose(u,0))
        crates.push(pose(.77,1.04,.11))
        const top=pose(-.53,0,-.068)
        top[1]+=.717
        crates.push(top)
        for(let i=0;i<7;i++){
          const [x,y,z,dir]=pose((i-3)*.765,-1.19)
          for(let j=0;j<3;j++)bags.push([x+c*j*.084,y+.11+.21*j,z-s*j*.084,dir,1,1,1,sacks[(i+j)%6]])
        }
      }
    }
    const near=instances(group,bag,mat,'Sandbag courses',bags,true)
    const far=instances(group,coarse,mat,'Distant sandbag courses',bags)
    groups.push({group,fine,shore,near,far})
    instances(group,gate,mat,'Steel barriers',gates,true)
    instances(group,box,mat,'Reserve equipment',crates,true)
    instances(group,plank,mat,'Timber facing',wall)
    instances(fine,wire,double,'Wire coils',coils)
    instances(fine,plank,mat,'Duckboards and stakes',boards)
  }
  return cam=>{
    const fp=cam.isPerspectiveCamera
    for(const {group,fine,shore,near,far} of groups){
      const dist=fp?Math.hypot(cam.position.x-shore.x,cam.position.z-shore.z):cam.right-cam.left
      group.visible=dist<(fp?950:1420)
      fine.visible=dist<(fp?376:270)
      near.visible=dist<(fp?285:126)
      far.visible=!near.visible
    }
  }
}
