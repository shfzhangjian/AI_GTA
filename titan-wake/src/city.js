import * as THREE from 'three'

// A single batched streetscape per district. Facade textures contain data rather
// than colour: glass coverage, two independent light masks and pane reflectance.
function canvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d')
}
function tile(ctx, isColour = false, anisotropy = 4) {
  const t = new THREE.CanvasTexture(ctx.canvas)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  if (isColour) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = anisotropy
  return t
}
function glazing(r) {
  const c = canvas(1024, 1024)
  c.fillStyle = '#080000'
  c.fillRect(0, 0, 1024, 1024)
  for (let y = 0; y < 1024; y += 32) {
    let occupancy = r() * r() * 0.52
    let warm = false, lit = false
    for (let x = 0; x < 1024; x += 16) {
      if (x === 0 || r() < .46) {
        warm = r() < .67
        lit = r() < occupancy
      }
      const glass = 205 + r() * 50
      const intensity = lit ? 48 + r() * 120 : 0
      const tint = (scale, a = glass) => 'rgb('+a+','+(warm ? intensity*scale : 0)+','+(warm ? 0 : intensity*scale)+')'
      c.fillStyle = tint(0, 82)
      c.fillRect(x+1, y+1, 15, 31)
      c.fillStyle = tint(.58)
      c.fillRect(x+1, y+3, 15, 22)
      if (lit) {
        c.fillStyle = tint(1.65)
        c.fillRect(x+1, y+4, 14, 3)
        c.fillStyle = tint(.22)
        c.fillRect(x+1, y+18+r()*5, 15, 4)
        c.fillRect(x+2+r()*10, y+10, 2, 12)
      }
      c.fillStyle = tint(.12, glass*.58)
      c.fillRect(x+1, y+28, 15, 1)
    }
  }
  return tile(c)
}

// Cylindrical panorama of the opposite bank, reflected independently by each
// glass face. The screen-space movement comes from the reflected eye ray.
function reflectedSky(r) {
  const c = canvas(2048, 1024)
  const g = c.createLinearGradient(0,0,0,1024)
  for (const [k, v] of [[0,'#164578'],[.23,'#548fc5'],[.36,'#9dd4ea'],[.445,'#ffdcbd'],[.5,'#fd9980'],[.82,'#355475'],[1,'#051929']]) g.addColorStop(k,v)
  c.fillStyle = g
  c.fillRect(0, 0, 2048, 1024)
  for (let i=0;i<360;i++) {
    const y = 255 + r()*155
    c.fillStyle = i%2 ? '#ffcca827' : '#fffadc4a'
    c.beginPath()
    c.ellipse(r()*2048,y,r()*133,r()*7,0,0,Math.PI*2)
    c.fill()
  }
  for (let l=0;l<3;l++) {
    for (let x=-5; x<2048;) {
      const w = 6 + r()*18*(1+l*2)
      const y = 474 - r()*r()*136 + l*53
      const tone = ['#b27870','#405571','#152b42'][l]
      c.fillStyle = tone
      c.fillRect(x,y,w,1024-y)
      c.fillRect(x+w*.15,y-5,w*.55,7)
      c.fillStyle = '#ffcfac5c'
      c.fillRect(x,y,2,1024-y)
      for(let j=y+5; j<695; j+=3+2*l) {
        c.fillStyle = r()<.20 ? '#ffb57888' : '#518c9b88'
        c.fillRect(x+r()*w*.25,j,r()*w*.75,1+l*.42)
      }
      x += w+r()*19
    }
  }
  return tile(c,true,2)
}

function posters() {
  const c = canvas(1024,1024)
  const words = ['澜港','新港线','极光','东庭','亘星','浮光','远空','港区']
  const brands = ['LANPORT','TRANSIT','AURORA','HIGASHI','ORBITAL','SPECTRA','AIRSTAR','SECTOR']
  const colors = ['#2ee9fc','#ff9739','#b3fcfd','#ff6751','#ffebcf','#22bde4','#ffb73d','#81faff']
  for (let i=0; i<8; i++) {
    c.save()
    c.translate((i%4)*256, Math.floor(i/4)*512)
    const grad = c.createLinearGradient(0,0,0,512)
    grad.addColorStop(0,'#061729')
    grad.addColorStop(.68,'#16324b')
    grad.addColorStop(1,colors[i])
    c.fillStyle=grad
    c.fillRect(0,0,256,512)
    c.lineWidth=3
    c.fillStyle=c.strokeStyle=colors[i]
    c.strokeRect(8,8,240,496)
    c.fillRect(24,24,78,5)
    c.font='bold 22px Arial'
    c.textAlign='center'
    c.fillText(brands[i], 128, 71)
    c.lineWidth=9
    const n = 3+i%5
    c.beginPath()
    for(let k=0;k<=n;k++) {
      const a = k*Math.PI*2/n
      c.lineTo(128+Math.sin(a)*63, 163-Math.cos(a)*63)
    }
    c.stroke()
    c.beginPath()
    c.arc(128,162,17,0,Math.PI*2)
    c.fill()
    c.fillStyle='#fff'
    c.font='bold 82px "Microsoft YaHei",sans-serif'
    c.fillText(words[i], 128,340)
    c.font='bold 38px Arial'
    c.fillText('0'+(i===7 ? 6 : i+1),128,407)
    c.fillStyle='#15273d'
    for(let k=0;k<12;k++) c.fillRect(27+k*17,455,10,19)
    c.restore()
  }
  return tile(c,true)
}

function boulevard(r) {
  const c=canvas(1024,1024)
  c.fillStyle='#303c48'
  c.fillRect(0,0,1024,1024)
  for(let i=0; i<24000; i++) {
    c.fillStyle=i%2 ? '#74829927' : '#0d202a21'
    c.fillRect(r()*1024,r()*1024,1+r()*2,2+r()*8)
  }
  for(let s of [-1,1]) {
    c.save()
    c.translate(512,0)
    c.scale(s,1)
    c.fillStyle='#8495a0'
    c.fillRect(0,0,22,1024)
    c.fillRect(237,0,22,1024)
    c.fillRect(407,0,110,1024)
    c.fillStyle='#2a5954'
    c.fillRect(0,0,17,1024)
    c.fillRect(242,0,12,1024)
    for(let j of [37,221,272,391]) {
      c.fillStyle=j===37 ? '#ffbe5e' : '#b8d5d7'
      c.fillRect(j,0,3,1024)
    }
    c.fillStyle='#bbc4c2'
    for(let x of [83,129,175,311,351]) for(let z=0;z<1024;z+=64) c.fillRect(x,z,2,29)
    c.fillStyle='#10172644'
    for(let x of [60,106,152,198,292,332,372]) {
      c.fillRect(x-11,0,5,1024)
      c.fillRect(x+6,0,5,1024)
    }
    for(let x=32;x<405;x+=10) {
      c.fillStyle='#cedad8'
      c.fillRect(x,90,4,39)
      c.fillRect(x,895,4,39)
    }
    c.fillStyle='#27343f'
    c.fillRect(0,0,512,84)
    c.fillRect(0,940,512,84)
    for(let x=0;x<512;x+=64) {
      c.fillStyle='#83979e'
      c.fillRect(x,37,22,2)
      c.fillRect(x,987,22,2)
    }
    for(let x of [60,106,152,198]) {
      c.fillStyle='#cedad8'
      c.fillRect(x-2,200,4,41)
      c.beginPath()
      c.moveTo(x-11,208)
      c.lineTo(x+11,208)
      c.lineTo(x,184)
      c.fill()
    }
    c.restore()
  }
  return tile(c,true,8)
}

// A compact static height atlas in light space. Each footprint is projected
// along the sun onto the ground. The stored height also shades other facades.
function sunAtlas(buildings) {
  const W=1024, H=2048
  const map=new Uint8Array(W*H)
  for(const {x,z,w,d,h} of buildings) {
    const x0=x-w/2+1024, x1=x0+w, z0=z-d/2+3200, z1=z0+d
    const end=Math.min(H, Math.ceil((z1+h/.26)*.5))
    for(let j=Math.max(0,Math.floor(z0*.5));j<end;j++) {
      const minY=Math.max(0,(j*2+1-z1)*.26)
      const maxY=Math.min(h,(j*2+1-z0)*.26)
      const left=Math.max(0,Math.round((x0+minY*.48/.26)*.5))
      const right=Math.min(W,Math.round((x1+maxY*.48/.26)*.5))
      for(let k=left;k<right;k++) {
        const id=j*W+k
        const height=Math.min(maxY,(k*2+1-x0)*.26/.48)
        map[id]=Math.max(map[id],Math.round(height*.75))
      }
    }
  }
  const t=new THREE.DataTexture(map,W,H,THREE.RedFormat)
  t.minFilter=t.magFilter=THREE.LinearFilter
  t.needsUpdate=true
  return t
}
function cityMaterial(buildings,r,scene) {
  const panes=glazing(r)
  const skyline=reflectedSky(r)
  const sky=scene.background?.mapping===THREE.EquirectangularReflectionMapping ? scene.background : null
  return new THREE.ShaderMaterial({
    fog:true,
    uniforms:{
      ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
      uPanes:{value:panes}, uSky:{value:skyline}, uRoad:{value:boulevard(r)},
      uEnv:{value:sky||skyline},uEnvMix:{value:sky ? .82 : 0},
      uPosters:{value:posters()}, uHeight:{value:sunAtlas(buildings)}, uTime:{value:0},
    },
    vertexShader:/* glsl */`
      #include <fog_pars_vertex>
      attribute vec4 paint;
      varying vec4 vPaint;
      varying vec3 wp, n;
      varying vec2 coord;
      void main(){
        wp = (modelMatrix*vec4(position,1.)).xyz;
        n = mat3(modelMatrix)*normal;
        vPaint = paint;
        // Local lanes descend through an underpass at each end of the plaza.
        // Vertex clipping here preserves early depth testing on glass facades.
        if (paint.a>99.) {
          vPaint.a-=100.;
          wp.y-=max(0.,max(wp.z+1156.,-2422.-wp.z))*.24;
        }
        coord = uv;
        vec4 mvPosition = viewMatrix*vec4(wp,1.);
        gl_Position = projectionMatrix*mvPosition;
        #include <fog_vertex>
      }
    `,
    fragmentShader:/* glsl */`
      #include <fog_pars_fragment>
      uniform sampler2D uPanes, uSky, uRoad, uPosters, uHeight, uEnv;
      uniform float uTime, uEnvMix;
      varying vec4 vPaint;
      varying vec3 wp, n;
      varying vec2 coord;
      vec3 sky(vec3 dir) {
        vec2 uv = vec2(atan(dir.x, dir.z)*.159155, .5+.5*dir.y);
        vec2 equirect=vec2(atan(dir.z,dir.x)*.159155+.5,asin(clamp(dir.y,-1.,1.))*.31831+.5);
        return mix(texture2D(uSky,uv).rgb,texture2D(uEnv,equirect).rgb,
                   uEnvMix*smoothstep(-.026,.24,dir.y));
      }
      void main() {
        vec3 N=normalize(n);
        vec3 eye=normalize(wp-cameraPosition);
        vec3 sun=normalize(vec3(-.48,.26,-1.));
        vec2 shadowUV=(wp.xz+wp.y*vec2(.48,1.)/.26+vec2(1024.,3200.))/vec2(2048.,4096.);
        float casterY=texture2D(uHeight,shadowUV).r*340.;
        float light=1.-smoothstep(1.3,5.,casterY-wp.y);
        float ao=.53+.47*smoothstep(0.,95.,wp.y);
        vec3 tint=vPaint.rgb;
        vec3 refl=reflect(eye,N);
        float glint=pow(max(dot(sun,refl),0.),64.);
        vec3 sunColour=vec3(1.,.568,.31);
        vec3 ambient=vec3(.38,.55,.79)*ao*(.80+.48*N.y);
        vec3 direct=sunColour*light*max(dot(N,sun),0.)*1.68;
        vec3 c=tint*(ambient+direct);
        int type=int(vPaint.a+.5);
        if (type>=1 && type<=4) {
          vec2 st=coord;
          if(type==2) st.x*=1.5;
          if(type==3) st.y*=.84;
          vec3 panel=texture2D(uPanes,st/vec2(128.,128.)).rgb;
          float fresnel=pow(max(0.,1.+dot(eye,N)),3.);
          vec3 env=sky(refl);
          vec3 reflection=env*(tint*(.35+.42*light)+fresnel*.47);
          reflection+=sunColour*glint*(.21+light*2.);
          vec3 glass=tint*vec3(.033,.072,.107)*ao+reflection*ao;
          vec3 metal=(ambient+direct)*(.07+.18*tint);
          if(type==3) metal*=2.5;
          if(type==4) metal*=.38;
          c=mix(metal,glass,clamp(panel.x*1.12,0.,1.));
          c+=panel.y*vec3(1.9,.88,.32)+panel.z*vec3(.52,1.03,1.41);
        } else if (type==5) {
          c=tint;
        } else if (type==6) {
          c=texture2D(uPosters,coord).rgb*1.65;
        } else if (type==7) {
          vec3 asphalt=texture2D(uRoad,coord).rgb;
          c=asphalt*(ambient+direct*1.45);
          c+=sky(refl)*(.014+.19*pow(1.+eye.y,4.));
          vec2 lamp=vec2(abs(wp.x)-27.,mod(wp.z+25.,36.)-18.);
          c+=.115*vec3(1.,.5,.17)*exp(-dot(lamp,lamp)*.023);
          float crossing=min(abs(wp.z+169.),abs(wp.z+817.));
          c*=mix(.55,1.,smoothstep(5.,10.,crossing));
          c+=vec3(.02,.023,.029)*pow(1.+eye.y,4.);
        } else if(type==8) {
          // Aircraft hazard lights.
          c=tint*(.36+3.5*pow(.5+.5*cos(uTime*4.25+wp.z*.05),10.));
        } else if(type==9) {
          vec2 s=abs(fract((wp.xz+vec2(0.,7.))/vec2(32.,54.))-.5);
          c*=.74+.26*smoothstep(0.,.06,min(s.x,s.y));
        } else if(type==10) {
          c*=.46+.54*smoothstep(.41,.50,max(abs(coord.x-.5),abs(coord.y-.5)));
        } else if(type==11) {
          vec2 local=abs(fract(coord)-.5)*2.;
          float radius=length(local);
          float blade=sin(atan(local.y,local.x)*10.+radius*3.)*.5+.5;
          c*=mix(.36+.36*blade,1.24,smoothstep(.74,.81,radius));
          c*=1.-.49*smoothstep(.90,.95,max(local.x,local.y));
        }
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }
    `
  })
}

// Pack architectural surfaces directly into indexed quads. Winding follows
// the perimeter clockwise from the southwest corner, viewed from above.
function batch() {
  const positions=[], normals=[], paint=[], texcoords=[], indices=[]
  function quad(a,b,c,d,col,k=0,u=0,v=0,du=1,dv=1) {
    const start=positions.length/3
    const x=b[0]-a[0], y=b[1]-a[1], z=b[2]-a[2]
    const X=d[0]-a[0], Y=d[1]-a[1], Z=d[2]-a[2]
    const nx=y*Z-z*Y, ny=z*X-x*Z, nz=x*Y-y*X
    const len=Math.hypot(nx,ny,nz)||1
    positions.push(...a,...b,...c,...d)
    texcoords.push(u,v, u+du,v, u+du,v+dv, u,v+dv)
    for(let j=0;j<4;j++){
      normals.push(nx/len,ny/len,nz/len)
      paint.push(col[0],col[1],col[2],k)
    }
    indices.push(start,start+1,start+2, start,start+2,start+3)
  }
  function box(x,y,z,w,h,d,col,k=0,lean=0,base=false) {
    const l=x-w*.5, r=x+w*.5, a=z+d*.5, b=z-d*.5, t=y+h*.5, s=y-h*.5
    const p=[l,s,a], q=[r,s,a], u=[r,s,b], v=[l,s,b]
    const P=[l+lean,t,a], Q=[r+lean,t,a], U=[r+lean,t,b], V=[l+lean,t,b]
    quad(p,q,Q,P,col,k,0,0,w,h)
    quad(q,u,U,Q,col,k,0,0,d,h)
    quad(u,v,V,U,col,k,0,0,w,h)
    quad(v,p,P,V,col,k,0,0,d,h)
    quad(P,Q,U,V,col,k)
    if(base) quad(v,u,q,p,col,k)
  }
  function roof(x,y,z,w,d,col,k=0,u=0,v=0,du=1,dv=1) {
    quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],col,k,u,v,du,dv)
  }
  function mesh(mat) {
    const g=new THREE.BufferGeometry()
    for(const [name,array,stride] of [['position',positions,3],['normal',normals,3],['uv',texcoords,2],['paint',paint,4]])
      g.setAttribute(name,new THREE.Float32BufferAttribute(array,stride))
    g.setIndex(indices)
    g.computeBoundingSphere()
    const obj = new THREE.Mesh(g,mat)
    obj.matrixAutoUpdate=false
    return obj
  }
  return {quad,box,roof,mesh}
}

const steel=[.177,.211,.246], ivory=[.69,.74,.78], graphite=[.046,.067,.099]
const shadow=[.018,.023,.026],leaf=[.055,.22,.136],sage=[.16,.34,.18]
const cyan=[.055,1.55,2.15], amber=[2.4,.97,.25], red=[2.6,.076,.019], white=[1.8,2.,2.15]
const palette=[
  [.28,.56,.77],[.23,.52,.61],[.13,.35,.46],[.45,.52,.73],
  [.57,.52,.43],[.59,.65,.73],[.16,.27,.43],[.16,.42,.48]
]
function path(x,z,w,d,cut) {
  const l=x-w/2,r=x+w/2,n=z-d/2,s=z+d/2
  if(!cut) return [[l,s],[r,s],[r,n],[l,n]]
  if(cut<0) return Array.from({length:20}, (_,j)=>{
    const a=j*Math.PI/10
    return [x+Math.sin(a)*w/2,z+Math.cos(a)*d/2]
  })
  const o=Math.min(w,d)*cut
  return [[l+o,s],[r-o,s],[r,s-o],[r,n+o],[r-o,n],[l+o,n],[l,n+o],[l,s-o]]
}
function prism(B,x,z,b,y,w,d,cut,col,mode,factor=1,slant=0) {
  const foot=path(x,z,w,d,cut)
  const top=path(x,z,w*factor,d*factor,cut)
  const lid=top.map(([X,Z])=>[X,y+slant*(X-x)/w,Z])
  let u=(Math.abs(z)%23)*3
  for(let j=0;j<foot.length;j++) {
    const next=(j+1)%foot.length
    const [ax,az]=foot[j],[bx,bz]=foot[next]
    const len=Math.hypot(ax-bx,az-bz)
    B.quad([ax,b,az],[bx,b,bz],lid[next],lid[j],col,mode,u,b,len,y-b)
    u+=len
  }
  const cap=mode>0&&mode<5 ? steel : col
  for(let j=1;j<lid.length-1;j+=2) B.quad(lid[0],lid[j],lid[j+1],lid[j+2],cap,mode===5?5:0)
}
function district(r) {
  const buildings=[]
  const skyline=[
    [124,63,144,202,86,118,180,81,216,121,83],
    [87,187,99,146,223,72,136,233,104,92,179],
  ]
  for(let j=-4;j<30;j++) for(let flank=0;flank<2;flank++) for(let row=0;row<10;row++) {
    const sign=flank*2-1
    const plaza=j>=11 && j<=22
    const near=row===0
    const x=sign*((plaza?195:96)+row*90+(r()-.5)*8)
    const z=-7-j*108+(r()-.5)*7
    const w=44+r()*24, d=46+r()*31
    let h=39+r()*r()*203+(row>2?32:0)
    let style=Math.floor(r()*8)
    if(near && j>=0 && j<11) {
      h=skyline[flank][j]
      style=(j*5+flank*3)%8
    }
    if(plaza && near) {
      h=(flank?[144,221,79,127,224,162,108,205,136,73,187,128]:[176,96,89,163,128,187,71,134,220,112,69,152])[j-11]
      style=(j+flank*5)%8
    }
    if(near && j===11) h=flank===1?118:163
    if(row===2 && j%5===1) h=263+r()*43
    if(row===1 && (j===4 || j===9 || j===15 || j===19)) h=244+r()*38
    if(row===1 && j===1 && flank===0) h=110
    if(row>0 && j>10 && j<16 && flank===0) h*=.64
    buildings.push({x,z,w,d,h,row,style,j})
  }
  return buildings
}
function tower(B,{x,z,w,d,h,row,style,j},r) {
  const front=row===0, detailed=row<3, sign=Math.sign(x)
  const glass=palette[Math.floor(r()*palette.length)]
  const k=1+Math.floor(r()*4)
  const trim=style%3===0?ivory:style%3===1?steel:graphite
  const neon=[cyan,amber,white,amber,cyan,red][Math.floor(r()*6)]
  const cut=style===2?-.1:(style===1||style===7?.21:(style===3||style===6?.085:0))
  const {box,quad,roof}=B
  const base=front?13:0
  let capW=w,capD=d
  if(row>=3) {
    prism(B,x,z,0,h,w,d,cut>0?0:cut,glass,k)
    if(h>160) box(x,h+4,z,w*.71,8,d*.6,steel)
    return
  }
  if(front){
    box(x,6,z,w+3,12,d+4,glass,1)
    box(x,12,z,w+4,2,d+5,trim)
    box(x,10.6,z,w+3.5,.35,d+4.5,neon,5)
    for(let a=-2;a<=2;a++) box(x-sign*(w*.5+1.5),5.2,z+a*d*.19,2,10.4,1.35,trim)
  }
  if(style===0 || style===3 || style===6) {
    const bands=style===0 ? 3 : 2
    let b=base
    for(let n=0;n<bands;n++) {
      const y=base+(h-base)*(n+1)/bands
      const F=1-.115*n
      capW=w*F
      capD=d*F
      prism(B,x,z,b,y,capW,capD,cut,glass,k)
      prism(B,x,z,y-2.45,y,capW+.65,capD+.65,cut,trim,0)
      if(n===bands-1 || front) prism(B,x,z,y-2.89,y-2.45,capW+.41,capD+.41,cut,neon,5)
      if(front) for(let side of [-1,1]) {
        for(let a of [-.34,-.29,.29,.34]) box(x+side*capW/2,(b+y)/2,z+a*capD,1.3,y-b,.86,trim)
      }
      b=y
    }
  } else if(style===7 || style===1) {
    const shrink=style===7?.71:.96
    const slope=style===1?sign*19:0
    const y=h-Math.abs(slope)/2
    capW=w*shrink
    capD=d*shrink
    prism(B,x,z,base,y,w,d,cut,glass,k,shrink,slope)
    if(!slope) prism(B,x,z,y-4,y+1,capW+.72,capD+.72,cut,trim,0)
    if(style===7) prism(B,x,z,h-5,h-4,capW+2,capD+2,cut,neon,5)
    if(front) {
      for(let side of [-1,1]) for(let a of [-.17,0,.17]) {
        const y2=y+slope*.48*side-1
        const delta=side*(capW-w)/2
        box(x+side*w/2,(base+y2)/2,z+a*d,2.0,y2-base,1.42,trim,0,delta)
        if(!a) box(x+side*(w/2+1.1),(base+y2)/2,z,.45,y2-base,.72,neon,5,delta)
      }
    }
  } else if(style===2) {
    prism(B,x,z,base,h,w,d,cut,glass,k)
    const gap=front?16:34
    for(let b=h-2; b>base; b-=gap) {
      prism(B,x,z,b,b+1.7,w+1.85,d+1.85,cut,trim,0)
      if(front && b===h-2) prism(B,x,z,b-1,b,w+1.6,d+1.6,cut,neon,5)
    }
  } else {
    prism(B,x,z,base,h,w,d,cut,glass,k)
    for(let a of [-1,1]) {
      box(x+a*(w/2-.65),h*.5,z,2.2,h+1,d+1.6,trim)
      // Slot windows in the concrete end fins.
      box(x+a*(w/2+.55),h*.485,z,.45,h*.94,d*.77,glass,2)
      if(front) for(let b=-2;b<=2;b++) box(x+a*(w/2+.61),h*.5,z+b*d*.14,1.4,h,.61,trim)
    }
    if(style===4) {
      for(let b=h-9; b>base; b-=17) box(x,b,z,w+3,1.72,d+2,trim)
    } else {
      for(let b of [-.32,.32]) {
        box(x+w*b,h*.5,z,2.45,h+6,d+4,trim)
        box(x+w*b,h*.5,z,1,h,d+4.2,neon,5)
      }
    }
  }
  if(style!==1) {
    box(x,h+.27,z,capW*.63,.55,capD*.66,graphite)
    box(x+capW*.08,h+2,z,capW*.39,4,capD*.39,steel)
    if(detailed) {
      for(let i=-1;i<=1;i++) {
        box(x+capW*.08,h+4.6,z+i*capD*.12,capW*.29,1.2,2.6,graphite)
        box(x-capW*.22,h+1,z+i*capD*.15,4,2,4.1,ivory)
        roof(x-capW*.22,h+2.05,z+i*capD*.15,3.9,4.,steel,11)
        if(front) {
          roof(x+capW*.08,h+5.23,z+i*capD*.12,capW*.29,2.6,steel,11,0,0,6,1)
          box(x+capW*.08,h+4.32,z+i*capD*.12+2.1,capW*.27,.5,.48,ivory)
        }
      }
      if(front) {
        box(x+capW*.27,h+2.2,z,1.3,1.25,capD*.67,steel)
        for(const s of [-1,1]) {
          box(x,h+.56,z+s*capD*.32,capW*.66,1.1,.52,ivory)
          box(x+s*capW*.33,h+.56,z,.52,1.1,capD*.66,ivory)
          for(let j=-2;j<=2;j++) box(x+s*capW*.31,h+1.12,z+j*capD*.14,.28,1.32,.26,graphite)
          box(x+s*capW*.31,h+1.76,z,.27,.24,capD*.56,ivory)
          box(x+capW*.27,h+1.15,z+s*capD*.27,1.44,2.22,1.61,steel)
        }
      }
    }
    if(front || h>166) {
      const mast=h>164?22+r()*19:7+r()*8
      box(x,h+mast*.25,z,1.45,mast*.5,1.45,steel)
      box(x,h+mast*.5,z,.55,mast,.55,ivory)
      box(x,h+mast,z,1.15,1.1,1.15,red,8)
      if(mast>15) box(x,h+mast*.56,z,.82,1.2,.82,red,5)
      if(front && h>126) {
        box(x,h+mast*.28,z+2,2.1,mast*.56,1.5,graphite)
        for(const s of [-1,1]){
          box(x+capW*.18*s,h+mast*.29,z+2,.78,mast*.56,.77,steel,0,-s*capW*.18)
          box(x+capW*.18*s,h+mast*.33,z+2,.33,mast*.67,.36,ivory)
          box(x+capW*.18*s,h+mast*.67,z+2,.8,.75,.77,red,8)
        }
        box(x,h+mast*.23,z,capW*.45,1.02,1.25,steel)
      }
    }
  }
  // Lamps and signs are actually attached to the street-facing walls.
  if(front && style!==2 && j%3!==2) {
    const id=(j+12+(sign>0?3:0))%8
    const ww=style===1?12:16
    const b=15+r()*Math.min(42,h-15-ww*2)
    const t=b+2*ww
    const X=x-sign*(w/2+(style===7?1.4:2.1))
    const Z=z+(style===1?0:d*.076)
    box(X,(b+t)/2,Z,1.14,t-b+1.3,ww+1.3,graphite)
    const x0=X-sign*.64,z0=Z-sign*ww/2,z1=Z+sign*ww/2
    quad([x0,b,z0],[x0,b,z1],[x0,t,z1],[x0,t,z0],white,6,(id%4)*.25,.5-Math.floor(id/4)*.5,.25,.5)
  }
}
// Commuter line crosses beneath the pilot. Rail, gantries and the train are
// separately batched so only the carriage transform changes each frame.
function railway(B,z) {
  const {box}=B
  box(0,15,z,1750,2.4,9,steel,0,0,true)
  box(0,16.1,z,1750,.51,9.3,ivory)
  for(let side of [-1,1]) {
    box(0,15.8,z+side*4.66,1750,.22,.21,amber,5)
    box(0,16.44,z+side*1.33,1750,.23,.23,graphite)
  }
  for(let x=-850;x<=850;x+=50) {
    box(x,6.7,z,2.2,13.4,4.7,steel)
    box(x,13.25,z,11,1.1,7.1,graphite)
    for(let side of [-1,1]) box(x,10.13,z,1.75,5.5,3.5,steel,0,side*4.45)
    box(x,15,z+4.75,1.45,1.56,.31,red,5)
  }
}
function train(mat) {
  const {box,mesh}=batch()
  for(let i=-3;i<=3;i++) {
    let x=i*17.7
    box(x,17.05,0,17.7,1.04,3.64,graphite)
    box(x,18.91,0,17.15,3.62,4.05,ivory)
    box(x,19.26,0,17.2,1.65,4.1,graphite)
    box(x,18.2,0,17.21,.24,4.12,cyan,5)
    box(x,20.96,0,12,.61,3.4,steel)
    for(let j=-3;j<=3;j++) box(x+j*2.12,19.35,0,1.86,1.11,4.23,j%3===0?steel:amber,j%3===0?0:5)
  }
  box(62,18.48,0,7,3.8,3.98,ivory,0,-4)
  box(62,19.21,0,4.6,1.58,4.02,graphite,0,-1.75)
  box(67.05,17.25,0,.45,.45,3.25,white,5)
  return mesh(mat)
}
function avenue(mat,r,sign,offset,sideRoad=false) {
  const {box,roof,mesh}=batch()
  const palette=[[1,.47,.03],[.61,.06,.025],[.047,.08,.14],ivory,steel,graphite,[.02,.19,.34]]
  const repeat=512
  const spacing=offset<20 ? 32 : 51.2
  const cars=[]
  for(let z=0;z<repeat-1;z+=spacing) {
    cars.push([z+spacing*.63*r(),palette[Math.floor(r()*palette.length)], r()>.82])
  }
  const x=sign*offset
  for(let i=-7;i<=1;i++) for(let [start,tint,bus] of cars) {
    if(sideRoad && (i<-6||i>-2))continue
    const z=i*repeat+start, d=bus?9:4.6, h=bus?2.8:1.31
    roof(x,.052,z,2.66,d+.48,shadow,10)
    box(x,h*.47,z,2.18,h*.78,d,tint)
    box(x,h*.89,z,2,h*.54,d*.74,graphite)
    box(x,h*1.16,z,1.9,.17,d*.55,tint)
    box(x,.66,z+sign*(d*.5+.06),1.96,.33,.15,[4.2,.06,.02],5)
    box(x,.66,z-sign*(d*.5+.06),1.96,.33,.15,[2.75,3.46,4.01],5)
  }
  const fleet=mesh(mat)
  if(sideRoad) {
    const attr=fleet.geometry.attributes.paint
    for(let i=0;i<attr.count;i++) attr.setW(i,attr.getW(i)+100)
  }
  return fleet
}
function tree(B,x,z,size,variation) {
  const {box,roof}=B
  const shade=variation<.23 ? [.34,.22,.056] : variation<.65 ? leaf : [.079,.20,.084]
  const bright=variation<.23 ? [.57,.35,.068] : variation<.65 ? sage : [.123,.306,.112]
  roof(x,.53,z,size*1.31,size*1.37,shadow,10)
  box(x,1.99,z,.56,3.5,.58,graphite)
  const y=3+size*.53
  prism(B,x,z,2.43,y,size*.67,size*.68,.23,shade,0,1.43)
  prism(B,x,z,y,y+size*.55,size,size,.23,bright,0,.47)
  prism(B,x+size*.32,z-size*.34,y-.67,y+size*.39,size*.65,size*.62,.18,shade,0,.63)
}
function urbanBlock(B,sign,z,plaza,j) {
  const {box,roof}=B
  // Perimeter promenades, planted medians, bike racks and glazed bus shelters.
  const x=sign*(plaza?61:50)
  const width=plaza?8.8:13.6
  box(x,.17,z,width,.34,84,steel)
  box(x,.36,z,width-1,.24,83,[.058,.123,.081])
  for(const k of [-1,1]) {
    box(x+k*(width*.5-.27),.44,z,.44,.25,83,ivory)
    box(x,.41,z+k*40.9,width,.25,.34,ivory)
    box(x-sign*(width*.5-.6),.72,z+k*25,.45,.45,23,steel)
    box(x-sign*(width*.5-.59),.95,z+k*25,.4,.11,22.8,amber,5)
    box(x,1,z+k*26,1.8,1.2,24,[.083,.197,.121])
  }
  box(x-sign*(plaza?1:2),2.06,z,.38,3.76,11.4,graphite)
  box(x,3.94,z,5.84,.52,12.9,steel,0,0,true)
  roof(x,4.22,z,4.9,11.8,[.093,.162,.226],11,0,0,2,6)
  box(x,3.69,z,5.89,.23,12.99,j%2?cyan:amber,5)
  box(x,.94,z,2.7,.75,9,ivory)
  for(const s of [-1,1]) {
    box(x,2.02,z+s*5.66,4.52,3.63,.37,graphite)
    box(x,2.17,z+s*5.66,3.61,2.55,.4,s===1?amber:cyan,5)
    const side=x-sign*(width*.5-.72)
    for(let i=-1;i<=1;i++) box(side,1,z+s*(11+i*1.6),.36,1.48,.36,ivory)
  }
  if(plaza) {
    const outer=sign*150
    box(outer,.26,z,11,.81,85,steel)
    for(let k of [-1,1]) {
      box(outer,3.35,z+k*28,3.31,6.8,9,graphite)
      box(outer,6.84,z+k*28,3.5,.22,9.2,amber,5)
      box(outer,2.52,z+k*28,3.43,1.67,8.12,cyan,5)
    }
    for(let i=-4;i<=4;i++) {
      let zz=z+i*8
      for(let pos of [74,134]) {
        roof(sign*pos,.067,zz,2.6,5.47,shadow,10)
        box(sign*pos,.76,zz,2.16,1.1,4.71,i%3===0?steel:i%4===0?ivory:graphite)
        box(sign*pos,1.32,zz,2,.61,3,graphite)
      }
    }
  }
}
function skywalk(B,x,y,z) {
  const {box}=B
  box(x,y,z,8.54,5.75,86,graphite,0,0,true)
  box(x,y,z,8.59,4.62,85,steel,1)
  box(x,y+2.93,z,9.35,.58,85,steel)
  box(x,y-2.58,z,9.36,.34,85,amber,5)
  for(let k=-5;k<=5;k++) box(x,y,z+k*6,9.14,5.5,.55,ivory)
}
function street(B,r) {
  const {box,roof}=B
  roof(0,-.25,-1310,3500,5400,[.25,.31,.35],9)
  for(let offset of [0,-105,105]) {
    const center=offset===0
    const start=center?587:-1141, end=center?-3301:-2437
    roof(offset,.01,(start+end)/2,center?112:78,start-end,white,7,0,0,1,(start-end)/108)
  }
  for(let j=-3;j<27;j++) {
    const z=-7-j*108
    for(let sign of [-1,1]){
      const plaza=j>=11&&j<=22
      urbanBlock(B,sign,z,plaza,j)
      const curb=sign*(plaza?61:50)
      for(let k of [-1,1]) for(let i of [14,24,36])
        tree(B,curb+sign*(r()-.5)*1.5,z+i*k,4.5+r()*2.9,r())
      for(let band of [0,1,2]) {
        const Z=z+band*36-36
        const X=sign*27
        box(X,4.1,Z,.31,8.2,.31,steel)
        box(X,8.2,Z,5.7,.21,.32,steel)
        box(X,8.11,Z,5.8,.22,.45,amber,5)
        if(band===1) {
          box(X,5.71,Z,.45,3.8,3.3,graphite)
          box(X,5.71,Z,.51,3.46,2.92,j%3===0?cyan:amber,5)
        }
      }
      const edge=plaza?155:57
      roof(sign*(edge+422),-.08,z-54,845,15,[.074,.093,.111])
      roof(sign*(edge+422),-.055,z-54,845,.27,steel)
      if(plaza) roof(sign*60,.023,z-54,16,16,[.074,.093,.111])
    }
  }
  for(const [x,y,z] of [[-92,38,-61],[94,48,-169],[94,62,-385],[-96,41,-601],[-96,48,-817],[96,54,-925],[193,65,-1249],[-192,46,-1465],[193,72,-1681],[-195,38,-1897]]) skywalk(B,x,y,z)
  railway(B,-169)
  railway(B,-817)
}

// Match the distant road and ground to the luminous environment at eye level.
// The curtain sits behind the district and never obscures the overcast sky.
function horizon(scene) {
  const material=new THREE.ShaderMaterial({
    uniforms:THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
    fog:true, transparent:true, depthWrite:false, side:THREE.BackSide,
    vertexShader:`
      varying float grade;
      void main() {
        grade=position.y;
        vec3 v=mat3(viewMatrix)*position;
        gl_Position=projectionMatrix*vec4(v,1.);
      }
    `,
    fragmentShader:`
      #include <fog_pars_fragment>
      varying float grade;
      void main() {
        #ifdef USE_FOG
          gl_FragColor=vec4(fogColor,1.-smoothstep(0.,263.,grade));
        #else
          gl_FragColor=vec4(0.);
        #endif
      }
    `
  })
  const mesh=new THREE.Mesh(new THREE.CylinderGeometry(2310,2310,680,24,1,true),material)
  mesh.frustumCulled=false
  mesh.renderOrder=-100
  return mesh
}

export function createCity(scene) {
  let seed=6325
  const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const buildings=district(r)
  const mat=cityMaterial(buildings,r,scene)
  const city=new THREE.Group()
  city.name='Lanport / district 06'
  scene.add(city)
  if(scene.fog) city.add(horizon(scene))
  for(let j=-4;j<30;j+=5) {
    const block=batch()
    for(const b of buildings) if(b.j>=j&&b.j<j+5) tower(block,b,r)
    city.add(block.mesh(mat))
  }
  const ground=batch()
  street(ground,r)
  city.add(ground.mesh(mat))
  const cars=[]
  for(const sign of [-1,1]) for(const [x,s] of [[6.5,26],[11.6,22],[16.6,17],[21.6,19],[32,13],[40.7,14]]) {
    const obj=avenue(mat,r,sign,x)
    cars.push({obj,v:-sign*s})
    city.add(obj)
  }
  for(const sign of [-1,1]) for(const side of [-1,1]) {
    const obj=avenue(mat,r,sign,105*side*sign+8,true)
    cars.push({obj,v:-sign*19})
    city.add(obj)
  }
  const railA=train(mat), railB=train(mat)
  city.add(railA,railB)
  railB.rotation.y=Math.PI
  railA.position.z=-169
  railB.position.z=-817
  function update(t) {
    mat.uniforms.uTime.value=t
    for(const {obj,v} of cars) {
      obj.position.z=(t*v)%512
      obj.updateMatrix()
    }
    railA.position.x=((t-4.1)*57+1000)%2000-1000
    railB.position.x=1000-((t-8)*63+1000)%2000
    railA.updateMatrix()
    railB.updateMatrix()
  }
  update(0)
  return {buildings,update}
}
