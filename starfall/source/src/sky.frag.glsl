// All radiances in scene-linear RGB. The view ray is independent of camera translation.
varying vec3 vRay;
uniform mat3 uToWorld;
uniform sampler2D uNoise;
uniform float uDusk, uDawn, uStrength, uWidth, uDust, uMinutes;

float gauss(float x) { return exp(-x*x); }
float gauss2(vec2 x) { return exp(-dot(x,x)); }
vec4 grain(vec2 p) {
  // Four independently seeded lattices. Hardware bilinear filtering, no source art.
  return textureLod(uNoise, (p + 0.5) / 512.0, 0.) - 0.5;
}

// Rotated, straight sampling grids. Fade each frequency through its Nyquist limit.
// Retain the last resolved octave as fine dry grain, without any coordinate feedback.
vec4 nebula(vec2 p, float footprint) {
  const mat2 spin = mat2(0.62349, 0.78183, -0.78183, 0.62349);
  vec4 f = vec4(0.0);
  float amp = 1.0;
  for (int i = 0; i < 7; ++i) {
    float aa = 1.0 - smoothstep(0.46, 1.38, footprint);
    f += grain(p) * (amp * aa);
    p = spin * p * 2.113 + vec2(19.7, 7.53);
    footprint *= 2.113;
    amp *= 0.775;
  }
  return f;
}

float footprint(vec2 p) {
  return max(length(dFdx(p)), length(dFdy(p)));
}

// Magnitude-weighted unresolved pinpoints, in the same coordinates as the dust.
// Integrating the PSF over the footprint conserves energy under zoom.
float unresolved(vec2 p, float fw) {
  vec2 cell = floor(p);
  vec4 rnd = grain(cell) + 0.5;
  vec2 q = fract(p) - (0.16 + 0.68*rnd.xy);
  float sigma2 = .0023 + .28 * fw*fw;
  float flux = rnd.z * rnd.z;
  flux *= flux;
  return exp(-dot(q,q)/sigma2) * flux * (.026/sigma2)
       * (1.0-smoothstep(.43,1.2,fw));
}

vec3 starCloud(vec3 g, float extinction, out float obscuration) {
  obscuration = 0.;
  // Latitude, longitude on the galactic great circle in radians.
  float lon = atan(g.y, -g.z);
  float lat = asin(clamp(g.x, -1.0, 1.0)) / uWidth;
  vec2 p = vec2(lat, lon);
  float fw = footprint(p);
  float fp = footprint(vec2(asin(clamp(g.x, -1.0, 1.0)),lon));
  if (abs(lat) > 0.75 || extinction <= .0001) return vec3(0.0);

  vec4 diffuse = nebula(p * vec2(15.,9.) + vec2(53.74,11.31), fw*13.);
  vec4 veil = nebula(p * vec2(40.,22.) + vec2(712.6,67.1), fw*33.);
  vec4 flecks = nebula(p * 113.0 + 41.28, fw*113.);
  // The bright central bulge and the neighboring complexes of smaller star clouds.
  float core = gauss2((p-vec2(-.014,.317))/vec2(.153,.214))
             + .70*gauss2((p-vec2(.018,-.32))/vec2(.148,.245))
             + .47*gauss2((p-vec2(.026,.838))/vec2(.092,.204))
             + .45*gauss2((p-vec2(-.037,-1.02))/vec2(.112,.29));
  float diffuseLight = exp2(1.72*diffuse.x + 1.18*veil.g + .96*flecks.b);
  float flocculent = exp2(1.87*diffuse.y + 1.13*veil.a + 1.3*flecks.g);
  float band = gauss(lat/.128);
  float skirts = gauss(lat/.262);
  float spine = gauss((lat+.018)/.063);
  float fringe = gauss((lat-.03)/.36);
  vec3 cool = vec3(.041,.063,.132) * skirts * (.32+.68*diffuseLight)
            + vec3(.017,.019,.047) * fringe * flocculent;
  vec3 milk = mix(vec3(.106,.152,.246),vec3(.246,.189,.134),smoothstep(.11,.95,core));
  vec3 emission = cool + milk * (band*.79 + spine*.42) * flocculent
        + (vec3(.216,.162,.101)*diffuseLight + vec3(.18,.182,.205)*flocculent) * core;
  // Local ionized hydrogen and reflection clouds. Keep their chroma localized.
  float ha = gauss2((p-vec2(-.079,.222))/vec2(.028,.051))
           + .58*gauss2((p-vec2(.045,.48))/vec2(.025,.037))
           + .83*gauss2((p-vec2(-.066,-.44))/vec2(.035,.088))
           + .65*gauss2((p-vec2(.084,-.17))/vec2(.04,.044))
           + .68*gauss2((p-vec2(-.08,.691))/vec2(.034,.072));
  float ice = gauss2((p-vec2(.102,.348))/vec2(.057,.083))
            + gauss2((p-vec2(-.116,.552))/vec2(.044,.057))
            + .78*gauss2((p-vec2(.068,-.52))/vec2(.038,.112))
            + .82*gauss2((p-vec2(-.104,-.006))/vec2(.027,.059));
  emission += vec3(.60,.019,.089)*ha*exp2(veil.x*2.8+flecks.y*2.36)
            + vec3(.048,.195,.63)*ice*diffuseLight*exp2(flecks.a*1.9 + veil.x*.61);
  // Independent layers of absorbing clouds. Each has structure along and across
  // the plane. No domain warp. Dense foreground dust also hides background stars.
  float lane = gauss((lat+.006)/.049);
  float side = gauss((lat-.066)/.028)*gauss((lon-.27)/.27)
             + gauss((lat+.082)/.048)*gauss((lon+.18)/.32);
  float soot = diffuse.z*.76 + veil.y*.49 + flecks.x*.28;
  float streaks = diffuse.w*.62 + veil.z*.67 + flecks.w*.39;
  float column = 3.7 * smoothstep(.31,1.32, lane + soot + .45*side)
               + 2.15 * smoothstep(.29,1.15, streaks + side*.41 + .22*band)*skirts
               + .63*max(0.,.48 + diffuse.w + veil.z)*fringe;
  float dust = uDust;
  vec3 transmission = exp(-dust * column * vec3(1.39, 1.76, 1.93));
  // Sparse resolved micro-stars on top of still finer starlight.
  vec2 sg = vec2(asin(clamp(g.x, -1.0, 1.0)),lon);
  float stars = unresolved(163.*sg,fp*163.) + .63*unresolved(291.*sg+61.2,fp*291.);
  float grit = grain(sg*870.).z * (1. - smoothstep(.85,2.6,fp*870.));
  emission *= .85 + grit*.91;
  emission += vec3(.83,.87,1.) * stars * (.45*skirts+1.18*band+1.12*ice+1.17*core) * (1.+.63*veil.g);
  float edge = (1.-smoothstep(.53,.75,abs(lat)))*(1.-smoothstep(2.73,3.12,abs(lon)));
  obscuration = smoothstep(0.,.97,extinction) * smoothstep(.52,2.4,dust*column) * edge * gauss(lat/.217);
  return max(emission*transmission,vec3(0.0))*extinction*edge;
}

vec3 air(vec3 d) {
  float h = max(0., d.y);
  float dusk = uDusk, dawn = uDawn, tw = dusk + dawn;
  float w = smoothstep(-.66,.63,d.x);
  vec3 night = mix(vec3(.0029,.006,.0175), vec3(.009,.017,.0290),exp(-h*6.));
  night += vec3(.001,.006,.0008) * gauss((h-.097)/.083);
  vec3 horizon = mix(vec3(.183,.109,.212), vec3(.65,.215,.092),w)*dusk
               + mix(vec3(.494,.142,.165), vec3(.086,.10,.213),w)*dawn;
  float solar = dusk*gauss((d.x-.395)/.395) + dawn*gauss((d.x+.39)/.39);
  vec3 glow = horizon * exp(-h*(7.5-1.67*tw))
       + vec3(.53,.222,.076)*solar*gauss((h-.044)/.08);
  vec3 blue = vec3(.013,.050,.15) * exp(-1.65*h) * tw;
  // High, streaked cirrus over the afterglow.
  vec2 q = d.xz / (h+.06);
  float cloud = grain(q*vec2(1.2,3.8)).y + .5*grain(q*vec2(2.3,9.)).x
              + .36*grain(q*vec2(6.,14.)).z + .23*grain(q*vec2(16.,29.)).w;
  float vapor = smoothstep(.135,.71,cloud) * gauss((h-.127)/.084);
  glow *= 1.0 + vapor * (vec3(-.32,-.52,-.42)+vec3(.85,.39,.25)*smoothstep(.08,.2,h));
  return night + blue + glow;
}

// The head and exponentially fading wake move in a fixed patch of the local sky.
vec3 meteor(vec2 ray, vec2 from, vec2 direction, float t) {
  if (t<=0. || t>=1.) return vec3(0.);
  vec2 path = normalize(direction);
  vec2 off = ray - from - direction*t;
  float x = -dot(path,off);
  float y = dot(vec2(-path.y,path.x),off);
  float glow = smoothstep(0.,.24,t)*(1.-smoothstep(.55,1.,t));
  float tail = gauss(y/.00089)*exp(-max(0.,x)*19.)*smoothstep(-.001,.001,x);
  return glow * vec3(.63,.82,1.) * (.66*tail + 2.6*gauss2(off/.00145) + .08*gauss2(off/.006));
}

void main() {
  vec3 ray = normalize(vRay);
  vec3 gal = transpose(uToWorld)*ray;
  float visible = smoothstep(.025,.264,ray.y) * exp(-.030/max(.021,ray.y));
  visible *= 1.-.96*smoothstep(.0,1.,uDusk+uDawn);
  float obscuration;
  vec3 milkyWay = starCloud(gal,visible*uStrength,obscuration);
  vec3 col = air(ray)*(1.-.78*obscuration) + milkyWay;
  if(ray.z < -.4) {
    vec2 tangent = ray.xy/(-ray.z);
    col += meteor(tangent,vec2(-.46,.56),vec2(.283,-.164),(uMinutes-197.)/3.7);
    col += meteor(tangent,vec2(.096,.571),vec2(-.238,-.19),(uMinutes-411.)/3.2);
  }
  gl_FragColor = vec4(col, 1.);
}
