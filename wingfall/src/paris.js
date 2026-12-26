import * as T from 'three'
import {random} from './flight.mjs'

const {abs,min,max,sin,cos,sqrt,hypot,PI}=Math
const signs=[-1,1],V=T.Vector3
const iron=0x886448,shade=0x503f35,sun=0xac8766,bronze=0x6a4e39,glass=0x40565b
const stone=0xe2d4b8,carve=0xf3e5c9,edge=0xbbad96,dark=0x847a69
const piers=[[4,61,44],[13,56.3,39.6],[23,51.7,34.8],[34,47.1,30.5],[45,42.6,26.2],
 [57,38.1,21.9],[66,34.6,19.7],[76,31.1,16.2],[86,28,13],[96,25.1,10.2],[106,22.6,7.7],
 [115.5,20.3,5.7],[128,18,3.8],[140,15.9,2.1],[152,14,0]]
const spire=[[152,14],[167,12.5],[183,11.3],[200,10],[219,8.9],[238,8.05],[258,7.35],[276,6.84]]
// The underside and collision envelope share the same elliptical rib.
const rib=x=>sqrt(max(0,1-(x/47.5)**2))*44.8+2.3
const translate=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
function material(metal){
 const n=256,px=new Uint8Array(n*n*4),r=random(1221)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   let v=208+39*r()+6*cos(x*.17+cos(y*.11))+6*sin((x-y)*PI/32)
   if(!metal){
    const k=y>>5,u=(x+32*(k%2))%64
    v+=11*cos(4*k+((x+32*(k%2))>>6)*37)
    if(!(y%32)||u===0)v*=.59
    if(y%32===1||u===1)v*=1.12
   }else if(x%32===0)v*=.78
   const p=4*(y*n+x);px[p]=px[p+1]=px[p+2]=min(255,v);px[p+3]=255
 }
 const t=new T.DataTexture(px,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4;t.needsUpdate=true
 const m=new T.MeshStandardMaterial({roughness:metal?.62:.88,metalness:metal?.31:.012,map:t,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 monumentP;\n'+s.vertexShader.replace('#include <project_vertex>', `
     monumentP=(instanceMatrix*vec4(transformed,1.)).xyz;
     #include <project_vertex>`)
   s.fragmentShader='varying vec3 monumentP;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    vec3 pos=monumentP;
    vec3 tileN=abs(cross(dFdx(pos),dFdy(pos)));
    vec2 uvStone=tileN.y>max(tileN.x,tileN.z)?pos.xz:(tileN.z>tileN.x?pos.xy:pos.zy);
    diffuseColor.rgb*=texture2D(map,uvStone*.14).rgb;
    diffuseColor.rgb*=.68+.32*smoothstep(.05,3.7,pos.y);`)
 }
 return m
}
function kit(scene,z,metal){
 const group=new T.Group(), rng=random(metal?671:113),boxes=[],blobs=[]
 group.position.set(36,198,-z);scene.add(group)
 const matrix=new T.Matrix4(),q=new T.Quaternion(),up=new V(0,1,0),axis=new V(),o=new V(),size=new V()
 const add=(arr,x,y,z,w,h,d,c,k=1)=>arr.push([matrix.compose(o.set(x,y,z),q,size.set(w,h,d)).clone(),new T.Color(c).multiplyScalar(k*(.91+rng()*.16))])
 const box=(x,y,z,w,h,d,c,k=1,rot=0)=>{q.setFromAxisAngle(axis.set(0,0,1),rot);add(boxes,x,y,z,w,h,d,c,k)}
 const blob=(x,y,z,w,h,d,c,k=1,rot=0)=>{q.setFromAxisAngle(axis.set(0,0,1),rot); add(blobs,x,y,z,w,h,d,c,k)}
 function bar(a,b,w,c,d=w,k=1,rounded=false){
   axis.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
   let h=axis.length();if(h<.001)return
   q.setFromUnitVectors(up,axis.normalize())
   add(rounded?blobs:boxes,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,w,h*(rounded?1.22:1)+.026,d,c,k)
 }
 function finish(){
   const m=material(metal)
   for(const [arr,geo] of [[boxes,new T.BoxGeometry()],[blobs,new T.SphereGeometry(.5,7,5)]]){
     if(!arr.length)continue
     const mesh=new T.InstancedMesh(geo,m,arr.length)
     arr.forEach(([a,c],i)=>{mesh.setMatrixAt(i,a);mesh.setColorAt(i,c)})
     mesh.receiveShadow=true
     group.add(mesh)
   }
   // Ground projection of the iron truss and cornices, in the same direction
   // as the main sun. Restrict to each plaza, leaving surrounding roofs clear.
   if(typeof document!=='undefined'){
    const span=metal?160:68,res=metal?1024:512
    const c=document.createElement('canvas');c.width=c.height=res
    const p=c.getContext('2d')
    p.translate(res*.5,res*.5);p.scale(res/span,res/span)
    p.strokeStyle='#162031';p.lineCap='square'
    for(const [m] of boxes){
      const e=m.elements
      if(e[13]>98)continue
      const x=e[12]+e[13]/.91,y=e[14]+.49*e[13]/.91
      const w=hypot(e[0],e[1],e[2]),d=hypot(e[8],e[9],e[10])
      if(max(w,d)>1.55){
       // Project all three basis edges. A slab has a different footprint
       // from that of a raking beam even if both have the same centre.
       const vertices=[]
       for(const a of signs)for(const b of signs)for(const k of signs){
        const h=(a*e[1]+b*e[5]+k*e[9])*.5/.91
        vertices.push([x+h+(a*e[0]+b*e[4]+k*e[8])*.5,y+h*.49+(a*e[2]+b*e[6]+k*e[10])*.5])
       }
       p.fillStyle='#162031'
       for(const face of [[0,1,3,2],[0,1,5,4],[0,2,6,4],[4,5,7,6],[2,3,7,6],[1,3,7,5]]){
        p.beginPath();for(const i of face)p.lineTo(...vertices[i]);p.closePath();p.fill()
       }
       continue
      }
      p.lineWidth=Math.max(.16,w,d)
      const dx=.5*(e[4]+e[5]/.91),dy=.5*(e[6]+.49*e[5]/.91)
      p.beginPath();p.moveTo(x-dx,y-dy);p.lineTo(x+dx,y+dy);p.stroke()
    }
    p.globalCompositeOperation='destination-in'
    for(let v of [0,1]){
     const a=span*.5,g=p.createLinearGradient(v?0:-a,v?-a:0,v?0:a,v?a:0)
     for(let t of [0,.11,.89,1])g.addColorStop(t,t===0||t===1?'transparent':'#000')
     p.fillStyle=g;p.fillRect(-a,-a,span,span)
    }
    const map=new T.CanvasTexture(c);map.anisotropy=4
    const s=new T.Mesh(new T.PlaneGeometry(span,span),new T.MeshBasicMaterial({map,transparent:true,opacity:metal?.48:.55,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
    s.rotation.x=-PI/2;s.position.y=.145;group.add(s)
   }
   return group
 }
 return {box,blob,bar,finish,rng}
}
function tower(scene){
 const {bar,box,finish}=kit(scene,5620,true)
 function bay(a,b,c,d,w,h,split){
   bar(a,c,w,bronze);bar(b,d,w,iron)
   bar(a,b,h,shade);bar(c,d,h,bronze)
   bar(a,d,h,iron);bar(b,c,h,sun)
   if(!split)return
   const U=translate(a,b,.5),V=translate(c,d,.5)
   const L=translate(a,c,.5),R=translate(b,d,.5)
   bar(L,R,h*.76,shade);bar(U,V,h*.66,bronze)
   for(const m of [U,V])for(const n of [L,R])bar(m,n,h*.63,iron)
   // Diagonal gussets at riveted joints.
   for(const [m,n] of [[a,d],[c,b],[b,c],[d,a]])bar(m,translate(m,n,.13),h*2.1,shade,h*1.18)
 }
 for(const i of signs)for(const l of signs){
   const u=i*52.5,v=l*52.5
   box(u,2.3,v,19.9,4.6,19.9,0xb1a48d)
   box(u,4.23,v,20.3,.75,20.3,0xd9c7aa)
   box(u,.55,v,21,.9,21,0x6b6055)
   const at=(k,x,z)=>[piers[k][1+x]*i,piers[k][0],piers[k][1+z]*l]
   for(let j=1;j<piers.length;j++){
     for(const [s,t,a,b] of [[0,0,0,1],[0,1,1,1],[1,0,1,1],[0,0,1,0]]){
       bay(at(j-1,s,t),at(j-1,a,b),at(j,s,t),at(j,a,b),j<7?1.26:1.04,j<7?.53:.42,true)
     }
     const center=k=>translate(at(k,0,0),at(k,1,1),.46)
     bar(center(j-1),center(j),2.48,shade,2.48,.64)
     for(const side of signs){
       const p=k=>translate(at(k,0,0),at(k,1,1),.39+side*.088)
       bar(p(j-1),p(j),.42,sun)
     }
   }
 }
 for(const i of signs)for(const l of signs){
   const at=(k,s)=>[i*spire[k][1],spire[k][0],l*s*spire[k][1]]
   const p=(k,s)=>[l*s*spire[k][1],spire[k][0],i*spire[k][1]]
   for(let k=1;k<spire.length;k++){
     bay(at(k-1,0),at(k-1,1),at(k,0),at(k,1),.74,.32,true)
     bay(p(k-1,0),p(k-1,1),p(k,0),p(k,1),.74,.32,true)
   }
 }
 box(0,209,0,5,139,5,shade)
 for(const s of signs)for(const swap of [0,1]){
   const pt=(x,y,z)=>swap?[z*s,y,x]:[x,y,z*s]
   const across=(x,y,z,w,h,d,c)=>{let a=pt(x,y,z);box(...a,swap?d:w,h,swap?w:d,c)}
   for(const offset of [-4,4]){
     const curve=(j,up=0)=>{let a=PI*j/64,y=2.3+44.8*sin(a)+up
        return pt(47.5*cos(a),y,53.7-.421*y+offset)}
     for(let j=0;j<64;j++){
       const a=curve(j),b=curve(j+1),c=curve(j,2.25),d=curve(j+1,2.25)
       bar(a,b,.49,sun,.66);bar(c,d,.46,bronze,.61)
       bar(a,d,.23,iron);bar(b,c,.21,iron)
       if(!(j%2))bar(a,c,.2,shade)
       const x=47.5*cos(PI*j/64),end=pt(x,54.6,31+offset)
       if(abs(x)<35)bar(c,end,.29,bronze)
       if(offset===-4)bar(a,pt(x,a[1],53.7-.421*a[1]+4),.48,bronze)
     }
   }
   for(let j=-7;j<7;j++){
     const x=j*4.46,t=x+4.46
     const point=(x,dy)=>pt(x,rib(x)+dy,57.8-.421*(rib(x)+dy))
     const A=point(x,2.3),B=point(t,2.3)
     bar(A,pt(t,54.9,35),.25,sun);bar(B,pt(x,54.9,35),.23,iron)
     const f=(x+t)*.5,y=rib(f)+1.05
     for(let k=0;k<12;k++){
       const a=k*PI/6
       const circ=b=>pt(f+.86*cos(b),y+.86*sin(b),58.36-.421*(y+.86*sin(b)))
       bar(circ(a),circ(a+PI/6),.132,sun)
     }
   }
   for(const [y,r,count] of [[57.3,38,35],[115.5,21.6,24],[276,9,12]]){
     across(0,y-.72,r,2*r,3.6,.74,bronze)
     across(0,y+.34,r+.52,2*r+.85,1.27,.61,shade)
     across(0,y+2.4,r-1.45,2*r-3,2.73,.63,glass)
     for(const h of [-2.46,-1.06,.87,3.87,5.35])across(0,y+h,r+.22,2*r+1.4,h===5.35?.13:.36,1,sun)
     for(let k=0;k<count;k++){
       let x=r*((k+.5)*2/count-1)
       across(x,y+2.54,r-1,.22,3.03,.5,iron)
       across(x,y+4.6,r+.5,.11,1.5,.13,sun)
       across(x,y+.22,r+.88,.27,.34,.25,0xffce83)
     }
     for(const h of [y-2.3,y+3.83])across(0,h,r*.7,2*r,.43,r*.62,bronze)
     for(let j=-5;j<=5;j++){
       const x=j*r*.18
       bar(pt(x,y-2,r*.32),pt(x,y-2,r),.45,shade)
       bar(pt(x,y-.72,r*.82),pt(x,y-.72,-r*.82),.27,iron)
     }
   }
 }
 for(const [y,r,h,c] of [[282,12,9,iron],[288,16,3,shade],[291,8,4,sun],[300,5,17,iron],[313,2,10,stone],[323,1,12,carve],[329.5,.81,1,0xff3b13]])box(0,y,0,r,h,r,c)
 return finish()
}
function arc(scene){
 const {box,bar,blob,rng,finish}=kit(scene,5840,false)
 const width=44.8,depth=22.4,r=7.38,spring=21.86
 const pier=(width/2-r)*.5,cx=width*.5-pier
 const top=32.89
 // Central barrel vault and the two perpendicular, smaller gates.
 function vault(a,b,y0,y1,x,width,side,coffer){
   const cuboid=(xp,y,z,w,h,d,col,k=1)=>side?box(x+z,y,xp,d,h,w,col,k):box(xp,y,z,w,h,d,col,k)
   const pt=(t,r,z)=>side?[x+z,y0+r*sin(t),r*cos(t)]:[r*cos(t),y0+r*sin(t),z]
   const narrow=side?.6:1
   for(let j=0;j<70;j++){
     const X=(2*(j+.5)/70-1)*a,low=y0+sqrt(a*a-X*X)
     cuboid(X,(y1+low)/2,0,2*a/70+.025,y1-low+.015,width,stone,.76)
   }
   for(let j=0;j<35;j++){
     const t=j*PI/35,u=t+PI/35
     for(let i of signs){
       const z=(width*.5+.18)*i
       const mid=pt((t+u)/2,a+b/2,z)
       const k=j===17?1.19:.89+rng()*.13
       bar(pt(t,a+.07,z),pt(t,a+b*k,z),a*.092*k,stone,.76,.87+rng()*.16)
       for(let [dr,sz,c] of [[a,.23,edge],[a+b,.28,edge],[a+b-.2,.17,carve],[a+b+.21,.115,carve],[a+.28,.105,carve]]){
         bar(pt(t,dr,z+.25*i),pt(u,dr,z+.25*i),sz*narrow,c,.3*narrow)
       }
       if(!side&&j===17)blob(mid[0],mid[1],mid[2]+.4*i,1.38,2.92,1.31,carve)
     }
   }
   if(!coffer)return
   for(let j=0;j<15;j++){
     const t=PI*j/15,u=t+PI/15,phi=(t+u)*.5
     for(let k=0;k<13;k++){
       const z=width*((k+.5)/13-.5),v=width/26
       const X=a*cos(phi),Y=y0+a*sin(phi),rot=phi-PI/2
       box(X,Y,z,1.56,.22,2*v,dark,.6,rot)
       for(const dir of signs){
         bar(pt(dir===1?t:u,a-.185,z-v),pt(dir===1?t:u,a-.185,z+v),.22,stone,.22,.78)
         bar(pt(t,a-.16,z+dir*v),pt(u,a-.16,z+dir*v),.2,stone,.19,.68)
       }
       blob(...pt(phi,a-.18,z),.53,.29,.53,carve,.68,rot)
       for(let n=0;n<6;n++){
         const alpha=n*PI/3
         blob(...pt(phi+cos(alpha)*.046,a-.167,z+sin(alpha)*.34),.31,.21,.32,stone,.76,rot)
       }
     }
   }
 }
 vault(r,2.45,spring,top,0,depth,false,true)
 for(const dir of signs){
   const x=cx*dir,rr=4.15
   vault(rr,1.58,14.1,top,x,pier*2,true,false)
   for(const s of signs){
     const z=s*(rr+depth/2)/2,w=depth/2-rr
     box(x,top/2,z,pier*2,top,w,stone)
     for(const [y,h,d,c] of [[.71,1.38,.47,edge],[1.58,.32,.58,carve],[2.04,.65,.32,stone],[2.48,.24,.39,carve],[14,.48,.3,stone],[14.35,.19,.37,edge]]){
       box(x,y,z,pier*2+d*2,h,w+d*2,c)
     }
     // Carved names and borders at the pedestrian entry.
     for(const sign of signs){
       const u=x+sign*(pier+.06)
       box(u,8.4,z,.13,9.91,5.91,edge,.81)
       box(u+sign*.079,8.4,z,.073,9.64,5.61,stone,.82)
       for(let j=0;j<30;j++)for(let k=-1;k<=1;k++){
         box(u+sign*.122,4+.296*j,z+1.64*k,.057,.057,.55+rng()*.74,edge,.5)
       }
     }
   }
   box(x,26.56,0,pier*2,12.68,depth,stone)
   for(const [y,h,off,c] of [[20.55,.24,.36,edge],[20.92,.46,.42,stone],[21.49,.68,.37,stone],[21.92,.22,.61,carve],[22.21,.22,.31,edge]])box(x,y,0,pier*2+off*2,h,depth+off*2,c)
 }
 box(0,40.79,0,width,15.84,depth,stone)
 for(const [y,h,offset,c] of [[32.85,.45,.18,edge],[33.6,1.1,.43,stone],[34.3,.28,.83,carve],[35.07,1.31,.38,stone],[35.86,.31,.72,carve],[37.67,3.38,.14,edge],[39.46,.31,.49,carve],[40.03,.71,.75,stone],[40.47,.21,.96,dark],[40.95,.73,1.39,carve],[41.43,.24,1.58,stone],[42.14,1.17,.33,stone],[42.82,.42,.66,carve],[45.04,3.95,.19,stone],[47.3,.32,.54,edge],[47.97,.88,.54,stone],[48.71,.48,.81,carve],[49.1,.23,.89,edge],[49.53,.64,.36,stone]])box(0,y,0,width+2*offset,h,depth+2*offset,c)
 // Heraldic shields, dentil course, rooftop parapet and a procession frieze.
 for(const d of signs)for(const side of [0,1]){
   const span=side?depth:width,pos=side?width/2:depth/2
   const pt=(x,y,z)=>side?[(pos+z)*d,y,x]:[x,y,(pos+z)*d]
   const barAt=(x,y,z,w,h,l,c,k=1)=>box(...pt(x,y,z),side?l:w,h,side?w:l,c,k)
   for(let i=0;i<(side?22:44);i++){
     const x=span*((i+.5)/(side?22:44)-.5)
     barAt(x,40.39,.86,.48,.63,.68,carve)
     barAt(x,50.24,-.13,.069,1.43,.06,shade)
   }
   barAt(0,50.9,-.15,span,.076,.09,bronze)
   barAt(0,50.49,-.15,span,.05,.06,bronze)
   let count=side?6:12
   for(let i=0;i<count;i++){
     const x=span*((i+.5)/count-.5)
     barAt(x,44.97,.26,3.41,3.84,.28,edge)
     barAt(x,44.97,.42,3.09,3.52,.17,stone)
     blob(...pt(x,45.21,.51),side?.62:2.14,2.23,side?2.14:.62,edge)
     blob(...pt(x,45.21,.64),side?.53:1.76,1.99,side?1.76:.53,carve)
     barAt(x,45.01,.91,1.21,.081,.034,dark)
     for(const q of signs)barAt(x+q*1.23,44.97,.53,.28,2.53,.27,carve)
   }
   for(let i=0;i<55;i++){
     const x=span*((i+.5)/55-.5)
     const h=rng()*.47
     blob(...pt(x,38.56-h,.32),.54,.62,.52,carve,.89)
     blob(...pt(x,37.43-h,.34),.86,1.77,.74,stone,.92,rng()*.84-.42)
     for(const v of signs)bar(pt(x,37.17,.36),pt(x+v*.64,36.18,.34),.26,stone,.31)
     if(i%3===0)bar(pt(x+.25,37.4,.76),pt(x-.85,39.3,.53),.105,carve)
   }
 }
 // High relief groups. Each figure is cut from overlapping, tapered masses
 // for the cloak, arms, cuirass, greaves, raised sword and feathered wings.
 function relief(x,y,z,h,side,pose,wing){
   const pt=(a,b,c)=>[x+side*h*a,y+b*h,z*(11.39+h*c)]
   const ball=(a,b,c,w,k,t,col,rot=0)=>blob(...pt(a,b,c),h*w,h*k,h*t,col,.91,rot*side)
   const limb=(a,b,w,c)=>bar(pt(...a),pt(...b),w*h,c,w*h,.92,true)
   ball(0,.48,.066,.35,.73,.26,edge,.06)
   ball(.012,.639,.152,.29,.35,.22,stone,-.17)
   ball(-.008,.85,.16,.099,.18,.089,stone)
   ball(-.023,.907,.166,.149,.178,.156,carve)
   ball(-.018,.869,.197,.090,.086,.084,stone)
   ball(-.035,.935,.224,.107,.016,.051,edge,.07)
   ball(.021,.605,.117,.29,.43,.23,stone,.16)
   for(let f=-2;f<3;f++){
    const m=f*.036
    limb([m-.065,.54,.213],[m-.156,.29+.055*cos(f),.18],.041,stone)
   }
   ball(-.03,.965,.159,.175,.109,.183,edge,-.29)
   ball(-.04,.906,.232,.026,.061,.038,stone)
   for(const m of signs){
     const knee=[m*.123+.091*pose,.27+.065*pose*m,.18+.06*m],ankle=[m*.186-.106*pose,.046,.14]
     limb([.042*m,.49,.136],knee,.142,stone);limb(knee,ankle,.109,carve)
     ball(ankle[0]-.042,.035,.17,.153,.081,.172,stone,.1)
     const elbow=[m*.242,.626+.138*m*pose,.19],hand=[m*.315,.69+.229*m*pose,.235]
     limb([m*.089,.738,.14],elbow,.103,carve);limb(elbow,hand,.082,stone)
     if(m*pose>.51){
       bar(pt(...hand),pt(m*.45,1.27,.221),.021*h,carve)
       bar(pt(m*.272,.95,.23),pt(m*.394,.908,.23),.018*h,stone)
     }else{
       const px=hand[0],py=hand[1]-.11
       ball(px,py,.231,.238,.27,.068,edge,-.42)
       ball(px,py,.264,.19,.219,.042,carve,-.42)
       ball(px,py,.281,.088,.086,.055,stone)
     }
     if(wing){
       for(let j=0;j<9;j++)limb([m*.08,.65,.093],[m*(.58-.035*j),.92+.026*j,.097],.074,carve)
     }
   }
   for(let i=-2;i<=2;i++)limb([i*.047,.559,.21],[i*.067,.379+.017*cos(i),.25],.05,stone)
 }
 for(const d of signs)for(const side of signs){
   const x=cx*side
   box(x,2.88,d*12.29,10.66,1.13,2.74,edge)
   box(x,3.6,d*12.46,10.94,.41,3.04,carve)
   box(x,5.23,d*12.25,9.45,3.22,2.18,stone)
   for(let i=0;i<24;i++)blob(x+7.99*(rng()-.5),4.91+rng()*1.9,d*12.63,1.24+rng(),2.8+rng(),1.76,edge,.75,rng())
   relief(x+side*.67,10.17,d,7.51,-side,side>.01?.93:-.85,side>0)
   relief(x,6.81,d,6.31,side,.81,false)
   relief(x+side*2.05,5.91,d,5.85,-side,-.67,false)
   relief(x-side*2.93,6.21,d,4.6,-side,.31,false)
   relief(x-.5*side,5.44,d,3.62,-side,-.61,false)
   blob(x-1.83*side,9.52,d*13.08,2.08,2.23,.53,edge)
   blob(x-1.83*side,9.52,d*13.33,1.56,1.76,.35,carve)
   box(x,27.4,d*11.24,12.58,7.69,.35,edge)
   box(x,27.4,d*11.47,12.04,7.14,.25,stone)
   box(x,24.17,d*11.61,11.8,.73,.78,edge)
   for(let j=-2;j<=2;j++){
     const k=x+j*2.04
     blob(k,24.54,d*11.98,2.46,.79,1.44,edge,.71)
     const h=3.91+rng()*1.27
     relief(k,24.64,d,h,j===-2||j===0?-1:1,rng()*2-1,false)
     if(j!==0)bar([k+.33,25.15,12.3*d],[k+j*.34,30.61,12.14*d],.072,carve)
   }
 }
 return finish()
}
function widthAt(a,y){
 for(let i=1;i<a.length;i++){
   if(y<=a[i][0])return translate(a[i-1],a[i],max(0,(y-a[i-1][0])/(a[i][0]-a[i-1][0])))
 }
 return a[a.length-1]
}
export function createParis(scene){
 const eiffel=tower(scene),gate=arc(scene)
 eiffel.name='Tour Eiffel';gate.name='Arc de Triomphe'
 function hit(x,y,s){
   const X=abs(x-36),h=y-198
   if(h<0)return null
   if(abs(s-5840)<12.25&&X<23.02&&h<50.57){
     if(X<6.69&&h<21.86+sqrt(6.69**2-X**2))return null
     if(X>8&&abs(s-5840)<3.41&&h<14+sqrt(3.41**2-(s-5840)**2))return null
     return '凯旋门'
   }
   const Z=abs(s-5620),u=min(X,Z),v=max(X,Z)
   if(v>65||h>330.55)return null
   for(const [floor,w] of [[57.3,39],[115.5,22],[276,10]])if(v<w&&h>floor-3.4&&h<floor+6.1)return '铁塔平台'
   const [_,outer,inner=0]=widthAt(h<152?piers:spire,h)
   if(h<=152&&u>inner-.67&&v<outer+1.23)return '铁塔钢架'
   if(h>152&&v<outer+.79)return '铁塔钢架'
   if(h<55&&h>rib(u)-1&&abs(v-(53.7-.421*h))<5)return '铁塔拱肋'
   return null
 }
 hit.update=(s,t)=>{eiffel.visible=s>2940;gate.visible=s>4210}
 return hit
}
