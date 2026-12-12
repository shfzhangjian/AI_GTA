import * as T from 'three'

// Architectural silhouettes are compressed for the chase camera. All coordinates are in metres.
const PI=Math.PI, tau=2*PI
const cream=0xffebbd, snow=0xfff9eb, red=0xc7331c, rust=0x91341b, gold=0xffbc2c
const jade=0x137c79, navy=0x16457c, roof=0x344054, ink=0x253341, stone=0x858488
const dark=0x44262a, glass=0x395775, mint=0x67dbc8, ice=0xbfeafa
const unit=new T.MeshStandardMaterial({vertexColors:true,roughness:.76,side:T.DoubleSide})
const cache=new Map()
const polar=(r,y,a)=>[r*Math.sin(a),y,r*Math.cos(a)]
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
function build(key,draw) {
  if(cache.has(key))return cache.get(key).clone()
  const xyz=[],rgb=[],o=new T.Vector3(),color=new T.Color()
  let transform=new T.Matrix4()
  function at(x,y,z,rot,fn,scale=1) {
    const prev=transform
    transform=prev.clone().multiply(new T.Matrix4().makeRotationY(rot).scale(new T.Vector3(scale,scale,scale)).setPosition(x,y,z))
    fn()
    transform=prev
  }
  function tri(a,b,c,tint) {
    color.set(tint)
    for(const v of [a,b,c]){
      o.fromArray(v).applyMatrix4(transform)
      xyz.push(o.x,o.y,o.z)
      rgb.push(color.r,color.g,color.b)
    }
  }
  function q(a,b,c,d,t){tri(a,b,c,t);tri(c,d,a,t)}
  function box(x,y,z,w,h,d,c) {
    const a=x-w/2,b=x+w/2,l=y-h/2,u=y+h/2,f=z+d/2,k=z-d/2
    const v=[[a,l,f],[b,l,f],[b,l,k],[a,l,k]],v2=v.map(([x,,z])=>[x,u,z])
    for(let j=0;j<4;j++){const i=(j+1)%4;q(v[j],v[i],v2[i],v2[j],c)}
    q(...v2,c);q(...v.reverse(),c)
  }
  function bar(a,b,w,t,n=5,w2=w) {
    const start=new T.Vector3(...a),end=new T.Vector3(...b)
    const d=end.clone().sub(start).normalize(),u=new T.Vector3(Math.abs(d.x)<.92?1:0,Math.abs(d.x)<.92?0:1,0)
    u.cross(d).normalize()
    const v=d.clone().cross(u)
    let lo,hi
    for(let j=0;j<=n;j++) {
      const p=u.clone().multiplyScalar(Math.cos(tau*j/n)).addScaledVector(v,Math.sin(tau*j/n))
      const A=start.clone().addScaledVector(p,w).toArray(),B=end.clone().addScaledVector(p,w2).toArray()
      if(j)q(lo,A,B,hi,t)
      lo=A;hi=B
    }
  }
  function ring(y,r,h,R,c,n=16,cap=true) {
    for(let j=0;j<n;j++){
      const a=tau*(j-.5)/n,b=a+tau/n,A=polar(r,y,a),B=polar(r,y,b)
      const C=polar(R,y+h,b),D=polar(R,y+h,a)
      if(r)tri(A,B,D,c)
      if(R)tri(B,C,D,c)
      if(cap&&R)tri([0,y+h,0],D,C,c)
      if(cap&&r)tri([0,y,0],B,A,c)
    }
  }
  function drum(x,y,z,r,h,c,n=12) {at(x,y,z,0,()=>ring(0,r,h,r,c,n))}
  function ball(x,y,z,r,h,d,t,n=10,m=6) {
    at(x,y,z,0,()=>{
      const point=(i,j)=>{const a=tau*i/n,b=PI*(j/m-.5);return [Math.sin(a)*r*Math.cos(b),h*Math.sin(b),Math.cos(a)*d*Math.cos(b)]}
      for(let j=0;j<m;j++)for(let i=0;i<n;i++){
        const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),e=point(i,j+1)
        if(j)tri(a,b,e,t)
        if(j!==m-1)tri(b,c,e,t)
      }
    })
  }
  function around(n,fn){for(let j=0;j<n;j++)at(0,0,0,tau*j/n,()=>fn(j))}
  // Arched border on the front face. Dark recess and inset divide the wall into bays.
  function arch(x,y,z,w,h,c,border) {
    const radius=w/2,base=y+h-radius
    q([x-radius,y,z],[x+radius,y,z],[x+radius,base,z],[x-radius,base,z],c)
    let p=[x+radius,base,z]
    for(let j=1;j<=10;j++){
      const a=PI*j/10,next=[x+radius*Math.cos(a),base+radius*Math.sin(a),z]
      tri([x,base,z],p,next,c)
      if(border)bar(p,next,.055*w,border,4)
      p=next
    }
    if(border)for(const s of [-1,1])box(x+s*radius,(base+y)/2,z,.092*w,base-y,.135*w,border)
  }
  function lantern(x,y,z,s=1){
    ball(x,y,z,.46*s,.43*s,.46*s,0xf0341b,8,4)
    drum(x,y-.72*s,z,.069*s,.42*s,gold,5)
    drum(x,y+.35*s,z,.155*s,.16*s,gold,6)
  }
  function stair(z,y,w,count){
    for(let i=0;i<count;i++){
      const h=y*(count-i)/count
      box(0,h/2,z+i*.39,w,h,.44,0xe9dfcc)
    }
    for(const s of [-1,1])bar([s*w/2,y+.71,z],[s*w/2,.68,z+count*.39],.17,snow,5)
  }
  // Swept polygonal eaves with curled corner tips, tiles and a contrasting soffit.
  function eaves(y,r,h,r2,n,c,edge=gold,curve=.078) {
    const divisions=n===4?10:5
    around(n,()=>{
      const point=(j,R,Y,lift)=>[(2*j/divisions-1)*Math.sin(PI/n)*R,Y+Math.pow(Math.abs(2*j/divisions-1),3)*lift,Math.cos(PI/n)*R]
      for(let j=0;j<divisions;j++){
        const A=point(j,r,y,r*curve),B=point(j+1,r,y,r*curve)
        const C=point(j+1,r*.69+r2*.31,y+h*.19,r*curve*.42),D=point(j,r*.69+r2*.31,y+h*.19,r*curve*.42)
        const E=point(j+1,r2,y+h,0),F=point(j,r2,y+h,0)
        q(A,B,C,D,c);q(D,C,E,F,c)
        q(A,B,[B[0],B[1]-.26,B[2]],[A[0],A[1]-.26,A[2]],edge)
        if(j===0){
          bar(A,D,.119,edge,5);bar(D,F,.113,edge,5)
          ball(...A,.183,.175,.183,edge,6,3)
        }else bar(A,D,.04,0x657884,4)
      }
    })
  }
  function gallery(y,r,h,n,walls,trim=gold) {
    ring(y,r,h,r,walls,n)
    const z=Math.cos(PI/n)*r,half=r*Math.sin(PI/n)
    around(n,()=>{
      const count=Math.max(1,Math.round(half*.78))
      for(let k=0;k<count;k++){
        const x=-half+(k+.5)*2*half/count,w=1.54*half/count
        box(x,y+h*.48,z+.045,w,h*.7,.12,dark)
        for(let j=-1;j<=1;j++)box(x+j*w*.29,y+h*.48,z+.133,.067,h*.68,.07,trim)
        box(x,y+h*.63,z+.13,w,.09,.1,trim)
        drum(x-half/count,y,z+.22,.179,h,red,6)
      }
      box(0,y+h-.26,z+.28,half*2.18,.48,.47,jade)
      box(0,y+h-.48,z+.53,half*2.2,.09,.13,gold)
    })
  }
  function willow(x,z,s=1) {
    at(x,0,z,0,()=>{
      bar([0,0,0],[.33,3.85,0],.28,0x765238,7,.14)
      for(let j=0;j<7;j++){
        const a=j*tau/7,b=polar(1.69,4.3+.43*Math.sin(a*3),a)
        bar([.14,2.12,0],b,.13,0x745038,5,.066)
        ball(...b,1.36,.81,1.39,j%2?0x80b446:0x6b9e37,7,4)
        for(let m=0;m<5;m++){
          const A=polar(2.55+.17*Math.sin(m),b[1],a+.16*(m-2))
          bar(A,[A[0]*1.09,.85+1.12*Math.abs(Math.cos(j*3+m)),A[2]*1.09],.139,m%2?0x92c54d:0x669e39,4,.025)
        }
      }
      ball(.12,4.71,0,1.87,1.07,1.84,0x8dba44)
    },s)
  }
  function pine(x,z,s=1) {
    at(x,0,z,0,()=>{
      drum(0,0,0,.16,1.51,0x614535,6)
      for(let j=0;j<3;j++){
        const r=1.53-j*.31
        ring(.62+j*1.21,r,2.64,0,0x18595c,9)
        ring(.98+j*1.21,r*.94,2.45,0,snow,9)
      }
    },s)
  }
  function temple(){
    for(let j=0;j<3;j++){
      const r=19-2.45*j,y=j*1.38
      ring(y,r,1.37,r-.2,snow,36)
      ring(y+.98,r+.08,.23,r+.08,0xd3cbbd,36)
      around(40,idx=>{
        if(idx%10===0)return
        box(0,y+1.91,r-.38,.22,1.18,.22,snow)
        if(idx%10!==9)bar([0,y+2.09,r-.38],polar(r-.38,y+2.09,tau/40),.1,snow,5)
      })
    }
    around(4,()=>stair(13.7,4.14,5,16))
    gallery(4.14,10.95,6.33,24,red)
    for(let j=0;j<3;j++){
      const y=10.5+j*5.62,r=14-j*2.34,R=j===2?.51:r-5.3,h=j===2?6:3.53
      if(j>0)gallery(y-2.59,r-2.7,2.67,24,navy)
      for(const [dy,rad,t] of [[-.89,r-2.22,red],[-.59,r-1.59,jade],[-.29,r-1.3,navy]])ring(y+dy,rad,.32,rad+.15,t,36)
      ring(y,r,h*.23,r*.7+R*.3,0x145ba1,48,false)
      ring(y+h*.23,r*.7+R*.3,h*.77,R,0x154993,48,false)
      ring(y-.2,r,.25,r,gold,48)
      around(48,()=>{bar([0,y,r],[0,y+h*.23,r*.7+R*.3],.046,0x5497c9,4);bar([0,y+h*.23,r*.7+R*.3],[0,y+h,R],.046,0x286cbd,4)})
    }
    drum(0,27.42,0,.68,1.51,gold)
    ball(0,29.07,0,1.06,1.24,1.06,gold)
    ring(30,.38,1.62,.02,gold)
  }
  function battlements(w,y,z,style) {
    for(let j=-w/2+.71;j<w/2;j+=1.95){
      box(j,y+.51,z,1.12,1.13,.72,style)
      box(j,y+1.09,z,1.21,.14,.81,0xa4a098)
    }
  }
  function greatWall() {
    for(let j=-5;j<=5;j++){
      const y=5+2.55*Math.cos(j*1.4)+Math.abs(j)*1.12,z=4.6*Math.cos(j*.82)
      at(8*j,0,z,0,()=>{
        ball(0,0,-2,11.5,y+1.32,9.9,j%2?0x608240:0x6f933c,9,5)
        box(0,y*.5+3.8,0,8.25,y+4.6,8.06,stone)
        box(0,y+5.96,0,8.4,.39,8.48,0xbcb6a5)
        if(j===0||Math.abs(j)===4) {
          box(0,y+7.9,0,9.52,6.31,9.32,0x807f79)
          around(4,()=>{
            for(const x of [-2.78,0,2.78])arch(x,y+7.1,4.8,1.42,2.51,ink,0xd7c6a2)
            battlements(9.84,y+11.3,4.75,stone)
          })
          box(0,y+11.09,0,10.3,.56,10.3,0xcdc8b9)
        }else {
          battlements(8.1,y+6.05,3.79,stone)
          battlements(8.1,y+6.05,-3.79,stone)
        }
      })
    }
  }
  function lane(night=false) {
    for(let j=-2;j<=2;j++)at(j*8,0,0,0,()=>{
      const body=night?red:0xa09b8f
      box(0,2,0,7.94,4,6.57,body)
      for(const s of [-1,1]) {
        q([-4,4,s*3.8],[4,4,s*3.8],[4,5.81,0],[-4,5.81,0],roof)
        for(let m=-4;m<4;m+=.43)bar([m,4,s*3.8],[m,5.81,0],.05,0x798698,4)
        box(s*2.47,2.27,3.31,1.73,1.93,.16,night?gold:ink)
        for(let m=-2;m<=2;m++)box(s*2.47+m*.31,2.27,3.44,.07,2,.12,dark)
        lantern(s*1.48,3.05,3.85,.83)
      }
      box(0,5.86,0,8.11,.25,.31,ink)
      box(0,1.59,3.34,2.33,3.18,.23,rust)
      for(const s of [-1,1])ball(s*.32,1.46,3.5,.11,.11,.11,gold,5,3)
      if(night) {
        for(let m=-3;m<=3;m++) lantern(m,5.72-.64*Math.cos(m*.44),4.32,.69)
        for(const s of [-1,1])bar([s*4,0,4.32],[s*4,6.19,4.32],.094,red)
        bar([-4,5.99,4.32],[0,5.38,4.32],.05,ink);bar([4,5.99,4.32],[0,5.38,4.32],.05,ink)
      }
    })
  }
  draw({at,box,bar,ring,drum,ball,arch,around,eaves,gallery,stair,lantern,willow,pine,temple,greatWall,battlements,lane,q,tri})
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,unit)
  mesh.castShadow=mesh.receiveShadow=true
  const group=new T.Group()
  group.name=key
  group.add(mesh)
  cache.set(key,group)
  return group.clone()
}

function pudong({at,ring,ball,bar,around,box,q}) {
  // The pearl, tripod and observation decks are isolated against the river.
  at(-4,0,4,0,()=>{
    ring(0,9.3,2.71,7.4,0xdad6ca,20)
    around(3,()=>{
      bar([0,0,11.2],[0,17,2.07],1.07,0xe6e2da,9,.84)
      bar([0,0,2.04],[0,49,2.04],.83,0xf3e2d7,10)
      for(let i=0;i<5;i++)ball(0,24+3.43*i,2.04,1.11,.96,1.11,0xe06879,9,5)
    })
    function pearl(y,r) {
      ball(0,y,0,r,r,r,0xbb325a,28,16)
      for(const [a,band] of [[-.21,0x96255c],[.01,0x5a4565],[.18,0x992345]]){
        const R=r*1.014
        ring(y+r*a,R,r*.126,R,band,28,false)
        ring(y+r*a,R+.03,.083,R+.03,cream,28,false)
      }
      around(18,()=>{
        for(let j=0;j<6;j++){
          const a=PI*(j/6-.5),b=a+PI/6
          const A=polar(r*1.014*Math.cos(a),y+r*Math.sin(a),j%2*PI/18)
          for(const s of [-1,1]){
            const B=polar(r*1.014*Math.cos(b),y+r*Math.sin(b),j%2*PI/18+s*PI/18)
            bar(A,B,.037,0xffafbb,4)
          }
        }
      })
    }
    pearl(15.6,7.6);pearl(44.1,5.36)
    ring(47,1.51,10.72,.61,0xf1e7d7,12)
    pearl(56.6,1.89)
    for(let i=0;i<7;i++)ring(57.67+i*1.97,.46-i*.059,1.98,.41-i*.059,i%2?red:snow,9)
  })
  at(12,0,-11,.28,()=>{
    // Twisting glass curtain wall
    const corner=(j,t)=>polar(9.21-4*t,t*66,j*tau/8+t*1.91)
    for(let k=0;k<29;k++)for(let j=0;j<8;j++) {
      const t=k/29,u=(k+1)/29
      const A=corner(j,t),B=corner(j+1,t),C=corner(j+1,u),D=corner(j,u)
      q(A,B,C,D,j%2?0x5296b5:0x64afc7)
      bar(A,B,.072,0xb8e2e8,4)
      bar(A,D,.076,0xc9e6ec,4)
    }
    ring(65.83,4.02,.26,4.02,0xb8e4e8,16)
    ring(66.07,3.47,1.05,3.12,glass,12)
  })
  at(-21,0,-12,-.34,()=>{
    box(0,23,0,11.71,46,9.8,0x407797)
    for(let i=1;i<32;i++)box(0,i*1.43,0,11.82,.14,9.92,0x92cada)
    for(const s of [-1,1]){
      box(s*4.96,49.56,0,1.81,8.77,9.64,0x5987ac)
      bar([s*3.66,45,4.82],[s*4.55,54,4.82],.46,0xb2dbe6,4)
      bar([s*5.83,0,4.88],[s*5.83,54,4.88],.21,snow,5)
    }
    box(0,54,0,12.73,1.93,10.06,0x96cbd8)
  })
  at(25,0,-4,0,()=>{
    for(let j=0;j<10;j++){
      const r=7.2-j*.64
      ring(j*4.52,r,4.31,r,glass,8)
      for(let k=0;k<4;k++)ring(j*4.52+k*1.1,r+.31,.19,r+.31,0xb9d2dc,8,false)
    }
    ring(45,.5,6.1,0,snow)
  })
}

function bund({at,around,box,arch,drum,ring,bar,ball}) {
  const sand=0xdbc7a6
  for(const j of [-1,1]) at(18*j,0,0,0,()=>{
    box(0,8.47,0,35.81,16.94,14,sand)
    for(const y of [.73,4.18,13.64,16.75,17.39]) box(0,y,0,36.16,.46,14.65,cream)
    for(let k=-6;k<=6;k++){
      const x=k*2.74
      arch(x,.82,7.04,1.87,2.99,ink,cream)
      for(const y of [5.96,9.01,11.96,15.24]){
        box(x,y,7.04,1.43,1.98,.14,glass)
        box(x,y,7.23,.11,1.96,.11,cream)
        box(x,y-.98,7.13,1.71,.18,.38,cream)
      }
    }
    box(0,2.09,8.16,17,4.2,3.51,sand)
    for(let j=-2;j<=2;j++)arch(3.18*j,.32,9.94,2.48,3.38,ink,cream)
    for(let j=-3;j<=3;j++){
      drum(j*2.54,4.1,9.16,.569,8.93,snow,9)
      for(const y of [4.16,12.74])drum(j*2.54,y,9.16,.815,.54,cream,9)
    }
    box(0,13.74,8.31,17.3,1.65,3.67,cream)
    if(j===-1){
      ring(17.4,8.54,2.2,7.28,cream,20)
      ring(19.6,7,3.77,7,sand,20)
      around(20,()=>{box(0,21.48,7.01,1.12,2.26,.14,glass)})
      ring(23.38,7.57,.54,7.6,snow,20)
      ball(0,23.86,0,7.35,6.91,7.35,0x507564,22,12)
      drum(0,30.31,0,1.21,1.98,cream);ball(0,32.25,0,1.28,.76,1.28,0x36736b)
      bar([0,32.45,0],[0,35.73,0],.071,cream)
    }else{
      box(0,24,0,10,13.99,10,sand)
      for(const y of [18.34,23.93,30.78,32.24])box(0,y,0,11.53,.82,11.53,cream)
      around(4,()=>{
        for(const x of [-3,0,3])arch(x,19,5.04,1.57,4,ink,cream)
        bar([0,27.44,5.02],[0,27.44,5.25],2.7,ink,24)
        ball(0,27.44,5.27,2.54,2.54,.093,snow,24,10)
        for(let k=0;k<12;k++){
          const a=k*PI/6
          bar([1.97*Math.cos(a),27.44+1.97*Math.sin(a),5.43],[2.31*Math.cos(a),27.44+2.31*Math.sin(a),5.43],.09,ink,4)
        }
        bar([0,27.44,5.45],[1.71,28.25,5.45],.135,ink)
        bar([0,27.44,5.45],[-1.08,28.29,5.45],.159,ink)
      })
      ring(32.45,7.41,3.56,1.1,0x4a6557,4)
      bar([0,35.83,0],[0,41.55,0],.094,ink)
    }
  })
}

function sophia({at,box,arch,around,ring,ball,bar,pine}) {
  const brick=0xaf4e35, green=0x247763
  function dome(y,r) {
    const profile=[[.7,0],[1,.36],[1.04,.74],[.94,1.17],[.56,1.63],[.2,1.96],[0,2.4]]
    for(let j=0;j<profile.length-1;j++){
      const [R,h]=profile[j],[R2,h2]=profile[j+1]
      ring(y+h*r,R*r,(h2-h)*r,R2*r,green,18,false)
      around(18,()=>bar([0,y+h*r,R*r],[0,y+h2*r,R2*r],.014*r,0x75ad89,4))
    }
    ball(0,y+2.39*r,0,.12*r,.15*r,.12*r,gold)
    box(0,y+2.71*r,0,.044*r,.54*r,.044*r,gold)
    box(0,y+2.81*r,0,.357*r,.048*r,.049*r,gold)
  }
  box(0,8.12,0,20,16.24,20,brick)
  ring(13.16,14.67,5.16,6,green,4)
  ring(18,6.43,4.92,6.43,brick,16)
  around(16,()=>arch(0,18.64,6.34,1.26,3.56,ink,cream))
  ring(22.83,7,.51,7,snow)
  dome(23.19,6.6)
  around(4,()=>{
    at(9.19,0,9.19,0,()=>{
      ring(0,2.93,14.46,2.93,brick,8)
      ring(14.12,3.31,.64,3.31,snow,8)
      ring(14.66,3.39,5.06,.91,green,8)
      dome(19.6,1.41)
      around(8,()=>arch(0,8.91,2.75,1.04,4.18,ink,cream))
    })
    box(0,6.28,11.44,10.31,12.56,5.31,brick)
    ball(0,12.54,11.38,5.23,4.4,2.76,brick,16,9)
    for(const h of [.97,6.45,12.5])box(0,h,11.49,10.8,.37,5.8,snow)
    for(const x of [-3.11,0,3.11])arch(x,7.17,14.16,1.94,4.37,ink,cream)
    arch(0,.64,14.21,4.45,5.37,dark,cream)
    box(0,6.24,14.36,6.24,.39,1.42,snow)
    for(const s of [-1,1])box(s*2.77,3,14.53,.48,6,.76,0xe88c61)
    at(0,0,11.51,0,()=>dome(16.23,2.04))
  })
  box(0,.29,0,34,.59,34,snow)
  for(const s of [-1,1])for(let k=0;k<4;k++)pine(s*(14+k*1.89),10-k*4,1.35+.29*(k%3))
}

function festival({at,ring,box,around,bar,ball,pine,arch}) {
  const shades=[0x71dbfa,0x77acf8,0xd090ff,0x58ceed]
  for(let i=-4;i<=4;i++){
    const h=8+16*Math.exp(-.42*i*i)+(i%2?0:5)
    at(i*6.37,0,Math.abs(i)*1.23,i*.071,()=>{
      const c=shades[Math.abs(i)%4]
      ring(0,4.41,h,4.41,c,8)
      for(let j=0;j<5;j++)ring(h*j*.2,4.47,.37,4.47,ice,8)
      around(8,()=>{
        box(0,h/2,4.11,.32,h,.31,snow)
        for(let k=0;k<3;k++)arch(.94,h*(.15+k*.26),4.123,1.06,h*.155,0x318bd1)
      })
      ring(h,4.91,1.37,4.27,snow,8)
      ring(h+1.33,4.82,h*.48,0,c,8)
      around(8,()=>bar([0,h+1.33,4.82],[0,h*1.48+1.33,0],.11,snow))
      ball(0,h*1.48+1.33,0,.5,.61,.5,gold,7,4)
    })
  }
  box(0,.36,0,65,.73,28,snow)
  for(const x of [-22,-11,0,11,22]){
    const y=x?7.2:15.29,r=x?2.61:5.22,z=11
    for(let j=0;j<6;j++){
      const a=j*PI/3,pt=(dx,dy)=>[x+r*(Math.cos(a)*dx-Math.sin(a)*dy),y+r*(Math.sin(a)*dx+Math.cos(a)*dy),z]
      bar(pt(0,0),pt(1,0),.28,snow)
      for(const s of [-1,1])bar(pt(.54,0),pt(.808,s*.24),.19,snow)
    }
    if(x)pine(x+3,12,1.14)
  }
}

function bell({box,arch,ring,battlements,around,eaves,gallery,lantern,stair,drum,ball}) {
  box(0,3.51,0,78,7.02,8,0x706d67)
  box(0,6.88,0,78,.39,8.66,0xb4ab97)
  battlements(76,7,4,stone)
  box(0,4.02,0,24,8.04,24,0x837e74)
  around(4,()=>{
    arch(0,.04,12.08,6.51,6.76,0x261e20,0xd5c1a5)
    for(let j=-5;j<=5;j++)box(j*2.28,8.69,11.74,.31,1.34,.31,snow)
    box(0,9.05,11.74,23.47,.24,.24,cream)
    for(const s of [-1,1])lantern(s*4.81,5.49,12.87,1.78)
  })
  box(0,8.16,0,24.49,.44,24.49,cream)
  for(let j=0;j<3;j++){
    const y=8.36+j*5.53,r=13-j*1.64
    gallery(y,r,4.86,4,rust)
    eaves(y+4.73,r+3.1,j===2?6.41:3.29,j===2?.84:r-2.74,4,0x14624f,0xf8b348,.098)
    around(4,()=>{
      lantern(r*.69,y+3.48,r*.71,1.26)
      for(let k=-2;k<=2;k++)drum(k*r*.273,y,r*.73,.21,4.39,red,8)
    })
  }
  ring(30.12,.86,2.63,.41,gold)
  ball(0,32.67,0,.83,1.19,.83,gold)
  ring(33.7,.24,1.33,0,gold)
}

function goose({at,ring,arch,box,around,stair,bar,willow}) {
  const brick=0xd9985e
  box(0,1.23,0,29,2.46,28,0xca8650)
  stair(14,2.46,7,8)
  for(let i=0;i<7;i++){
    const y=2.47+i*6.3,r=10.27-.77*i
    ring(y,r*1.414,6.3,(r-.77)*1.414,brick,4)
    around(4,()=>{
      for(let j=-3;j<=3;j++){
        const x=j*.29*r
        bar([x,y,r],[x*.94,y+5.9,r-.7],.24,0xecac6e,4)
      }
      arch(0,y+.43,r+.073,2.64,4.69,0x3c271f,0xf2bd7d)
      box(0,y+5.23,r-.53,2*r,.35,.48,0x97492c)
    })
    for(let j=0;j<3;j++)box(0,y+5.64+j*.29,0,r*2+j*.61,.3,r*2+j*.61,j===2?0xffc380:0xaa663b)
  }
  ring(46.57,8.07,3.59,1.36,0xae6740,4)
  for(let j=0;j<5;j++) ring(50+j*.59,1.22-j*.19,.59,.86-j*.17,0xd1a565,12)
  for(const s of [-1,1])for(let j=0;j<3;j++)willow((17+3*j)*s,8-j*6,1.48)
}

function leifeng({at,ring,around,box,bar,ball,eaves,gallery,willow,stair}) {
  ring(0,18,3.58,15.81,0xb68d60,8)
  for(let j=0;j<4;j++)ring(j*.92,18.4-.56*j,.27,18.4-.56*j,cream,8)
  around(4,()=>stair(16,3.52,5.48,10))
  for(let j=0;j<5;j++){
    const y=3.58+j*6.43,r=10.7-.65*j
    ring(y,r+1.04,.52,r+1.04,0xa04720,8)
    gallery(y+.49,r-1.53,4.29,8,0xa04c27,0xd49957)
    around(8,()=>{
      const z=r*Math.cos(PI/8)
      box(0,y+1.76,z,r*.77,.15,.23,red)
      for(let k=-3;k<4;k++)box(k*r*.107,y+1.09,z,.094,1.21,.141,0xb74b1d)
      bar([r*.37,y+.44,z],[r*.37,y+4.85,z],.23,red,7)
      box(0,y+4.36,z,r*.79,.45,.56,0xa25b29)
    })
    eaves(y+4.83,r+2.7,j===4?5.4:2.49,j===4?.76:r-3.1,8,0x4a433f,0xdb9d4b)
  }
  ring(39.16,.76,5.36,.18,gold)
  for(let j=0;j<5;j++)ball(0,40.09+j*.78,0,1.07-.117*j,.31,1.07-.117*j,gold,10,4)
  ball(0,44.69,0,.53,.75,.53,gold)
  for(const s of [-1,1])for(let j=0;j<3;j++)willow(s*(17+j*4.24),7-j*4.42,1.62+j*.19)
}

function bridge({at,box,q,bar,willow,gallery,eaves,ball}) {
  box(0,.055,0,75,.15,29,0x4196aa)
  function bottom(x){return .1+6.37*Math.sqrt(Math.max(0,1-x*x/118))}
  function top(x){return .39+7.83*Math.pow(Math.cos(PI*x/59),1.28)}
  for(let j=-29;j<29;j++){
    const x=j,b=j+1,y=top(x),h=top(b),a=bottom(x),u=bottom(b)
    q([x,y,4],[b,h,4],[b,h,-4],[x,y,-4],0xd7d0bd)
    q([x,a,4],[x,a,-4],[b,u,-4],[b,u,4],stone)
    for(const s of [-1,1]) {
      const z=s*4
      q([x,a,z],[b,u,z],[b,h,z],[x,y,z],0xb7b6ad)
      if(Math.abs(j+.5)<11)bar([x,a,z],[b,u,z],.34,cream,5)
      bar([x,y,z],[b,h,z],.146,snow,5)
      for(const rise of [.63,1.22])bar([x,y+rise,z],[b,h+rise,z],.082,cream,5)
      if(j%2===0){
        box(x,y+.69,z,.24,1.54,.24,snow)
        ball(x,y+1.5,z,.18,.19,.18,snow,6,3)
      }
    }
  }
  for(const s of [-1,1]){
    ball(31*s,0,-.67,11.11,1.84,13,0x70a347)
    willow(28*s,6,1.66)
    willow(34*s,-5,2.27)
  }
  at(23,1,-6,0,()=>{
    gallery(0,4.21,4.55,6,cream)
    eaves(4.62,6.81,3.07,2.95,6,roof,ink)
    eaves(7.08,4.59,3.22,.39,6,roof,ink)
  })
}

function shikumen({box,at,arch,bar,q}) {
  for(let j=-2;j<=2;j++)at(j*7.72,0,0,0,()=>{
    const brown=j%2?0x893e29:0x9b5437
    box(0,4.5,0,7.68,9,8,brown)
    for(const s of [-1,1]){
      q([-3.86,9,s*4.57],[3.86,9,s*4.57],[3.86,11.46,0],[-3.86,11.46,0],roof)
      box(3.7*s,5.08,0,.31,10.19,8.85,0xe0c2a1)
      box(3.7*s,10.16,0,.58,.29,9.21,cream)
      box(s*2.47,2.57,4.06,1.26,1.92,.21,glass)
      box(s*2.47,3.68,4.19,1.46,.23,.23,cream)
    }
    for(const y of [4.16,8.93])box(0,y,4.03,7.57,.34,.67,cream)
    arch(0,0,4.06,3.01,3.91,ink,cream)
    for(const x of [-2.36,0,2.36]){
      arch(x,5,4.08,1.56,3.05,0x375a69,0xf1ceac)
      box(x,6.51,4.19,.12,2.83,.09,cream)
      box(x,6.85,4.19,1.55,.13,.14,cream)
    }
    box(0,4.67,4.75,5.74,.22,1.48,0xe3d5ba)
    box(0,5.68,5.32,5.66,.11,.09,ink)
    for(let k=-12;k<=12;k++)bar([k*.23,4.69,5.32],[k*.23,5.64,5.32],.03,ink,4)
  })
}

function snowman({at,ball,bar,ring,pine,box}) {
  box(0,.09,0,12,.24,5,snow)
  for(const s of [-1,1])pine(s*4,-1,s===1?1.12:.81)
  at(0,0,0,0,()=>{
    ball(0,1.14,0,1.21,1.19,1.21,snow,14,8)
    ball(0,2.78,0,.88,.89,.88,snow,14,8)
    ring(2.01,.87,.3,.81,red,14)
    box(-.41,1.72,.99,.41,1.08,.21,red)
    for(const s of [-1,1]){
      ball(s*.337,2.97,.803,.113,.122,.107,ink,7)
      bar([s*.7,1.36,0],[s*1.95,2.3,.11],.086,dark)
      ball(s*1.91,2.28,.12,.26,.37,.24,red)
    }
    bar([0,2.73,.75],[0,2.66,1.53],.187,0xf66c14,8,.012)
    ring(3.46,.92,.14,.92,ink)
    ring(3.57,.56,.71,.61,ink)
    ring(3.65,.633,.22,.63,red)
    for(let j=-2;j<=2;j++)ball(j*.127,2.45+j*j*.019,.814,.044,.051,.041,ink,6,3)
  },1.43)
}

function tea({at,bar,box,ball,willow,ring,around,gallery,eaves}) {
  for(let j=0;j<6;j++) {
    const y=j*1.57,z=7.3-j*3.68
    box(0,y*.5,z-1,61,y+1.02,4.9,0x95864b)
    for(let k=0;k<3;k++) {
      const x=(k-1)*20.1
      box(x,y+1,z,18.74,1.14,2.76,0x498632)
      for(let i=-4;i<=4;i++)ball(x+i*2.02,y+1.51,z,1.51,.88,1.67,j%2?0x75b540:0x8bbd43,7,4)
    }
  }
  at(0,9,-12,0,()=>{
    gallery(0,7.19,5.21,4,cream)
    eaves(5.2,10.28,4.21,.56,4,roof,ink)
  })
  for(const s of [-1,1])willow(s*28,10,1.57)
}

function gate({around,box,arch,battlements,gallery,eaves,lantern,at,ring}) {
  box(0,4.56,0,69,9.12,12.85,0x696a68)
  box(0,9.18,0,69,.52,13.01,0x959487)
  battlements(68.3,9.38,6.11,stone)
  for(const j of [-1,0,1]){
    arch(j*7.16,.02,6.54,j?4.81:5.98,j?6.7:8.06,ink,0xbab7a8)
    at(j*19,9.37,0,0,()=>{
      const r=j?6.3:9.37
      gallery(0,r,4.27,4,rust)
      eaves(4.31,r+2.8,j?4.1:3.68,j?.48:r-3.05,4,roof,gold)
      if(!j){
        gallery(6.64,r-2.37,3.72,4,rust)
        eaves(10.31,r+.18,5.17,.28,4,roof,gold)
      }
      around(4,()=>lantern(0,3.06,r*.77,1.16))
    })
  }
}

function qianmen({box,arch,at,bar,q,battlements,lantern}) {
  // A deep rectangular arrow tower with dark firing-window recesses and two swept hip roofs.
  const grey=0x848485
  box(0,5.1,0,69,10.2,14.1,grey)
  box(0,10.12,0,69.4,.54,14.6,0xada99c)
  battlements(68.9,10.24,6.97,grey)
  box(0,5.54,0,39,11.08,18,0x929088)
  box(0,11.03,0,39.6,.51,18.6,0xb8b3a5)
  arch(0,.02,9.07,7.84,9.31,ink,0xc9c5b4)
  for(const s of [-1,1]){
    lantern(s*5.65,7.7,9.78,2.21)
    for(let k=0;k<9;k++)box(s*12,.81+k*1.12,9.01,14.11,.076,.072,0x7e7f78)
  }
  box(0,17.14,0,33.74,12.09,15.63,0x9e9e98)
  for(let j=0;j<4;j++){
    const y=12.72+j*2.8
    for(let k=-6;k<=6;k++){
      const x=k*2.53
      box(x,y,7.841,1.39,1.88,.15,0x474b50)
      box(x,y+.13,7.943,.95,1.41,.091,0x1e2225)
      box(x,y-.86,8,1.5,.132,.32,cream)
    }
    for(let k=-2;k<=2;k++)for(const s of [-1,1])box(s*16.89,y,k*2.79,.12,1.63,1.02,ink)
  }
  for(let level=0;level<2;level++) {
    const y=23+level*4.17,w=19.67-level*1.92,d=10.83-level*1.2
    box(0,y-.51,0,w*1.84,1.33,d*1.69,red)
    box(0,y+.12,0,w*1.97,.51,d*1.91,jade)
    const tip=level?13.01:15.12,peak=y+4.21,depth=level?.06:6.82
    for(const s of [-1,1]){
      for(let j=0;j<26;j++){
        const p=k=>k/13-1
        const point=k=>[p(k)*w,y+.31+1.13*Math.abs(p(k))**4,s*d]
        const crest=k=>[p(k)*tip,peak,s*depth]
        const A=point(j),B=point(j+1),C=crest(j+1),D=crest(j)
        q(A,B,C,D,0x385775)
        bar(A,B,.18,0xeab353)
        bar(A,D,.067,0x7298a6,4)
      }
      q([s*w,y+1.44,d],[s*w,y+1.44,-d],[s*tip,peak,-depth],[s*tip,peak,depth],0x435c6e)
      for(const dir of [-1,1])bar([s*w,y+1.44,dir*d],[s*tip,peak,dir*depth],.18,0xd7b265)
    }
    box(0,peak,0,tip*2.1,.43,.74,gold)
  }
}

function canal({at,box,bar,willow,lantern,q}) {
  box(0,.08,6.4,55,.21,7.31,0x4b9baf)
  for(let j=-2;j<=2;j++)at(j*8.55,0,0,0,()=>{
    const y=6.06+1.75*Math.abs(j%2)
    box(0,y/2,0,8.56,y,7.2,0xfff8e7)
    box(0,.63,.36,8.59,1.22,7.33,0xbdb2a1)
    box(0,3.59,.22,8.67,.28,8.29,ink)
    for(const s of [-1,1]){
      q([-4.29,y,s*4.12],[4.29,y,s*4.12],[4.29,y+1.91,0],[-4.29,y+1.91,0],roof)
      for(let k=-4;k<4;k+=.36)bar([k,y,s*4.12],[k,y+1.91,0],.053,0x5b626a,4)
      box(s*2.23,2.29,3.64,2.92,2.24,.13,0x58392d)
      box(s*2.23,y-1.21,3.64,2.53,1.87,.13,0x272c2d)
      for(let k=-2;k<=2;k++){
        box(s*2.23+.47*k,2.3,3.76,.078,2.16,.092,0xd1975d)
        box(s*2.23+.47*k,y-1.2,3.76,.078,1.85,.091,0x845633)
      }
      for(let k=0;k<3;k++) {
        const w=7.93-k*2.47
        box(s*4.16,y+.28+k*.74,0,.38,.95,w,snow)
        box(s*4.16,y+.76+k*.74,0,.58,.18,w+.47,ink)
      }
      lantern(s*1.33,3.04,4.21,.89)
    }
  })
  for(let k=-12;k<=12;k++)box(k*2,.73,9.77,.23,1.31,.23,cream)
  box(0,1.18,9.77,48.2,.18,.18,snow)
  for(const s of [-1,1])willow(s*24,4.67,1.39)
}

export function district(id,api){
  const add=(name,fn,f,d,w,side=1)=>api.landmark(build(name,fn),f,side,d,w)
  const prop=(name,fn,f,side,d)=>api.prop(build(name,fn),f,side,d)
  if(id==='bj'){
    add('天坛祈年殿',k=>k.temple(),.067,37,45)
    add('前门城楼',qianmen,.243,29,70)
    add('胡同',k=>k.lane(),.412,18.8,40)
    add('胡同',k=>k.lane(),.528,18.8,40,-1)
    add('长城',k=>k.greatWall(),.816,34,102)
  }
  if(id==='sh'){
    add('陆家嘴',pudong,.067,36,65)
    add('外滩',bund,.242,29,74)
    add('石库门',shikumen,.445,18.6,40)
    add('石库门',shikumen,.478,18.6,40,-1)
    add('石库门',shikumen,.626,18.6,40)
  }
  if(id==='hrb'){
    add('索菲亚教堂',sophia,.067,34,50)
    add('冰雪大世界',festival,.433,36,67)
    for(const f of [.164,.543,.813])add('雪人',snowman,f,17,14)
    for(const f of [.026,.129,.16,.23,.403,.579,.636,.788,.887])
      prop('覆雪松树',k=>k.pine(0,0,.88),f,-1,11.85)
  }
  if(id==='xa'){
    add('钟楼',bell,.067,31,79)
    add('永宁门',gate,.243,30,70)
    for(const f of [.394,.433,.472,.511])add('唐风灯市',k=>k.lane(true),f,18.51,40)
    add('唐风灯市',k=>k.lane(true),.454,18.12,40,-1)
    add('大雁塔',goose,.595,33,56)
  }
  if(id==='hz'){
    add('雷峰塔',leifeng,.067,36,63)
    add('西湖断桥',bridge,.242,31,84)
    add('龙井茶园',tea,.513,31,63)
    add('水乡街巷',canal,.845,24.92,56)
    for(const f of [.029,.103,.141,.171,.202,.31,.364,.392,.417,.459,.563,.635,.786,.91])
      prop('苏堤垂柳',k=>k.willow(0,0,1.17),f,1,13.48)
  }
}
