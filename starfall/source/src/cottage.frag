varying vec3 p, paint;
varying vec2 pane;
varying float kind;
uniform vec3 rooms;
uniform float seconds, dusk, dawn;

float grain(vec3 q) {
  vec3 a=fract(q*.1031);
  a += dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}

// Distance to the nearest point of a rectangle for area-light falloff.
float spill(vec3 d, vec2 extent, vec3 n) {
  vec3 q = vec3(max(abs(d.xy)-extent,0.),d.z-.43);
  return (.22+.78*max(dot(n,-normalize(q)),0.)) / (.23+dot(q,q)*2.4);
}

vec3 interior(float fire) {
  if(kind>2.5 && kind<3.5) return vec3(.012,.019,.031)+rooms.z*vec3(5.3,2.73,.649);
  bool bedroom = kind>1.5 && kind<2.5;
  float on = bedroom ? rooms.y : rooms.x;
  vec2 q = pane-.5;
  vec3 dim = mix(vec3(.003,.006,.011),vec3(.013,.026,.047),pane.y);
  dim += (dusk+dawn)*vec3(.015,.027,.051)*(.23+pane.y);
  float voile = 1.;
  if(kind<2.5) {
    // Gathered curtains with fluted folds, backlit in silhouette.
    float fold = .5+.5*cos(86.*q.x+q.y*q.y*22.);
    float edge = .401-.62*q.y*q.y-.04*q.y+.019*fold;
    voile = mix(1.,.057+fold*.244,smoothstep(edge-.019,edge+.019,abs(q.x)));
    voile *= 1.-.42*smoothstep(.374,.464,q.y+.018*fold);
  }
  float center = dot(q,q);
  vec3 source = bedroom ? vec3(1.19,.40,.053) : vec3(1.84,.676,.089)*fire;
  if(kind>3.5) source*=.75;
  float diffusion=.51+.78*exp(-center*5.)+.21*cos((q.y+.14)*8.);
  return dim + on*source*diffusion*voile;
}

void main() {
  vec3 n = normalize(cross(dFdx(p),dFdy(p)));
  float fire = 1.+.034*sin(4.43*seconds)+.015*sin(11.1*seconds+sin(6.2*seconds));
  if(kind>.5 && kind<4.5) {
    gl_FragColor = vec4(interior(fire),1.);
    return;
  }

  float sky = clamp(.79+.29*n.y,.42,1.);
  float key = max(dot(n,vec3(.673,.693,-.26)),0.);
  float west = max(dot(n,vec3(.824,.41,-.4)),0.);
  float east = max(dot(n,vec3(-.824,.41,-.4)),0.);
  vec3 env = vec3(.045,.084,.148)*sky + vec3(.055,.106,.20)*key;
  env += (dusk+dawn)*vec3(.23,.262,.35)*sky;
  env += (west*dusk+east*dawn)*vec3(.568,.314,.174);

  float occlusion = mix(.42,1.,smoothstep(-.09,.49,p.y));
  // Ambient occlusion beneath eaves, canopy and on the shaded side of the stack.
  if(p.z<3.266 && p.y<3.02 && p.y+p.z<6.) {
    float gable = smoothstep(3.10,3.53,p.x);
    float shade = 1.-smoothstep(1.91,2.99,p.y)*.73;
    occlusion *= mix(shade,1.,gable);
  }
  if (p.y>3. && p.z<2.) occlusion *= .43+.57*smoothstep(.25,.94,length(p.xz-vec2(-1.99,.79)));
  float speckle = grain(floor(p*31.));
  vec3 albedo = paint*(.877+speckle*.246);
  if(kind>4.5) albedo *= .85+.21*sin(122.*(p.x-p.z)+sin(3.*p.y));

  // Local lighting is fitted to the window planes and lantern. The front wall
  // shields the gable and vice versa. All contributions are linear HDR.
  vec3 lamp=vec3(.471,1.997,3.326)-p;
  float lantern=(.22+.78*max(0.,dot(n,normalize(lamp))))/(.142+dot(lamp,lamp));
  float front=1.-smoothstep(3.3,3.84,p.x);
  float side=smoothstep(2.82,3.47,p.x);
  float hot = rooms.z * lantern * 1.04 * front;
  float kitchen = spill(p-vec3(2.036,1.612,2.85),vec2(.571,.49),n)*front;
  float bedroom = spill(p-vec3(-2.151,1.612,2.85),vec2(.521,.49),n)*front;
  kitchen += spill(p.zyx-vec3(1.316,1.561,3.55),vec2(.529,.41),n.zyx)*side;
  bedroom += spill(p.zyx-vec3(0.,3.976,3.55),vec2(.33,.41),n.zyx)*side;
  kitchen += .37*spill(p-vec3(-.422,2.33,2.85),vec2(.43,.11),n);
  hot += .415*rooms.x*kitchen*fire+.238*rooms.y*bedroom;
  vec3 rgb=albedo*(env*occlusion+vec3(1.,.418,.117)*hot);
  gl_FragColor=vec4(rgb,1.);
}
