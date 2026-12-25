// Exact same swell for hulls, particles, contact foam and displaced water.
// Frequencies are rad/grid interval, angular speeds rad/s. Different bearings prevent
// apparent locking between the large rollers and the shorter wind ripples.
export const tide=-.15
export function wave(x,z,t){
  return .37*Math.sin(.084*x+.063*z-.91*t)+.207*Math.sin(.21*x-.103*z-1.35*t)
    +.089*Math.sin(.31*x+.44*z-2.07*t)+.037*Math.sin(-.77*x+.59*z-2.79*t)
}
export const swellGLSL=`
  vec3 swell(vec2 p,float t){
    vec4 kx=vec4(.084,.21,.31,-.77),kz=vec4(.063,-.103,.44,.59);
    vec4 a=vec4(.37,.207,.089,.037);
    vec4 w=kx*p.x+kz*p.y-vec4(.91,1.35,2.07,2.79)*t;
    vec4 c=a*cos(w);
    return vec3(dot(a,sin(w)),-dot(c,kx),-dot(c,kz));
  }
`
export const waterShader=`
  vec2 p=mapPos.xy;
  float shoreZ=shoreAt(p);
  #ifdef ISLAND_TERRAIN
    if(shoreZ<0.)discard;
  #else
    if(shoreZ<-.49)discard;
  #endif
  vec4 n=texture2D(grain,p*vec2(.017,.048)+time*vec2(-.006,.009));
  vec4 k=texture2D(grain,p*vec2(.036,.113)+time*vec2(.008,-.011)+n.gb*.016);
  vec4 s=texture2D(grain,p*vec2(.011,.025)-time*vec2(.001,.002));
  vec4 rip=texture2D(grain,vec2(.19*p.x+.06*p.y,.13*p.y)+vec2(-.033,.022)*time+k.rg*.016);
  float reef=texture2D(pattern,p*maskUV+.5).a;
  float depth=smoothstep(-2.4,84.,shoreZ+n.a*7.2);
  vec3 viewRay=isOrthographic?vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]):
    normalize(cameraPosition-vec3(p.x,-.15,p.y));
  vec3 swellAt=swell(p,time);
  vec4 tideBand=texture2D(grain,.00024*p+vec2(.00014,.000029)*time);
  float distant=smoothstep(195.,950.,length(vViewPosition));
  if(isOrthographic)distant=smoothstep(.18,2.,fwidth(p.x)+fwidth(p.y));
  float aliasing=smoothstep(.08,1.7,length(fwidth(p)));

  swellAt*=1.-.93*distant;
  vec2 small=vec2(sin(3.7*p.x+1.8*p.y-time*3.45),sin(-3.65*p.x+5.3*p.y-time*4.4));
  float focus=isOrthographic?.4:1.-smoothstep(12.,60.,length(vViewPosition));
  vec2 ripples=swellAt.yz*(.9+.28*focus)+.118*(n.gr-.5)+.161*(k.gr-.5)
      +(.035+.125*focus)*(rip.gr-.5)+.023*small*(1.-aliasing);
  ripples=mix(ripples,(tideBand.rg-.5)*.075,distant*.84);
  vec3 reliefNormal=vec3(ripples.x,0.,ripples.y)*(1.-.52*distant);
  vec3 facing=normalize(vec3(0.,1.,0.)+reliefNormal);
  float fresnel=pow(1.-clamp(dot(viewRay,facing),0.,1.),3.);
  vec3 reflected=reflect(-viewRay,facing);
  float elev=sqrt(max(0.,reflected.y));
  vec3 sky=mix(vec3(.78,.89,.98),vec3(.099,.275,.558),elev);
  vec4 cloud=texture2D(grain,reflected.xz*.52/(max(.0,reflected.y)+.27)+.00084*time);
  sky=mix(sky,vec3(.88,.91,.98),smoothstep(.44,.77,.52*cloud.a+.48*cloud.b)*.53);
  vec3 ocean=mix(seaA,seaB,depth);
  ocean=mix(ocean,vec3(.016,.219,.276),.15+.26*s.a);
  // Break up long parallel wave bands when seen across a ship's beam.
  float scaleLight=isOrthographic?.13:.24;
  ocean*=.62+.42*s.b+.25*n.b+.13*k.g+scaleLight*swellAt.x;
  ocean+=vec3(.012,.063,.061)*smoothstep(.42,.70,tideBand.r*.45+s.g*.55);
  ocean*=1.-.5*reef;
  ocean*=.78+.31*tideBand.b+.18*tideBand.g;
  ocean=mix(ocean,vec3(.008,.238,.236),.26*reef+.13*tideBand.a);
  ocean*=1.-.18*smoothstep(80.,750.,shoreZ);
  #ifdef ISLAND_TERRAIN
    // Sandbanks and broken reef shelves follow the actual contours, so bays
    // and outer shores receive different colour transitions.
    vec4 bank=texture2D(grain,p*.00079+n.rg*.0014);
    float lagoon=1.-smoothstep(26.,265.,shoreZ+(bank.b-.5)*53.);
    float outcrop=smoothstep(.41,.71,bank.g*.36+bank.b*.54+n.b*.10);
    ocean+=vec3(.019,.177,.086)*lagoon*(1.-.71*outcrop);
    ocean*=1.-.29*outcrop*lagoon;
    ocean=mix(ocean,vec3(.26,.55,.427),.57*(1.-smoothstep(.5,14.,shoreZ)));
  #endif
  ocean=mix(ocean,sky,.076+fresnel*.81);
  // Sun path, broken up by short waves. The wider lobe is reflected skylight.
  vec3 solar=normalize(vec3(-33.,35.,33.));
  float sun=max(0.,dot(reflected,solar));
  float glint=dot(reflected,normalize(vec3(.14,.6,-.87)));
  vec3 glare=vec3(1.,.88,.64)*(pow(sun,62.)+7.*pow(sun,530.));
  glare+=vec3(.77,.91,1.)*pow(max(0.,glint),175.)*(.099+.53*smoothstep(.41,.82,k.g))*(isOrthographic?.24:.91);
  if(isOrthographic){
    float wavelets=.48*n.r+.29*k.b+.23*rip.g;
    float lights=pow(max(0.,dot(reflected,normalize(vec3(-.42,.62,-.68)))),34.);
    glare+=vec3(.77,.90,1.)*lights*smoothstep(.54,.76,wavelets)*.69*(1.-distant);
  }
  float crest=smoothstep(.32,.61,swellAt.x)*smoothstep(.56,.8,n.g*.32+k.g*.46+(.4*rip.r+.6*k.b)*.22);
  float shore=shoreZ+n.g*.39+k.r*.24+.28*sin(time*2.2+n.b*3.1);
  float foam=1.-smoothstep(.17,.91,shore);
  float eddy=smoothstep(.51,.81,k.g*.25+n.b*.56+k.r*.19)*(1.-smoothstep(.04,4.56,shore));
  float wave=1.-smoothstep(.015,.11,abs(fract(shore*.178+n.g*.36+time*.218)-.29));
  float line=clamp(foam*.93+eddy*.53+.36*wave*pow(n.g,2.)*(1.-smoothstep(0.,13.7,shore)),0.,1.);
  line=max(line,(1.-smoothstep(.015,.098,abs(reef-.65+n.r*.14)))*.65);
  #ifdef ISLAND_TERRAIN
    float footprint=clamp(fwidth(shoreZ),.1,36.);
    float spray=1.-smoothstep(0.,max(1.7,footprint*1.3),abs(shore));
    float fronts=abs(fract(shore*.079+s.b*.42+time*.13)-.5);
    float surf=(1.-smoothstep(.02,.148,fronts))*smoothstep(.34,.72,.56*n.g+.44*k.b);
    line=max(line,spray*.73);
    line=max(line,surf*.74*(1.-smoothstep(4.,38.,shoreZ)));
  #endif
  line=max(line,crest*.63);
  diffuseColor.rgb=mix(ocean,vec3(.86,.97,1.),line);
  diffuseColor.a=mix(.92+.08*max(line,fresnel),1.,smoothstep(2.,19.,shoreZ));
  if(!gl_FrontFacing){
    float glitter=smoothstep(.25,.97,-dot(viewRay,facing));
    vec3 light=mix(vec3(.008,.097,.156),vec3(.13,.62,.71),glitter);
    diffuseColor.rgb=light*(.85+.42*k.g+.3*n.g);
    glare=vec3(.11,.53,.59)*(.23+glitter*.54)*(1.+1.3*crest);
    diffuseColor.a=1.;
  }
`

// Light shafts refract into an intersecting network on the seabed.
export const bottomPattern=`
  vec2 p=mapPos.xy;
  vec4 pebble=texture2D(grain,p*.24);
  vec4 sand=texture2D(grain,p*.058);
  vec3 fine=texture2D(sandy,p*.28).rgb;
  vec2 drift=vec2(.012,-.008)*time;
  vec4 a=texture2D(grain,p*.035+drift+.062*sand.gb);
  vec4 b=texture2D(grain,p*.029-drift+.056*a.bg);
  float cell=abs(a.g-.55*a.b-.45*b.b);
  float reflection=1.-smoothstep(.012,.079,cell);
  float light=smoothstep(.24,.75,.61*a.a+.39*b.a);
  vec3 reliefNormal=vec3((pebble.g-.5)*.37,0.,(sand.g-.5)*.53);
  diffuseColor.rgb=mix(vec3(.013,.112,.139),vec3(.11,.31,.29),sand.b)*(.46+1.3*fine);
  diffuseColor.rgb+=vec3(.032,.22,.19)*light*reflection;
`
