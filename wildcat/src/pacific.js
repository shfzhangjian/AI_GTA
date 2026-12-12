import * as THREE from 'three';

// All lengths are in world metres. World-space sampling keeps the wake,
// cloud shadows and wave crests attached to the water as the camera moves.
const tau = 2 * Math.PI;
function seeded(seed) {
  return () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
}
function texture(data, size) {
  const t = new THREE.DataTexture(data, size, size);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipMapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}
function noiseSource() {
  const size = 256, rnd = seeded(4344), data = new Uint8Array(size*size*4);
  for(let i=0;i<data.length;i+=4) {
    data[i] = rnd()*256;
    data[i+2] = rnd()*256;
    data[i+3] = rnd()*256;
  }
  // Each RG pair contains adjacent slices of a periodic 3D noise volume.
  for(let z=0;z<size;z++) for(let x=0;x<size;x++) {
    data[4*(z*size+x)+1] = data[4*(((z+17)&255)*size+((x+37)&255))];
  }
  function noise(x,z,mask=255) {
    const X = Math.floor(x), Z = Math.floor(z);
    const a=x-X, b=z-Z, u=a*a*(3-2*a), v=b*b*(3-2*b);
    const k=(X&mask)*4, l=((X+1)&mask)*4, j=(Z&mask)*1024, h=((Z+1)&mask)*1024;
    return ((data[k+j]*(1-u)+data[l+j]*u)*(1-v)+(data[k+h]*(1-u)+data[l+h]*u)*v)/255;
  }
  return {map:texture(data,size),noise};
}

// Band limited, seamless directional wave spectrum. Store the two slope
// components, height, and a broad foam breakup field, independent of time.
function waves(noise) {
  const n=512, mask=n-1, size=n*n, rnd=seeded(777);
  const a=new Float32Array(size), data=new Uint8ClampedArray(size*4);
  const sinus=new Float32Array(n);
  for (let i=0;i<n;i++) sinus[i]=Math.sin(i*tau/n);
  for (let band=0;band<5;band++) for (let j=0;j<32;j++) {
    const k = (3.2+rnd()*3.6) * 2**band;
    const phi = 0.35 + (rnd()+rnd()-1)*2.1;
    const fx = Math.round(Math.cos(phi)*k), fz = Math.round(Math.sin(phi)*k);
    const amp = 1 / Math.pow(k,1.13);
    for (let z=0,p=0,r=rnd()*n|0;z<n;z++,r+=fz) {
      for (let x=0,i=r;x<n;x++,i+=fx) a[p++] += sinus[i&mask]*amp;
    }
  }
  for(let z=0;z<n;z++) for(let x=0;x<n;x++) {
    const j=z*n, i=x+j, u=x/n, v=z/n;
    data[4*i]=128 + 225*(a[j+((x+1)&mask)]-a[j+((x-1)&mask)]);
    data[4*i+1]=128 + 225*(a[x+((z+1)&mask)*n]-a[x+((z-1)&mask)*n]);
    data[4*i+2]=128 + a[i]*58;
    data[4*i+3]=255*(noise(u*8,v*8,7)*.47+noise(u*16,v*16,15)*.28+noise(u*32,v*32,31)*.15+noise(u*64,v*64,63)*.10);
  }
  return texture(new Uint8Array(data.buffer), n);
}

const finish = `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;
const atmosphere = `
uniform vec3 sun;
uniform float t;
uniform sampler2D noiseMap;
float jitter() { return fract(52.982*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715)))) - .5; }
float noise2(vec2 p) {
   vec2 a=floor(p), b=fract(p);
   return texture2D(noiseMap,(a+b*b*(3.-2.*b)+.5)/256.).r;
}
float fbm(vec2 p) {
  mat2 M=mat2(1.6,1.3,-1.3,1.6);
  float n=.5*noise2(p); p=M*p;
  n+=.26*noise2(p); p=M*p;
  n+=.14*noise2(p); p=M*p;
  n+=.07*noise2(p); p=M*p;
  return n+.03*noise2(p);
}
vec3 haze(float c) {
  return mix(vec3(.31,.613,.94),vec3(1.21,.957,.642),.09+.91*pow(max(c,0.),4.));
}
vec3 aerial(vec3 col,vec3 ray,float dist) {
  float s=dist*.000105;
  return mix(col,haze(dot(ray,sun)),1.-exp(-.22*s-.57*s*s));
}
`;

function sky(scene,uniforms) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(30000,48,24),new THREE.ShaderMaterial({
    side:THREE.BackSide, depthWrite:false, uniforms,
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*ray,1.);
        gl_Position.z=gl_Position.w;
      }`,
    fragmentShader:atmosphere+`
      varying vec3 ray;
      void main() {
        vec3 d=normalize(ray);
        float c=dot(d,sun), h=max(d.y,0.);
        vec3 zenith=vec3(.014,.088,.263);
        vec3 mid=mix(vec3(.059,.263,.586),vec3(.218,.386,.606),pow(max(c,0.),4.));
        vec3 col=mix(haze(c),mix(mid,zenith,smoothstep(.045,.83,h)),1.-exp(-h*8.2));
        // Wind-streaked cirrus, projected onto a high cloud deck.
        vec2 p=(d.xz*9000.0/(h+.034)+vec2(t*4.,0.))/vec2(3850.,2030.);
        float streaks=fbm(p*.53);
        float cirrus=fbm(p*vec2(1.,1.88)+streaks*vec2(.7,4.5));
        col+=vec3(.82,.88,.98)*smoothstep(.44,.84,cirrus)*smoothstep(.27,.68,streaks)*smoothstep(.04,.28,h)*.45;
        // Solar disc, inner aureole and warm forward scatter.
        float a=length(d-sun);
        vec3 glint=vec3(1.,.627,.252);
        col+=glint*(.018/(.008+a*a)+.12*exp(-3.*a)+4.*exp(-43.*a)+21.*(1.-smoothstep(.013,.015,a)));
        gl_FragColor=vec4(col+jitter()*.0035,1.);
        ${finish}
      }`
  }));
  mesh.frustumCulled=false; mesh.renderOrder=-1000;
  scene.add(mesh);
}

// Bake four small volumetric cumulus banks. Their scattering and opacity
// are cached once, so the main pass has no per-frame ray marching.
function cumulusAtlas(renderer,noiseMap) {
  const atlas = new THREE.WebGLRenderTarget(1024,512,{depthBuffer:false,stencilBuffer:false});
  atlas.texture.minFilter=THREE.LinearMipmapLinearFilter;
  atlas.texture.generateMipmaps=true;
  const camera=new THREE.Camera(), pass=new THREE.Scene();
  const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
    uniforms:{noiseMap},
    vertexShader:`varying vec2 tex; void main(){tex=uv; gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
    varying vec2 tex;
    uniform sampler2D noiseMap;
    float n3(vec3 p) {
      vec3 a=floor(p), b=fract(p);
      b=b*b*(3.-2.*b);
      vec2 r=textureLod(noiseMap,(a.xy+vec2(37.,17.)*a.z+b.xy+.5)/256.,0.).rg;
      return mix(r.x,r.y,b.z);
    }
    float puff(vec3 p,vec3 origin,vec3 radius) {
      return (1.-length((p-origin)/radius))*radius.y;
    }
    float body(vec3 p,float v) {
      float f=puff(p,vec3(0.,.20,0.),vec3(.835,.153,.25));
      f=max(f,puff(p,vec3(-.41,.256,.02),vec3(.37,.247,.22)));
      f=max(f,puff(p,vec3(.387,.25,.01),vec3(.31,.185,.24)));
      f=max(f,puff(p,vec3(-.098+.135*sin(v*2.),.382,.015),vec3(.359,.348+.074*cos(v*3.),.314)));
      f=max(f,puff(p,vec3(.214,.307+.075*sin(v*3.),-.03),vec3(.265,.267,.212)));
      return f;
    }
    float shape(vec3 p,float v,bool fine) {
      vec3 q=p*7.7 + vec3(v*8.);
      float n=.185*n3(q)+.0925*n3(q*2.16)+.046*n3(q*4.46);
      if(fine) n+=.023*n3(q*9.48)+.0115*n3(q*19.45)+.0058*n3(q*38.84);
      else n+=.019;
      float b=body(p,v);
      return min(b+n-.171,p.y-.104+.7*(n-.169));
    }
    void main(){
      vec2 tile=floor(tex*2.), uv=fract(tex*2.);
      float variant=tile.x+2.*tile.y;
      vec3 pos=vec3(2.*uv.x-1.,uv.y,-.39);
      float rnd=fract(sin(dot(gl_FragCoord.xy,vec2(.16825,.99158)))*790.172);
      pos.z+=.038*rnd;
      float density=0., light=0., depth=0.;
      for(int i=0;i<21;i++,pos.z+=.038) {
        if(density>.997) break;
        if(body(pos,variant)<-.16) continue;
        float d=shape(pos,variant,true);
        if(d<=0.) continue;
        vec3 L=vec3(-.655,.70,.285);
        float ao=.57*max(0.,shape(pos+L*.078,variant,false));
        ao+=.7*max(0.,shape(pos+L*.189,variant,false));
        ao+=.53*max(0.,shape(pos+L*.336,variant,false));
        float w=(1.-density)*(1.-exp(-d*26.));
        light+=w*exp(-11.6*ao);
        depth+=w*clamp(.55-pos.z*1.4,0.,1.);
        density+=w;
      }
      float fade=smoothstep(0.,.042,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
      gl_FragColor=vec4(light/max(.001,density),depth/max(.001,density),uv.y,density*fade);
    }`
  }));
  quad.frustumCulled=false;
  pass.add(quad);
  const bake=()=>{
    const old=renderer.getRenderTarget();
    renderer.setRenderTarget(atlas);
    renderer.render(pass,camera);
    renderer.setRenderTarget(old);
  };
  bake();
  renderer.domElement.addEventListener('webglcontextrestored',bake);
  return atlas.texture;
}

function cloudBanks(scene,renderer,uniforms) {
  const atlas=cumulusAtlas(renderer,uniforms.noiseMap), rnd=seeded(5891);
  const pos=[], size=[], uv=[], idx=[], centers=[];
  function add(x,y,z,w,h) {
    const v=Math.floor(rnd()*4), flip=rnd()>.5, base=pos.length/3;
    centers.push({x,z,base});
    for(let j=0;j<4;j++) {
      pos.push(x,y,z);
      size.push(w*((j&1)-.5),h*((j>>1)-.119));
      uv.push(((v&1)+((j&1)^Number(flip)))*.5, ((v>>1)+(j>>1))*.5);
    }
    idx.push(base,base+1,base+2,base+2,base+1,base+3);
  }
  for(let i=0;i<42;i++) {
    const a=(i+rnd())*tau/42, r=14300+4650*rnd(), w=3600+rnd()*5540;
    add(r*Math.sin(a),520+rnd()*460,-r*Math.cos(a),w,w*(.105+.235*rnd()));
  }
  for(let i=0;i<20;i++) {
    const a=(i+rnd())*tau/20, r=5300+5400*rnd(), w=1950+rnd()*3200;
    const x=r*Math.sin(a), z=-r*Math.cos(a), y=960+rnd()*445;
    add(x,y,z,w,w*(.16+.255*rnd()));
    if(i%3!==0) add(x+w*.37,y-90,z+550,w*.73,w*.155);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geometry.setAttribute('extent',new THREE.Float32BufferAttribute(size,2));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.setIndex(idx);
  const clouds = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
    uniforms:{...uniforms,atlas:{value:atlas}}, transparent:true, depthWrite:false,
    side:THREE.DoubleSide, forceSinglePass:true,
    vertexShader:`
      attribute vec2 extent;
      uniform float t;
      varying vec2 tex;
      varying vec3 ray;
      void main(){
        vec3 anchor=position+vec3(5.4*t,0.,1.8*t);
        vec3 side=normalize(vec3(cameraPosition.z-anchor.z,0.,anchor.x-cameraPosition.x));
        vec3 world=anchor+extent.x*side+vec3(0.,extent.y,0.);
        tex=uv; ray=world-cameraPosition;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:atmosphere+`
      uniform sampler2D atlas;
      varying vec2 tex;
      varying vec3 ray;
      void main(){
        vec4 cloud=texture2D(atlas,tex);
        vec3 d=normalize(ray);
        float dist=length(ray);
        float s=dot(d,sun), backlit=max(s,0.);
        vec3 shade=vec3(.161,.235,.364)*(.65+.41*cloud.g+.41*cloud.b);
        float silver=pow(backlit,12.)*(1.-.67*cloud.a);
        vec3 lit=vec3(1.86,1.67,1.43)*(1.+silver*2.);
        vec3 col=mix(shade,lit,pow(cloud.r,1.62)*(.56+.70*cloud.b));
        col+=vec3(1.15,.78,.48)*(silver+.6*pow(backlit,26.));
        col=mix(col,haze(s),.94*(1.-exp(-.000039*dist)));
        float opacity=smoothstep(150.,1250.,dist)*(1.-smoothstep(19400.,28500.,dist));
        gl_FragColor=vec4(col,cloud.a*opacity);
        ${finish}
      }`
  }));
  clouds.frustumCulled=false; clouds.renderOrder=-50;
  scene.add(clouds);
  let lastX=Infinity,lastZ=Infinity;
  return (t,camera)=>{
    const x=camera.position.x-5.4*t,z=camera.position.z-1.8*t;
    if(Math.abs(x-lastX)+Math.abs(z-lastZ)<120) return;
    lastX=x;lastZ=z;
    for(const c of centers) c.dist=(x-c.x)**2+(z-c.z)**2;
    centers.sort((a,b)=>b.dist-a.dist);
    let j=0;
    for(const c of centers) {
      const i=c.base;
      geometry.index.array.set([i,i+1,i+2,i+2,i+1,i+3],j); j+=6;
    }
    geometry.index.needsUpdate=true;
  };
}
function ocean(scene,uniforms,islands) {
  // A radial grid keeps the densest part of the mesh below the viewer.
  const geo=new THREE.BufferGeometry(), points=[], index=[];
  const slices=208, rings=141;
  for(let j=0;j<=rings;j++) {
    const r=12*(Math.pow(2700,j/rings)-1);
    for(let i=0;i<slices;i++) {
      const a=i*tau/slices;
      points.push(r*Math.sin(a),0,r*Math.cos(a));
      if(j===rings) continue;
      const p=i+j*slices,q=(i+1)%slices+j*slices;
      index.push(p,p+slices,q,q,p+slices,q+slices);
    }
  }
  geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  geo.setIndex(index);
  const material=new THREE.ShaderMaterial({
    uniforms:{...uniforms,reefs:{value:islands.map(a=>new THREE.Vector4(a.x,a.z,1/a.r,1/a.h))}},
    vertexShader:`
      uniform float t;
      varying vec3 p;
      varying vec2 swell;
      void main() {
        p=position+vec3(cameraPosition.x,0.,cameraPosition.z);
        float a=dot(p.xz,vec2(.234,.162))-1.43*t;
        float b=dot(p.xz,vec2(-.108,.130))-.93*t;
        float c=dot(p.xz,vec2(.022,.444))-1.84*t;
        float atten=1.-smoothstep(62.,238.,length(position.xz));
        p.y=(.138*sin(a)+.084*sin(b)+.058*sin(c))*atten;
        swell=atten*(.138*vec2(.234,.162)*cos(a)+.084*vec2(-.108,.130)*cos(b)+.058*vec2(.022,.444)*cos(c));
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:atmosphere+`
      uniform sampler2D waveMap;
      uniform vec4 reefs[${islands.length}];
      varying vec3 p;
      varying vec2 swell;
      // Projection of the flight deck and the island onto the swell.
      // Keep it in the water material so wave crests break up its edge.
      float carrierShade(vec2 at) {
        if(abs(at.x)>80. || abs(at.y)>184.) return 0.;
        vec2 shift=-sun.xz/sun.y;
        vec2 deck=abs(at-17.*shift);
        vec2 hull=abs(at-8.*shift);
        float mask=max(deck.x-16.+max(deck.y-115.,0.)*.54,deck.y-124.);
        mask=min(mask,max(hull.x-16.,hull.y-114.));
        mask=min(mask,max(abs(at.x)-12.,abs(at.y)-107.));
        float h=clamp((at.x-14.5)/shift.x,17.,31.);
        vec2 tower=abs(at-h*shift-vec2(14.5,-6.5));
        mask=min(mask,max(tower.x-4.,tower.y-18.));
        return 1.-smoothstep(-.55,1.35,mask);
      }
      void main(){
        vec3 V=cameraPosition-p;
        float dist=length(V);
        V/=max(.01,dist);
        vec2 x=p.xz;
        float sunDot=max(0.,dot(-V,sun));
        vec4 gust=texture2D(waveMap,(x-vec2(3.93,1.05)*t)/1844.);
        vec2 warped=x+12.*(gust.ba-.5);
        vec4 a=texture2D(waveMap,(warped-vec2(3.65,.71)*t)/231.);
        vec4 b=texture2D(waveMap,(warped.yx+vec2(-2.36,1.12)*t)/98.);
        vec4 c=texture2D(waveMap,(x-vec2(.87,.64)*t)/41.5);
        vec4 d=texture2D(waveMap,(x.xy+vec2(-.53,.19)*t)/15.7);
        vec4 e=texture2D(waveMap,(x.yx-vec2(.158,.45)*t)/4.9);
        vec2 slopes=swell+.62*(a.rg-.5)+.55*(b.gr-.5)+.47*(c.rg-.5)+.31*(d.rg-.5)+.19*(e.gr-.5);
        // Broad, wind-sheltered patches between the cloud shadows.
        vec4 region=texture2D(waveMap,(x-vec2(5.4,1.8)*t)/9320.);
        float shade=smoothstep(.42,.68,region.a*.82+region.b*.18);
        slopes*=.72+.30*region.a+.26*gust.a;
        slopes+=.14*(gust.rg-.5);
        vec3 N=normalize(vec3(-slopes.x,1.,-slopes.y));
        vec3 R=reflect(-V,N);
        float grazing=1.-clamp(dot(N,V)*.69+V.y*.31,0.,1.);
        float fresnel=.025+.43*pow(grazing,4.4);
        float shore=99., ridgeMask=99., islandShade=99.;
        vec2 reflected=normalize(R.xz+vec2(.00001));
        vec2 lightDir=normalize(sun.xz);
        for(int i=0;i<${islands.length};i++){
          vec2 u=reefs[i].xy-x;
          shore=min(shore,length(u)*reefs[i].z);
          // Rounded mountain proxies modulate the reflected sky and sunlight.
          float along=max(0.,dot(u,reflected));
          vec2 span=(u-along*reflected)*reefs[i].z;
          float alt=abs(R.y)*along*reefs[i].w;
          ridgeMask=min(ridgeMask,dot(span,span)+alt*alt);
          along=max(0.,dot(u,lightDir));
          span=(u-along*lightDir)*reefs[i].z;
          alt=sun.y*along*reefs[i].w;
          islandShade=min(islandShade,dot(span,span)+alt*alt);
        }
        shore+=(region.b-.5)*.27+(a.a-.5)*.137;
        float shoal=1.-smoothstep(.71,1.56,shore);
        float occlusion=1.-smoothstep(.32,.94,islandShade);
        float shadow=max(occlusion,carrierShade(x+slopes*2.7));
        float cloudMask=(1.-.49*shade)*(1.-.68*shadow);
        float waterTone=.3*region.a+.27*region.b+.29*a.b+.18*b.b+.11*c.b;
        vec3 deep=mix(vec3(.002,.030,.077),vec3(.008,.110,.18),smoothstep(.28,.88,waterTone));
        vec3 water=mix(deep,vec3(.012,.49,.444)*(.62+.79*waterTone),shoal);
        water*=cloudMask*(.78+.55*max(0.,dot(N,sun))+.48*(c.b-.5));
        vec3 reflection=mix(haze(sunDot)*.64,vec3(.062,.231,.521),smoothstep(.015,.58,R.y));
        reflection+=vec3(.52,.27,.086)*pow(max(0.,dot(R,sun)),9.);
        reflection*=.52+.48*smoothstep(.04,.83,ridgeMask);
        reflection*=1.-.47*shadow;
        vec3 color=mix(water,reflection,fresnel);
        vec3 H=normalize(sun+V);
        float m=1.-max(0.,dot(H,N));
        float glints=exp(-890.*m)*13.+exp(-205.*m)*.71+exp(-35.*m)*.071;
        float halo=pow(max(0.,dot(reflect(-V,vec3(0.,1.,0.)),sun)),46.);
        color+=vec3(1.,.642,.27)*(glints*(.47+.8*fresnel)+.067*halo)*cloudMask*(1.-shadow);
        // Fine breaking whitecaps and the fringe of the lagoon.
        float ridge=.34*a.b+.27*b.b+.26*c.b+.13*d.b;
        float spray=.35*a.a+.27*b.a+.24*c.a+.14*e.a;
        float foam=smoothstep(.666,.783,ridge+.42*(spray-.50)+.24*(e.b-.5));
        foam*=smoothstep(.27,.70,d.a+.71*(e.a-.5))*.92;
        float breaker=1.-smoothstep(.012,.082,abs(shore-.94-.037*sin(shore*40.+t)));
        foam+=breaker*smoothstep(.36,.73,c.a+.48*(b.b-.5));
        color=mix(color,vec3(.7,.96,1.08),clamp(foam,0.,1.)*.83*cloudMask);
        // Additional extinction towards the far edge prevents a razor horizon.
        color=aerial(color,-V,dist*.80);
        color=mix(color,haze(sunDot),smoothstep(16000.,28000.,dist));
        gl_FragColor=vec4(color+jitter()*.0013,1.);
        ${finish}
      }`
  });
  const sea=new THREE.Mesh(geo,material);
  sea.frustumCulled=false;
  scene.add(sea);
}

function land(scene,uniforms,islands,noise) {
  const material=new THREE.ShaderMaterial({
    uniforms,
    vertexShader:`
      attribute float exposure;
      varying float sunshine;
      varying vec3 p;
      varying vec3 n;
      void main(){
        p=position; n=normal; sunshine=exposure;
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }`,
    fragmentShader:atmosphere+`
      varying float sunshine;
      varying vec3 p;
      varying vec3 n;
      void main() {
        vec3 ray=p-cameraPosition;
        float dist=length(ray);
        ray/=max(.01,dist);
        vec3 N=normalize(n);
        vec2 uv=p.xz+vec2(.27,-.52)*p.y;
        float cover=fbm(uv*.012);
        float trees=fbm(uv*.102);
        float rock=1.-smoothstep(.44,.75,N.y+cover*.29-.17);
        vec3 jungle=mix(vec3(.018,.048,.032),vec3(.144,.225,.061),smoothstep(.22,.81,cover));
        vec3 cliff=mix(vec3(.064,.066,.064),vec3(.29,.218,.148),cover);
        vec3 terrain=mix(jungle,cliff,rock);
        terrain=mix(vec3(.93,.77,.50),terrain,smoothstep(3.,10.,p.y+14.*trees-6.+7.*rock));
        float light=max(0.,dot(N,sun))*sunshine;
        vec3 color=terrain*(vec3(.23,.36,.53)+vec3(1.31,1.10,.78)*light)*(.42+1.18*trees);
        color+=vec3(.015,.033,.049)*(1.-light);
        color=aerial(color,ray,dist*.68);
        gl_FragColor=vec4(color,1.);
        ${finish}
      }`
  });
  for(const island of islands) {
    const {x,z,r,h}=island, size=r>960?128:64;
    const geo=new THREE.PlaneGeometry(2,2,size,size);
    geo.rotateX(-Math.PI/2);
    const v=geo.attributes.position;
    // Fold several octaves to form volcanic ridges instead of rounded hills.
    function height(X,Z) {
      const u=(X-x)/r, w=(Z-z)/r;
      let a=17.52+X*2.87/r, b=41.54+Z*2.87/r;
      const coast=1.-Math.hypot(u,w)+.29*(noise(a,b)-.63)+.092*(noise(a*3,b*3)-.5);
      let elevation=0, amp=.61;
      for(let j=0;j<6;j++) {
        const ridge=1.-Math.abs(noise(a,b)*2.-1.);
        elevation+=amp*ridge*ridge;
        amp*=.53;
        const next=1.66*a+1.264*b;
        b=1.66*b-1.264*a;a=next;
      }
      if(coast<=0) return coast*r*.37;
      return Math.max(0,h*coast*(.27+.93*elevation)*Math.min(1,coast*6.2));
    }
    for(let i=0;i<v.count;i++) {
      const X=x+v.getX(i)*r*1.145, Z=z+v.getZ(i)*r*1.145;
      v.setXYZ(i,X,height(X,Z),Z);
    }
    const pitch=2.29*r/size, stride=size+1;
    // Test the same triangles the player sees, including near steep cliffs.
    island.height=(X,Z)=>{
      const u=(X-x)/pitch+size*.5,w=(Z-z)/pitch+size*.5;
      if(u<0||w<0||u>=size||w>=size) return -1;
      const i=Math.floor(u),j=Math.floor(w);
      const a=u-i,b=w-j,k=i+j*stride;
      if(a+b<=1) return (1-a-b)*v.getY(k)+a*v.getY(k+1)+b*v.getY(k+stride);
      return (a+b-1)*v.getY(k+stride+1)+(1-a)*v.getY(k+stride)+(1-b)*v.getY(k+1);
    };
    // Scan each ridge once to bake the afternoon sun occlusion into the mesh.
    const light=uniforms.sun.value, dx=light.x/light.z, dy=pitch*light.y/-light.z;
    const exposure=new Float32Array(v.count);
    for(let i=0;i<v.count;i++) {
      const y=v.getY(i), row=Math.floor(i/stride), col=i%stride;
      let horizon=y;
      for(let step=1;step<=row;step++) {
        const u=col-dx*step;
        if(u<0) break;
        const j=Math.floor(u), f=u-j, k=(row-step)*stride+j;
        horizon=Math.max(horizon,(1-f)*v.getY(k)+f*v.getY(k+1)-step*dy);
        if(horizon-y>pitch*2) break;
      }
      exposure[i]=Math.max(.065,1-(horizon-y)*.62/pitch);
    }
    geo.setAttribute('exposure',new THREE.BufferAttribute(exposure,1));
    geo.computeVertexNormals();
    scene.add(new THREE.Mesh(geo,material));
  }
}

export function makePacific(scene,renderer) {
  const sun=new THREE.Vector3(-.48,.35,-.81).normalize();
  const islands=[
    {x:-3470,z:-4710,r:1440,h:795},
    {x:-2670,z:-3580,r:655,h:272},
    {x:-2490,z:-5750,r:480,h:350},
    {x:4350,z:-3470,r:1680,h:976},
    {x:2890,z:-4530,r:732,h:353},
    {x:3590,z:-1790,r:468,h:196},
    {x:5960,z:4860,r:1810,h:780},
    {x:-5130,z:2980,r:1210,h:713},
    {x:-3700,z:-11200,r:1610,h:875},
    {x:3930,z:-12050,r:1810,h:1100},
  ];
  const {map,noise}=noiseSource();
  const uniforms={sun:{value:sun},noiseMap:{value:map},waveMap:{value:waves(noise)},t:{value:0}};
  sky(scene,uniforms);
  ocean(scene,uniforms,islands);
  land(scene,uniforms,islands,noise);
  const sortClouds=cloudBanks(scene,renderer,uniforms);
  return {sun,islands,update(timeSeconds,camera) {
    uniforms.t.value=timeSeconds;
    sortClouds(timeSeconds,camera);
  }};
}
