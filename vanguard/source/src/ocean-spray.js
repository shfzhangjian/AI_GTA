import * as T from 'three'
import {mapRandom} from './maps.js'
import {swellGLSL} from './ocean-waves.js'

// A tileable spray atlas. Broad cloud shapes, fine broken foam, foam edges
// and bubbles use the same sampler in three instanced passes.
function noiseAtlas(){
  const n=256,data=new Uint8Array(n*n*4),rand=mapRandom(4482)
  const ease=t=>t*t*(3-2*t)
  for(let k=0;k<4;k++){
    const h=8<<k,m=h-1,grid=Float32Array.from({length:h*h},rand)
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const a=x*h/n,b=y*h/n,i=a|0,j=b|0,u=ease(a-i),v=ease(b-j)
      const p=grid[i+j*h]*(1-u)+grid[((i+1)&m)+j*h]*u
      const q=grid[i+((j+1)&m)*h]*(1-u)+grid[((i+1)&m)+((j+1)&m)*h]*u
      data[4*(x+n*y)+k]=Math.floor(255*((1-v)*p+q*v))
    }
  }
  const tex=new T.DataTexture(data,n,n)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.magFilter=T.LinearFilter
  tex.generateMipmaps=true
  tex.needsUpdate=true
  return tex
}

const color=new T.Color(),colors=new Map()
function particles(parent,atlas,max,surface=false,fire=false){
  const grid=new T.PlaneGeometry(1,1,surface?4:1,surface?9:1)
  const g=new T.InstancedBufferGeometry().copy(grid)
  const attrs={}
  for(const [name,size] of Object.entries({anchor:3,form:4,tone:4})){
    const attr=new T.InstancedBufferAttribute(new Float32Array(max*size),size)
    attr.setUsage(T.DynamicDrawUsage)
    attrs[name]=attr
    g.setAttribute(name,attr)
  }
  const m=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    blending:fire?T.AdditiveBlending:T.NormalBlending,
    uniforms:{spray:{value:atlas},time:{value:0}},
    defines:surface?{SURFACE:1}:{},
    vertexShader:`
      attribute vec3 anchor;
      attribute vec4 form,tone;
      uniform float time;
      varying vec4 dye;
      varying vec2 coord;
      varying float mode;
      ${swellGLSL}
      void main(){
        float c=cos(form.z),s=sin(form.z);
        vec2 p=mat2(c,-s,s,c)*(position.xy*form.xy);
        vec4 mv;
        #ifdef SURFACE
          vec2 location=anchor.xz+p;
          float h=-.15+swell(location,time).x+anchor.y;
          mv=modelViewMatrix*vec4(location.x,h,location.y,1.);
        #else
          mv=modelViewMatrix*vec4(anchor,1.);
          mv.xy+=p;
        #endif
        dye=tone;
        float deep=cameraPosition.y<-.15?95.:3350.;
        if(!isOrthographic)dye.a*=1.-smoothstep(deep*.46,deep,-mv.z);
        coord=position.xy*2.;
        mode=form.w;
        gl_Position=projectionMatrix*mv;
      }
    `,
    fragmentShader:`
      uniform sampler2D spray;
      uniform float time;
      varying vec4 dye;
      varying vec2 coord;
      varying float mode;
      void main(){
        float r=length(coord);
        if(r>=1.)discard;
        vec4 g=texture2D(spray,coord*.52+time*vec2(.027,-.064));
        float turbulent=dot(g,vec4(.39,.29,.2,.12));
        float alpha;
        vec3 base=dye.rgb;
        #ifdef SURFACE
          vec4 k=texture2D(spray,coord*.96-time*vec2(.083,-.024));
          float froth=smoothstep(.45,.735,.53*turbulent+.17*k.g+.30*k.b);
          float sprayBreaks=smoothstep(.29,.48,turbulent*.87+k.g*.13);
          float edge=r+.41*(turbulent-.5)+.084*(k.r-.5);
          float mask=mode<.5?1.-smoothstep(.21,1.,edge):1.-smoothstep(.025,.194,abs(edge-.78));
          alpha=mask*(.15+1.29*froth)*sprayBreaks*(1.-smoothstep(.87,1.,r));
          base*=.81+.3*k.a;
        #else
          if(mode<.5){
            float shape=r+.55*(turbulent-.5);
            alpha=(1.-smoothstep(.34,.95,shape))*(.41+.76*turbulent);
            base*=.64+.56*turbulent+.19*coord.y;
          }
          else if(mode<1.5)alpha=1.-smoothstep(.29,.95,r);
          else if(mode<2.5)alpha=exp(-6.5*r*r);
          else alpha=(.15+.8*smoothstep(.53,.8,r))*(1.-smoothstep(.8,1.,r));
        #endif
        gl_FragColor=vec4(base,clamp(alpha*dye.a,0.,1.));
        #include <colorspace_fragment>
      }`
  })
  const mesh=new T.Mesh(g,m)
  mesh.frustumCulled=false
  mesh.renderOrder=surface?1:fire?6:3
  mesh.name=surface?'Breaking foam':fire?'Magazine flash':'Marine spray'
  parent.add(mesh)
  let n=0
  return {
    draw(x,y,z,w,h,angle,hex,a,mode=0,power=1){
      if(n>=max||a<=.005)return
      if(!colors.has(hex))colors.set(hex,new T.Color(hex))
      color.copy(colors.get(hex)).multiplyScalar(power)
      attrs.anchor.setXYZ(n,x,y,z)
      attrs.form.setXYZW(n,w,h,angle,mode)
      attrs.tone.setXYZW(n++,color.r,color.g,color.b,a)
    },
    flush(t){
      mesh.visible=n>0
      g.instanceCount=n
      if(n){
        m.uniforms.time.value=t
        for(const a of Object.values(attrs)){
          a.clearUpdateRanges()
          a.addUpdateRange(0,n*a.itemSize)
          a.needsUpdate=true
        }
      }
      n=0
    }
  }
}

export function oceanSpray(parent){
  const atlas=noiseAtlas()
  const foam=particles(parent,atlas,1450,true)
  const mist=particles(parent,atlas,1950)
  const fire=particles(parent,atlas,880,false,true)
  return {foam:foam.draw,mist:mist.draw,fire:fire.draw,
    flush(t){foam.flush(t);mist.flush(t);fire.flush(t)}}
}
