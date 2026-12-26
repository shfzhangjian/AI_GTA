// Right handed local space, +Y up, +Z toward the viewer. All rigid parts share
// indexed, closed solids. A frame packs transforms by topology for instanced draws.
const Ink3 = (() => {
  const A = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
    D = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    M = (a, s) => [a[0] * s, a[1] * s, a[2] * s],
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    unit = (a) => M(a, 1 / (sqrt(dot(a, a)) || 1)),
    blend = (a, b, t) => A(a, M(D(b, a), t));
  const X = [1, 0, 0],
    Y = [0, 1, 0],
    Z = [0, 0, 1],
    zero = [0, 0, 0],
    I = [X, Y, Z, zero];
  const dir = (m, v) => [0, 1, 2].map((i) => m[0][i] * v[0] + m[1][i] * v[1] + m[2][i] * v[2]);
  const pt = (m, v) => A(m[3], dir(m, v));
  function frame(m, p = zero, y = 0, x = 0, z = 0, s = 1) {
    const u = sin(y),
      v = cos(y),
      a = cos(x),
      b = sin(x),
      l = cos(z),
      r = sin(z);
    let f = [
      dir(m, [v * l + u * b * r, a * r, -u * l + v * b * r]),
      dir(m, [-v * r + u * b * l, a * l, u * r + v * b * l]),
      dir(m, [u * a, -b, v * a]),
      pt(m, p),
    ];
    if (s !== 1) for (let i = 0; i < 3; i++) f[i] = M(f[i], typeof s === 'number' ? s : s[i]);
    return f;
  }
  function along(m, a, b, ref = X) {
    let y = unit(D(b, a));
    if (abs(dot(y, ref)) > 0.978) ref = abs(y[2]) < 0.8 ? Z : Y;
    let z = unit(cross(ref, y)),
      x = cross(y, z);
    return [dir(m, x), dir(m, y), dir(m, z), pt(m, a)];
  }
  // A two-link solve with a pole vector determines the bend plane. Preserve bone lengths.
  function bend(base, target, pole, L1, L2 = L1) {
    let r = D(target, base),
      d = clamp(sqrt(dot(r, r)), abs(L1 - L2) + 0.005, L1 + L2 - 0.005),
      u = unit(r),
      v = unit(D(pole, M(u, dot(u, pole)))),
      h = (d * d + L1 * L1 - L2 * L2) / (2 * d);
    return [A(base, A(M(u, h), M(v, sqrt(max(0, L1 * L1 - h * h))))), A(base, M(u, d))];
  }
  const buffer = surface(16, 16),
    gl = buffer.getContext('webgl2', {
      alpha: true,
      antialias: true,
      depth: true,
      premultipliedAlpha: true,
      stencil: true,
    });
  let active = !!gl,
    cam,
    prog,
    uni = {},
    bank = {},
    fade = 1,
    tone = 0,
    now = 0,
    stats = {};
  const vertex = `#version 300 es
    precision highp float;
    layout(location=0) in vec3 p;
    layout(location=1) in vec3 n;
    layout(location=2) in vec3 x;
    layout(location=3) in vec3 y;
    layout(location=4) in vec3 z;
    layout(location=5) in vec3 o;
    layout(location=6) in vec4 pigment;
    layout(location=7) in vec4 style;
    layout(location=8) in vec4 coat;
    uniform vec4 lens; // focal length, distance to target, perspective weight, fog
    uniform vec4 screen;
    uniform mat3 view;
    uniform vec3 center;
    uniform highp int pass;
    out vec3 normal,worldNormal,local,ray;
    out vec4 col,attr;
    out float haze,altitude;
    uniform vec2 tuft;
    void main(){
      mat3 T=mat3(x,y,z);
      vec3 q0=p,n0=n;
      if(style.y>7.5){
        // Bend the entire closed tuft with a clamped root. Shorten its axial
        // projection to second order, then transform normals with the same Jacobian.
        float u=clamp(p.y/24.0,0.,1.);
        vec2 slope=tuft*(2.2/24.)*pow(u,1.2);
        float axial=dot(tuft,tuft)*(.71176/24.);
        q0.xz+=tuft*pow(u,2.2);
        q0.y-=axial*pow(u,3.4);
        n0.y=(n.y-dot(n.xz,slope))/max(.6,1.-axial*(3.4/24.)*pow(u,2.4));
      }
      vec3 a=T*q0+o;
      vec3 N=normalize(mat3(cross(y,z),cross(z,x),cross(x,y))*n0);
      altitude=lens.w>.831?a.y:100.;worldNormal=N; normal=normalize(view*N);
      local=p; col=pigment; attr=style;
      if(style.y<-.5){
        col.rgb=coat.rgb;
        if(coat.r>.55&&coat.g<.4&&coat.b<.34)col.rgb=pigment.rgb*(coat.r*1.14);
        attr.y=coat.a>.9?2.:coat.a>.55?1.:0.;
      }
      if(pass==2){
        if(style.w<.5 || o.y>370.) {gl_Position=vec4(2.,2.,2.,1.);return;}
        a.xz+=a.y*vec2(.54,.29);a.y=0.;
      }
      vec3 q=view*(a-center);
      float w=lens.y-lens.z*q.z;
      vec2 xy=q.xy*lens.x;
      if(pass==1) {
        if(pigment.w<.01){gl_Position=vec4(2.,2.,2.,1.);return;}
        vec2 nn=normal.xy+normal.z*q.xy*lens.z/max(w,1.);
        xy+=nn*min(w*3.35,pigment.w*(1.+.48*style.z)*lens.x);
      }
      ray=vec3(-q.xy*lens.z,w);
      gl_Position=vec4(xy*screen.xy+screen.zw*w,mix(-.1*q.z,w-2.,smoothstep(.08,.35,lens.z)),w);
      haze=smoothstep(320.,2300.,-q.z)*lens.w;
    }`;
  const fragment = `#version 300 es
    precision highp float;
    out vec4 frag;
    in vec3 normal,worldNormal,local,ray;
    in vec4 col,attr;
    in float haze,altitude;
    uniform highp int pass;
    uniform vec4 light;
    uniform vec3 mist;
    float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
    void main(){
      if(altitude<-.05 && pass!=2)discard;
      float alpha=attr.x;
      if(pass==2){float a=alpha*.20*(1.-haze);frag=vec4(vec3(.19,.102,.07)*a,a);return;}
      vec3 N=normalize(normal),V=normalize(ray),L=normalize(light.xyz);
      float ndv=clamp(dot(N,V),0.,1.);
      float hemi=normalize(worldNormal).y*.5+.5, nl=dot(N,L);
      float diffuse=smoothstep(-.65,1.,nl), pop=attr.z;
      diffuse=mix(diffuse,.34*smoothstep(-.32,-.24,nl)+.66*smoothstep(.18,.24,nl),pop*.64);
      vec3 tint=col.rgb;
      float type=attr.y;
      if(type>7.5){
        float u=local.y/24., theta=atan(local.z,local.x+.00003);
        float ribs=sin(73.*theta+2.*u)*.42+sin(23.*theta-1.9*u)*.41+.17*sin(124.*theta+3.*u);
        float wet=smoothstep(.30,.56,u+.056*ribs+.038*sin(theta*7.));
        float highlight=.045*ribs*(1.-smoothstep(.03,.24,fwidth(theta)));
        tint=mix(vec3(1.,.90,.71),mix(vec3(.99,.19,.045),vec3(.37,.023,.023),smoothstep(.5,1.,u)),wet)+highlight;
        tint*=.68+.32*smoothstep(0.,.14,u);
      }
      float metal=step(.5,type)*(1.-step(1.5,type));
      float glow=step(1.5,type)*(1.-step(2.5,type));
      float grain=hash(gl_FragCoord.xy);
      float v=clamp(.70*diffuse+.3*hemi,0.,1.);
      vec3 shade=mix(vec3(.43,.40,.46),vec3(1.17,1.095,1.025),v);
      vec3 rgb=tint*shade;
      float grazing=pow(1.-ndv,3.3);
      float rim=pow(1.-ndv,2.)*smoothstep(.0,.86,dot(N,normalize(vec3(.78,.55,-.23))));
      float spec=pow(max(dot(N,normalize(L+V)),0.),mix(24.,74.,metal));
      float cool=pow(max(dot(N,normalize(vec3(-.75,.44,-.68)+V)),0.),7.);
      rgb+=vec3(.93,.97,1.)*(spec*(.105+metal*.71)+cool*.08)*(1.-.6*pop);
      rgb+=vec3(.98,.77,.47)*rim*(.65+.47*metal)+vec3(.22,.24,.27)*grazing*.27;
      rgb+=vec3(.92,.52,.16)*pow(.5+.5*sin(normal.y*11.+normal.x*4.),8.)*metal*.42;
      if(type>2.5 && type<3.5) rgb*=.96+.047*sin(27.*local.x+17.*local.z+1.2*sin(6.*local.y));
      if(type>3.5 && type<4.5) rgb*=.93+.07*grain;
      if(type>4.5 && type<5.5) rgb+=.06*pow(1.-ndv,2.);
      rgb=mix(rgb,tint*(1.+.22*ndv),glow);
      rgb=mix(rgb,mix(vec3(.106,.083,.081),vec3(.819,.796,.771),smoothstep(.66,.75,tint.g)),light.w);
      if(pass==1)rgb=vec3(.075,.047,.05);
      rgb=mix(rgb,mist,haze);
      rgb+=(grain-.5)*.013;
      frag=vec4(clamp(rgb,0.,1.)*alpha,alpha);
    }`;
  function init() {
    const compile = (type, src) => {
      let s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      return s;
    };
    prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vertex));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    for (const key of ['lens', 'screen', 'view', 'center', 'pass', 'light', 'mist', 'tuft'])
      uni[key] = gl.getUniformLocation(prog, key);
    bank = {};
    // Lathed profiles use axial coordinates (height, radius).
    function lathe(name, profile, sides = 14, hard = false, offset = 0) {
      let data = [],
        indices = [];
      function vertexAt(j, k, b) {
        let [h, r] = profile[k],
          a = (TAU * j) / sides + offset;
        let v0 = profile[hard ? b : max(0, k - 1)],
          v1 = profile[hard ? b + 1 : min(profile.length - 1, k + 1)];
        let normal = unit([cos(a) * (v1[0] - v0[0]), v0[1] - v1[1], sin(a) * (v1[0] - v0[0])]);
        data.push(r * cos(a), h, r * sin(a), ...normal);
      }
      for (let k = 0; k < profile.length - 1; k++) {
        let index = data.length / 6;
        for (let j = 0; j < sides; j++) {
          vertexAt(j, k, k);
          vertexAt(j, k + 1, k);
        }
        for (let j = 0; j < sides; j++) {
          let a = index + j * 2,
            b = index + ((j + 1) % sides) * 2;
          indices.push(a, a + 1, b, b, a + 1, b + 1);
        }
      }
      if (hard && sides <= 9) {
        let d = [],
          idx = [];
        for (let j = 0; j < indices.length; j += 3) {
          const points = indices.slice(j, j + 3).map((i) => data.slice(6 * i, 6 * i + 3));
          let n = unit(cross(D(points[1], points[0]), D(points[2], points[0])));
          if (dot(n, n) < 0.1) continue;
          for (const p of points) {
            idx.push(idx.length);
            d.push(...p, ...n);
          }
        }
        data = d;
        indices = idx;
      }
      register(name, data, indices, profile);
    }
    function register(name, data, indices, profile, armor = false) {
      let vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      for (let i = 0; i < 2; i++) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, 3, gl.FLOAT, false, armor ? 40 : 24, i * 12);
      }
      if (armor) {
        gl.enableVertexAttribArray(8);
        gl.vertexAttribPointer(8, 4, gl.FLOAT, false, 40, 24);
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
      const stream = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, stream);
      for (let i = 0; i < 6; i++) {
        gl.enableVertexAttribArray(2 + i);
        gl.vertexAttribPointer(i + 2, i > 3 ? 4 : 3, gl.FLOAT, false, 80, i < 4 ? 12 * i : 48 + (i - 4) * 16);
        gl.vertexAttribDivisor(i + 2, 1);
      }
      bank[name] = {
        profile,
        vao,
        stream,
        indices: indices.length,
        n: 0,
        shadow: false,
        edged: false,
        buf: new Float32Array(1024 * 20),
      };
    }
    if (typeof ForgeParts !== 'undefined') {
      const bytes = (str) => Uint8Array.from(atob(str), (ch) => ch.charCodeAt(0)).buffer;
      for (const [name, [count, verts, indices, profile]] of Object.entries(ForgeParts)) {
        const src = new DataView(bytes(verts)),
          data = new Float32Array(10 * count);
        for (let i = 0; i < count; i++) {
          const v = 14 * i,
            a = 10 * i;
          for (let j = 0; j < 3; j++) {
            data[a + j] = src.getInt16(v + 2 * j, true);
            data[a + 3 + j] = src.getInt8(v + 6 + j) / 127;
          }
          for (let j = 0; j < 4; j++) data[a + 6 + j] = src.getUint8(v + 9 + j) / 255;
        }
        register('forge' + name, data, new Uint16Array(bytes(indices)), profile, true);
      }
    }
    const ball = (n) => Array.from({ length: n + 1 }, (_, i) => [-cos((PI * i) / n), sin((PI * i) / n)]);
    const tuft = [[0, 0]];
    for (let k = 0; k <= 28; k++) {
      const t = k / 28;
      tuft.push([t * 24, (3.55 + 3.42 * sin(PI * Math.pow(t, 0.78))) * (1 - t) ** 0.927]);
    }
    lathe('tuft', tuft, 52);
    lathe('orb', ball(18), 30);
    lathe('oval', ball(10), 16);
    lathe('pearl', ball(6), 10);
    // A unit triangular prism. Fracture maps its top three corners to the
    // surface of each displaced paving stone with an affine instance frame.
    lathe(
      'slab',
      [
        [-1, 0],
        [-1, 1],
        [0, 1],
        [0, 0],
      ],
      3,
      true,
    );
    lathe(
      'shaft',
      [
        [0, 0],
        [0, 1],
        [1, 1],
        [1, 0],
      ],
      16,
      true,
    );
    lathe(
      'rod',
      [
        [0, 0],
        [0, 1],
        [1, 0.8],
        [1, 0],
      ],
      12,
      true,
    );
    lathe(
      'bud',
      [
        [0, 0],
        [0, 0.55],
        [0.16, 0.95],
        [0.36, 1],
        [0.66, 0.74],
        [0.92, 0.24],
        [1, 0],
      ],
      16,
    );
    lathe(
      'tip',
      [
        [0, 0],
        [0, 1],
        [0.44, 0.78],
        [1, 0],
      ],
      15,
    );
    lathe(
      'blade',
      [
        [0, 0],
        [0, 0.72],
        [0.21, 1],
        [0.65, 0.78],
        [1, 0],
      ],
      7,
      true,
    );
    lathe(
      'rock',
      [
        [-1, 0],
        [-0.85, 0.62],
        [-0.27, 1],
        [0.58, 0.85],
        [0.9, 0.59],
        [1, 0],
      ],
      7,
      true,
    );
    lathe(
      'chip',
      [
        [-1, 0],
        [-0.3, 1],
        [0.52, 0.77],
        [1, 0],
      ],
      5,
      true,
    );
    lathe(
      'box',
      [
        [-1, 0],
        [-1, Math.SQRT2],
        [1, Math.SQRT2],
        [1, 0],
      ],
      4,
      true,
      PI / 4,
    );
    lathe(
      'eave',
      [
        [0, 0],
        [0, Math.SQRT2],
        [1, 0.96],
        [1, 0],
      ],
      4,
      true,
      PI / 4,
    );
    lathe(
      'halo',
      Array.from({ length: 11 }, (_, i) => [0.08 * sin((i * TAU) / 10), 1 + 0.08 * cos((i * TAU) / 10)]),
      44,
    );
    gl.bindVertexArray(null);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  if (gl) {
    buffer.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      active = false;
    });
    buffer.addEventListener('webglcontextrestored', () => {
      init();
      active = true;
    });
    try {
      init();
    } catch (e) {
      console.error(e);
      active = false;
    }
  }
  function emit(type, f, d, color, material = 0, edge = 0.26, shadow = 1) {
    if (fade < 0.002) return;
    const q = bank[type];
    if (q.n * 20 >= q.buf.length) {
      let b = new Float32Array(q.buf.length * 2);
      b.set(q.buf);
      q.buf = b;
    }
    const buf = q.buf;
    let k = 20 * q.n++;
    for (let a = 0; a < 3; a++) {
      const v = f[a],
        s = d[a];
      buf[k++] = v[0] * s;
      buf[k++] = v[1] * s;
      buf[k++] = v[2] * s;
    }
    const p = f[3];
    buf[k++] = p[0];
    buf[k++] = p[1];
    buf[k++] = p[2];
    buf[k++] = ((color >> 16) & 255) / 255;
    buf[k++] = ((color >> 8) & 255) / 255;
    buf[k++] = (color & 255) / 255;
    buf[k++] = edge;
    buf[k++] = fade;
    buf[k++] = material;
    buf[k++] = tone;
    buf[k++] = shadow;
    q.edged ||= edge > 0.01;
    q.shadow ||= shadow;
  }
  // Compute the lowest support point of every moving solid in this rig
  // from its axial profile. A roll transfers support from feet to palm to back.
  function support() {
    const counts = Object.values(bank).map((q) => [q, q.n]);
    return (level) => {
      let bottom = Infinity;
      for (const [q, first] of counts) {
        let b = q.buf;
        for (let j = first * 20; j < q.n * 20; j += 20) {
          if (b[j + 17] === 5) continue;
          const radius = hypot(b[j + 1], b[j + 7]);
          for (const [h, r] of q.profile) bottom = min(bottom, b[j + 10] + h * b[j + 4] - r * radius);
        }
      }
      if (!Number.isFinite(bottom)) return 0;
      const shift = level - bottom;
      for (const [q, first] of counts) for (let j = first * 20; j < q.n * 20; j += 20) q.buf[j + 10] += shift;
      return shift;
    };
  }
  function solid(f, name, pos, size, col, mat = 0, edge = 0.23, rot, shadow = 1) {
    const tr = rot ? frame(f, pos, ...rot) : [f[0], f[1], f[2], pt(f, pos)];
    emit(name, tr, size, col, mat, edge, shadow);
  }
  function ball(f, p, d, col, m = 0, edge = 0.21, rot, shape = 'oval') {
    solid(f, shape, p, d, col, m, edge, rot);
  }
  function stick(f, a, b, r, col, mat = 0, edge = 0.19, shape = 'shaft', w = r, ref = X) {
    const delta = D(b, a),
      h = sqrt(dot(delta, delta));
    if (h < 0.001) return;
    emit(shape, along(f, a, b, ref), [r, h, w], col, mat, edge);
  }
  function camera(center, yaw, pitch, dist, focal, cx = W * 0.5, cy = H * 0.5, roll = 0) {
    const f = frame(I, center, yaw, -pitch, roll);
    return { axes: f, center, dist, focal, cx, cy, pv: 1, fog: 0 };
  }
  function scope(point, view = cam) {
    const d = D(point, view.center),
      u = dot(d, view.axes[0]),
      v = dot(d, view.axes[1]),
      dep = view.dist - view.pv * dot(d, view.axes[2]),
      k = view.focal / max(1, dep);
    return { x: view.cx + u * k, y: view.cy - v * k, k, den: dep };
  }
  function begin(view, t, stylized = 0, clear = true, resetStats = clear) {
    if (buffer.width !== world.width || buffer.height !== world.height) {
      buffer.width = world.width;
      buffer.height = world.height;
    }
    if (resetStats) {
      stats = { parts: 0, draws: 0, triangles: 0 };
    }
    cam = view;
    now = t;
    fade = 1;
    tone = stylized;
    gl.viewport(0, 0, buffer.width, buffer.height);
    gl.useProgram(prog);
    gl.clear(gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT | (clear ? gl.COLOR_BUFFER_BIT : 0));
    gl.uniformMatrix3fv(
      uni.view,
      false,
      [0, 1, 2].flatMap((k) => view.axes.slice(0, 3).map((v) => v[k])),
    );
    gl.uniform3fv(uni.center, view.center);
    gl.uniform4f(uni.lens, view.focal, view.dist, view.pv, view.fog || 0);
    gl.uniform4f(uni.screen, 2 / W, 2 / H, (2 * view.cx) / W - 1, 1 - (2 * view.cy) / H);
    gl.uniform3fv(
      uni.mist,
      [
        [0.976, 0.888, 0.777],
        [0.76, 0.87, 0.96],
        [0.41, 0.31, 0.49],
        [0.64, 0.81, 0.75],
      ][G?.realm || 0],
    );
    gl.uniform4f(uni.light, -0.56, 0.77, 0.46, view.flat || 0);
  }
  function flush(shadows = false) {
    let list = Object.values(bank).filter((b) => b.n);
    for (const q of list) {
      gl.bindBuffer(gl.ARRAY_BUFFER, q.stream);
      gl.bufferData(gl.ARRAY_BUFFER, q.buf.subarray(0, 20 * q.n), gl.STREAM_DRAW);
      stats.parts += q.n;
    }
    gl.enable(gl.BLEND);
    function draw(pass) {
      gl.uniform1i(uni.pass, pass);
      gl.cullFace(pass === 1 ? gl.FRONT : gl.BACK);
      for (let q of list) {
        if ((pass === 2 && !q.shadow) || (pass === 1 && !q.edged)) continue;
        gl.bindVertexArray(q.vao);
        gl.drawElementsInstanced(gl.TRIANGLES, q.indices, gl.UNSIGNED_SHORT, 0, q.n);
        stats.draws++;
        stats.triangles += (q.n * q.indices) / 3;
      }
    }
    if (shadows) {
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.STENCIL_TEST);
      gl.stencilFunc(gl.EQUAL, 0, 255);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR);
      draw(2);
      gl.disable(gl.STENCIL_TEST);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
    }
    draw(0);
    draw(1);
    gl.bindVertexArray(null);
    for (let q of list) {
      q.n = 0;
      q.edged = q.shadow = false;
    }
  }
  function paint(alpha = 1) {
    c.save();
    c.globalAlpha *= alpha;
    c.drawImage(buffer, 0, 0, W, H);
    c.restore();
  }
  // The only photographic surface in the renderer is the original whiteboard
  // on the opening set. The awakened ink shares its exact projective camera.
  let plate = null;
  function board(img, amount) {
    if (!plate || plate.main !== prog) {
      const code = (type, src) => {
        let s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
        return s;
      };
      const p = gl.createProgram();
      gl.attachShader(
        p,
        code(
          gl.VERTEX_SHADER,
          `#version 300 es
        precision highp float;
        uniform mat3 view;
        uniform vec3 center;
        uniform vec4 screen,lens;
        out vec2 uv;
        void main(){
          uv=vec2(float(gl_VertexID%2),float(gl_VertexID/2));
          vec3 q=view*(vec3((uv.x*1707.-1030.)/1.515,(859.-uv.y*1280.)/1.515,-.65)-center);
          float w=lens.y-q.z;
          gl_Position=vec4(q.xy*lens.x*screen.xy+screen.zw*w,w-2.,w);
        }`,
        ),
      );
      gl.attachShader(
        p,
        code(
          gl.FRAGMENT_SHADER,
          `#version 300 es
        precision highp float;
        in vec2 uv;
        uniform sampler2D source;
        uniform float amount;
        out vec4 frag;
        void main(){
          vec3 rgb=texture(source,uv).rgb;
          frag=vec4(rgb*amount,amount);
        }`,
        ),
      );
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      for (let k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
        gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
      for (let k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
      plate = { p, tex, main: prog };
    }
    let { p, tex } = plate;
    gl.useProgram(p);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    const loc = (s) => gl.getUniformLocation(p, s);
    gl.uniform1f(loc('amount'), amount);
    gl.uniform3fv(loc('center'), cam.center);
    gl.uniform4f(loc('screen'), 2 / W, 2 / H, (2 * cam.cx) / W - 1, 1 - (2 * cam.cy) / H);
    gl.uniform4f(loc('lens'), cam.focal, cam.dist, 1, 0);
    gl.uniformMatrix3fv(
      loc('view'),
      false,
      [0, 1, 2].flatMap((k) => cam.axes.slice(0, 3).map((v) => v[k])),
    );
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.CULL_FACE);
    gl.enable(gl.DEPTH_TEST);
    gl.useProgram(prog);
  }
  return {
    board,
    support,
    bristles(dx, dz) {
      gl.uniform2f(uni.tuft, dx, dz);
    },
    get enabled() {
      return active;
    },
    get stats() {
      return stats;
    },
    get time() {
      return now;
    },
    get cam() {
      return cam;
    },
    get gl() {
      return gl;
    },
    get fade() {
      return fade;
    },
    set fade(v) {
      fade = clamp(v);
    },
    A,
    D,
    M,
    dot,
    unit,
    cross,
    blend,
    dir,
    pt,
    frame,
    along,
    bend,
    emit,
    solid,
    ball,
    stick,
    begin,
    flush,
    paint,
    scope,
    camera,
    X,
    Y,
    Z,
    zero,
    I,
  };
})();
