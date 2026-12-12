@group(1) @binding(0) var reefScans: texture_2d_array<f32>;
@group(1) @binding(1) var reefFilter: sampler;
@group(1) @binding(2) var reefShadow: texture_depth_2d;
@group(1) @binding(3) var reefPCF: sampler_comparison;
@group(1) @binding(4) var reefHeight: texture_depth_2d;

struct ReefInput {
  @location(0) point: vec4f,
  @location(1) n: vec3f,
  @location(2) tint: vec3f,
};

struct ReefVarying {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
  @location(1) normal: vec3f,
  @location(2) color: vec3f,
  @location(3) @interpolate(flat) kind: u32,
};

fn reefAtlas(point: vec3f, sunView: bool) -> vec2f {
  let p = point.xz - select(vec2f(0),reefShear*(point.y+8.),sunView);
  return (p + vec2f(0.,3.))/48. + .5;
}

@vertex fn reefDepth(v: ReefInput, @builtin(instance_index) view: u32) -> @builtin(position) vec4f {
  let uv = reefAtlas(v.point.xyz, view==0u);
  return vec4f((uv-.5)*vec2f(2.,-2.), -v.point.y/16., 1.);
}

@vertex fn reefVertex(v: ReefInput) -> ReefVarying {
  var p = v.point.xyz;
  let kind = u32(v.point.w);
  if(kind==3u) {
    let phase = dot(p.xz,vec2f(1.26,.52))+u.eye.w*1.71;
    let strength = fract(v.point.w) * (.31*sin(phase)+.12*sin(phase*1.72+2.1*p.z));
    p += strength*vec3f(1.,-.14,.47);
  }
  return ReefVarying(project(p),p,v.n,v.tint,kind);
}

fn reefVisibility(p: vec3f, n: vec3f, sun: vec3f) -> f32 {
  let uv = reefAtlas(p,true);
  let edge = max(abs(uv.x-.5),abs(uv.y-.5));
  let z = (-p.y-.014-.048*(1.-saturate(dot(sun,n))))/16.;
  let r = 1.31/4096.;
  let a = textureSampleCompareLevel(reefShadow,reefPCF,uv+r*vec2f(.97,.34),z);
  let b = textureSampleCompareLevel(reefShadow,reefPCF,uv+r*vec2f(-.34,.97),z);
  let c = textureSampleCompareLevel(reefShadow,reefPCF,uv+r*vec2f(-.97,-.34),z);
  let d = textureSampleCompareLevel(reefShadow,reefPCF,uv+r*vec2f(.34,-.97),z);
  return mix(.25*(a+b+c+d),1.,smoothstep(.45,.5,edge));
}

// Sample the vertical map in a spiral to estimate sky lost to neighbouring
// rocks. Far-above overhangs are downweighted to avoid black silhouettes.
fn reefOcclusion(p: vec3f, n: vec3f) -> f32 {
  let uv = reefAtlas(p,false);
  var total = 0.;
  var axis = vec2f(.63,.7766);
  for(var i=0; i<12; i++) {
    let r = .051+.0067*f32(i*i);
    axis = mat2x2f(-.73737,.67549,-.67549,-.73737)*axis;
    let shift = axis*r;
    let xy = vec2i((uv+shift/48.)*2048.);
    let h = -textureLoad(reefHeight,xy,0)*16.-p.y-.027;
    let ray = vec3f(shift.x,h,shift.y);
    total += saturate(dot(n,normalize(ray))) / (1.+1.4*abs(h)+.4*r);
  }
  return max(.19,1.-.132*total);
}

fn reefScan(uv:vec2f, layer:i32, dx:vec2f, dy:vec2f) -> vec3f {
  return textureSampleGrad(reefScans,reefFilter,uv,layer,dx,dy).rgb;
}

@fragment fn reefLight(v:ReefVarying) -> @location(0) vec4f {
  let p=v.world;
  let dpX=dpdx(p);
  let dpY=dpdy(p);
  let L=wetSun();
  var N=normalize(v.normal);
  var albedo=v.color;
  let ao=reefOcclusion(p,N);
  let shadow=reefVisibility(p,N,L);
  if(v.kind==0u){
    // Sand wavelets have a much larger period than shell grit. Bend both
    // with the current and let gravel collect along the reef margins.
    let m=p.xz + .31*sin(p.zx*.78) + .086*sin(1.47*p.xz + p.zx);
    let sand=reefScan(m/13.,0,dpX.xz/13.,dpY.xz/13.);
    let ripples=reefScan(m/13.,1,dpX.xz/13.,dpY.xz/13.);
    let shells=reefScan(p.xz*.72,4,dpX.xz*.72,dpY.xz*.72);
    let pebbles=reefScan(p.xz*.72,5,dpX.xz*.72,dpY.xz*.72);
    let gravel=reefScan(p.xz*.113,4,dpX.xz*.113,dpY.xz*.113).g;
    let banks=smoothstep(1.,5.,abs(p.x-1.35*sin(.31*p.z)-.6*cos(.55*p.z)));
    let amount=.063+.86*smoothstep(.49,.94,gravel*.48+banks*.4+(1.-ao)*1.4+.12*sin(p.x+p.z)+.08*sin(2.2*p.z));
    let bump=mix((ripples.xy-.5)*1.68,(pebbles.xy-.456)*1.18,amount);
    N=normalize(N+vec3f(bump.x,0.,-bump.y));
    let fine=vec3f(1.79,1.85,1.85)*sand*sand*(.91+.17*shells.g);
    albedo *= mix(fine,shells*shells*vec3f(.94,1.08,1.31),amount);
    albedo *= .88+.16*gravel;
  } else if(v.kind!=3u) {
    // World-space triplanar scans avoid stretching on ledges and colonies.
    let rock = v.kind==1u;
    let layer = select(4,2,rock);
    let scale = select(1.63,.61,rock);
    let bias = select(.456,.5,rock);
    let w=pow(abs(N),vec3f(4.));
    let weights=w/dot(w,vec3f(1.));
    let uv=p*scale;
    let x=dpX*scale;
    let y=dpY*scale;
    let film=weights.x*reefScan(uv.zy,layer,x.zy,y.zy)
            +weights.y*reefScan(uv.xz,layer,x.xz,y.xz)
            +weights.z*reefScan(uv.xy,layer,x.xy,y.xy);
    let nx=reefScan(uv.zy,layer+1,x.zy,y.zy).xy-bias;
    let ny=reefScan(uv.xz,layer+1,x.xz,y.xz).xy-bias;
    let nz=reefScan(uv.xy,layer+1,x.xy,y.xy).xy-bias;
    let bump=weights.x*vec3f(0.,-nx.y,nx.x) + weights.y*vec3f(ny.x,0.,-ny.y)
             +weights.z*vec3f(nz.x,-nz.y,0.);
    if(rock) {
      let moss=reefScan((uv.xz+uv.y*.28)*.36,4,x.xz*.36,y.xz*.36);
      albedo *= film*film*mix(vec3f(1.16,1.24,1.4),vec3f(.69,1.31,.82),
                         smoothstep(.31,.75,moss.r)*saturate(N.y+.36));
      N=normalize(N+bump*1.76);
    } else {
      let f=select(.78,1.62,v.kind==4u);
      albedo *= .92+f*(film.g-.55);
      N=normalize(N+bump*f);
    }
  }
  let sunDot=dot(N,L);
  let direct=select(max(0.,sunDot),.34+.66*abs(sunDot),v.kind==3u);
  let scattering=select(.0,.071,v.kind>=2u);
  let sky=(.17+.16*N.y+scattering)*vec3f(.87,1.,1.09)+.066;
  let light=sky*ao + (.82*direct+scattering)*shadow*mix(.48,1.,ao)*vec3f(1.04,1.,.88);
  return vec4f(albedo*light,1.);
}
