varying vec3 world;
varying vec2 layer;
uniform float dusk, dawn, seconds;
uniform vec3 rooms;

float hash(vec2 p) {
  vec3 q = fract(p.xyx * vec3(.11369,.13787,.09987));
  q += dot(q,q.yzx + 19.19);
  return fract((q.x+q.y)*q.z);
}
float value(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x),
             mix(hash(i+vec2(0,1)), hash(i+vec2(1)), f.x), f.y);
}
float distance2(vec2 v) { return dot(v,v); }
float boxDist(vec2 p, vec2 r) { return length(max(abs(p)-r,vec2(0.))); }

void main() {
  float code = layer.x;
  // Clamp at narrow MSAA edges where the fragment center can sit outside the blade.
  float shade = clamp(layer.y,0.,3.);
  vec3 n = normalize(cross(dFdx(world), dFdy(world)));
  if (code > 3.5) {
    float sky = .47 + .53*smoothstep(1.,9.,world.y);
    vec3 c = vec3(.00068,.00135,.00266)
           + vec3(.00157,.0041,.0074)*shade*sky;
    c += (dusk+dawn)*(.31+.69*shade)*vec3(.0041,.0078,.0109)*sky;
    c += (dusk*smoothstep(-.3,.85,n.x) + dawn*smoothstep(-.3,.85,-n.x))
       * shade*shade * vec3(.0097,.0041,.0011);
    if (code > 4.5) c *= vec3(1.17,.8,.85);
    gl_FragColor = vec4(c,1.);
    return;
  }

  // Level, tightly packed soil and brighter worn patches on the footpath.
  vec2 st = world.xz + world.y*vec2(.19,.54);
  float grain = hash(floor(st*67.));
  float patches = value(st*1.45) + .43*value(st*14.);
  float t = world.z + 17.86;
  float trail = abs(world.x + 9.1 - .43*t - .04*t*t - .38*sin(max(0.,t-2.)*1.05));
  trail = (1.-smoothstep(.56,.99,trail+.24*(patches-.61))) * smoothstep(-.47,0.,t);
  vec3 ground = mix(vec3(.0034,.0061,.0058),vec3(.014,.018,.026),trail);
  ground *= .38 + .61*patches + .36*grain;
  if (code > .5) ground = vec3(.0159,.024,.039)*(.31+.74*patches+.29*grain);
  if (code > 1.5) ground = vec3(.0048,.011,.012)*(.63+.65*patches);
  if (code > 2.5) ground = vec3(.027,.036,.041);

  vec2 p = mat2(.978148,-.207912,.207912,.978148) * (world.xz + vec2(8,21));
  float house = boxDist(p,vec2(3.53,2.85));
  float wall = min(boxDist(p-vec2(-3.,5.15),vec2(3.,.27)),
                   boxDist(p-vec2(4.05,5.15),vec2(1.95,.27)));
  float contact = (.15+.85*smoothstep(.01,.85,min(wall,house)));
  float shadow = .21+.79*smoothstep(-.11,1.42,min(house,wall+.24));

  float moon = max(.0,dot(n,vec3(.66,.66,-.35)));
  float sunset = max(.0,dot(n,vec3(.84,.47,-.268)));
  float pink = max(.0,dot(n,vec3(-.84,.47,-.268)));
  vec3 env = vec3(.41,.41,.58)+shadow*moon*vec3(.66,.82,1.32);
  env += (dusk+dawn)*vec3(1.37,1.49,1.56)
       + (sunset*dusk + pink*dawn)*shadow*vec3(4.1,1.56,.68);

  // The garden wall shields the grass. A band of lantern light passes
  // through the opening and continues down the worn stepping stones.
  float gate = smoothstep(4.86,5.53,p.y);
  float umbra = gate*smoothstep(.87,1.54,abs(p.x-.99-.19*(p.y-5.2)));
  float lamp = rooms.z * 8.6 / (3.25+distance2(p-vec2(.47,3.33)));
  float fire = 1.+.034*sin(4.43*seconds)+.015*sin(11.1*seconds+sin(6.2*seconds));
  float kitchen = rooms.x*fire*(exp(-.48*distance2(p-vec2(2.04,3.67)))
                          + exp(-.61*distance2(p-vec2(4.24,1.31))));
  float bedroom = rooms.y*exp(-.55*distance2(p-vec2(-2.15,3.71)));
  float hot = (lamp*smoothstep(2.37,2.95,p.y)+1.1*kitchen+.77*bedroom)
            * (1.-.93*umbra) * (1.-smoothstep(4.3,7.,house));
  vec3 warm = hot * vec3(1.,.386,.081) * (code>1.5 ? .023 : .062)
            * (.45+.8*patches) * (.35+.65*max(n.y,0.));
  gl_FragColor = vec4((ground * env + warm)*shade*contact,1.);
}
