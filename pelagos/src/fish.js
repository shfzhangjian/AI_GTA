// Body stations are measured from the snout in fractions of total length.
// Each station gives the dorsal, ventral and lateral radii of a cross section.
const forms = [
  { // Yellowtail fusilier
    eye: [.119, .021, .026], tail: .119,
    sections: [
      [0,.009,.008,0], [.05,.039,.033,.024], [.13,.071,.067,.043],
      [.26,.098,.091,.066], [.38,.100,.086,.065], [.53,.075,.064,.050],
      [.67,.044,.035,.027], [.77,.023,.018,.012], [.829,.024,.020,.010]
    ]
  },
  { // Longfin bannerfish
    eye: [.205, .059, .037], tail: .134,
    sections: [
      [0,-.041,.063,0], [.041,-.026,.076,.024], [.105,.006,.094,.040],
      [.172,.096,.135,.061], [.251,.187,.190,.082], [.343,.250,.238,.091],
      [.426,.268,.250,.089], [.53,.235,.207,.073], [.65,.143,.119,.046],
      [.736,.064,.053,.022], [.785,.043,.038,.014], [.822,.049,.046,.012]
    ]
  },
  { // Trevally
    eye: [.136, .021, .030], tail: .172,
    sections: [
      [0,.008,.014,0], [.053,.071,.055,.040], [.124,.118,.099,.066],
      [.225,.160,.137,.083], [.342,.171,.142,.088], [.48,.14,.113,.072],
      [.602,.085,.065,.045], [.719,.036,.027,.021], [.784,.021,.017,.012],
      [.829,.024,.022,.011]
    ]
  }
];

const {sin, cos, PI, sqrt} = Math;
const mix = (a,b,x) => a+(b-a)*x;
const sub = (a,b) => a.map((n,i)=>n-b[i]);
const norm = a => a.map(x=>x/(Math.hypot(...a)||1));
const cross = ([x,y,z],[a,b,c]) => [y*c-z*b,z*a-x*c,x*b-y*a];
const spline = (a,b,c,d,x) =>
  b + x*.5 * (c-a + x * (2*a-5*b+4*c-d + x*(3*(b-c)+d-a)));

function makeFish(type, vertices, indices) {
  const {sections, eye, tail} = forms[type];
  const banner = type === 1;
  const jack = type === 2;
  const end = sections.at(-1)[0];
  function radii(s) {
    let j = 1;
    while (j < sections.length-1 && s > sections[j][0]) ++j;
    const a = sections[j-2] ?? sections[j-1], b = sections[j-1];
    const c = sections[j], d = sections[j+1] ?? sections[j];
    const p = Math.max(0, Math.min(1, (s-b[0])/(c[0]-b[0])));
    return [1,2,3].map(k=>spline(a[k],b[k],c[k],d[k],p));
  }
  // Build parametric patches. A separate UV pair controls fin rays and iris.
  function patch(part, nx, ny, at) {
    const base = vertices.length/9;
    for (let j=0; j<=ny; ++j) {
      for (let i=0; i<=nx; ++i) {
        const a = i/nx, b = j/ny;
        const p = at(a,b);
        const du = sub(at(Math.min(1,a+.001),b),at(Math.max(0,a-.001),b));
        const dv = sub(at(a,Math.min(1,b+.001)),at(a,Math.max(0,b-.001)));
        const n = norm(cross(du,dv));
        vertices.push(...p,...n,a,b,part);
        if (i<nx && j<ny) {
          const k = base+j*(nx+1)+i, l = k+nx+1;
          indices.push(k,k+1,l,l,k+1,l+1);
        }
      }
    }
  }
  patch(0, type ? 48 : 30, type ? 24 : 16, (a,b) => {
    const s = end*a;
    const [top,bottom,width] = radii(s);
    return [.43-s, mix(-bottom,top,.5+.5*sin(2*PI*b)),width*cos(2*PI*b)];
  });
  // The caudal fin spreads out from a narrow peduncle into two swept lobes.
  patch(1, 6, 20, (a,b) => {
    const q = 2*b-1, h = Math.abs(q);
    const edge = banner ? 1-.047*q*q : .886+.148*h**1.7-.043*h**12;
    const s = mix(.798,edge,a);
    return [.43-s, q*mix(banner?.044:.018,tail,a), .009*sin(PI*a)*(1-q*q)];
  });
  // Dorsal and anal membranes. Bannerfish have a trailing fourth dorsal spine.
  for (const side of [1,-1]) {
    const dorsal = side===1;
    const start = banner ? (dorsal?.331:.381) : (dorsal?.274:.47);
    const finish = banner ? .735 : .726;
    patch(dorsal?2:3, 28, 5, (a,b)=>{
      const s = mix(start,finish,a);
      const base = radii(s)[dorsal?0:1];
      const height = banner ? (.037+.066*a) * (1-a**7) :
        (.013+(dorsal?.058:.032)*Math.exp(-a*10)) * (jack?1.6:1) * (1-a**7);
      const sweep = (banner?.11:.055)*(1-a*a) + .03;
      return [.43-s-sweep*b,side*(base-.01+height*b+.009*b), .006*sin(4*a)*b];
    });
  }
  if (banner) {
    patch(7, 20, 5, (a,b)=>{
      const x = .331+.085*a+.689*a*a;
      return [.43-x-.159*b*(1-a)**1.4,
        .211+.405*(1-(1-a)**3)-.092*a*a+.032*b, .018*sin(5*a)*a];
    });
  }
  for (const side of [-1,1]) {
    patch(4, 8, 3, (a,b)=>{
      const s = (banner?.31:.33)+a*.053;
      const h = radii(s)[1];
      return [.43-s-b*(banner?.099:.08)*(1-a*.56),-h+.007-b*(banner?.113:.041)*(1-.54*a),
        side*(.016+.032*b)];
    });
    patch(5, 10, 5, (a,b)=>{
      const s = (banner?.32:.232)+a*.043;
      const span = (banner?.158:jack?.255:.171)*(1-a*.55-.15*a**4+.068*sin(a*PI));
      const y = banner ? -.043 : -.015;
      return [.43-s-b*span, y-.045*a+b*(.029-.044*a)-.029*sin(PI*b)*(1.0-.6*a),
        side*(radii(s)[2]*.82 + .088*b + .027*sin(PI*b))];
    });
    // Eyeball caps conform to the cheek instead of floating over the head.
    patch(6, 16, 4, (a,b)=>{
      const s = eye[0]+cos(2*PI*a)*eye[2]*b;
      const y = eye[1]+sin(2*PI*a)*eye[2]*b;
      const [hi,lo,width] = radii(s);
      const t = (2*y+lo-hi)/(hi+lo);
      return [.43-s, y, side*(width*sqrt(Math.max(0,1-t*t))+.001+eye[2]*.42*(1-b*b))];
    });
  }
}

function schoolData() {
  const fish = [];
  let state = 73891;
  const next = () => (state = Math.imul(state,1664525)+1013904223 >>> 0) / 4294967296;
  function school(type, route, count, size, separation) {
    const group = [];
    while(group.length < count) {
      const offset = [next()*2-1,next()*2-1,next()*2-1];
      if (Math.hypot(...offset)>1 ||
          group.some(p => Math.hypot(...sub(offset,p)) < separation)) continue;
      group.push(offset);
      fish.push(...offset, next(), type, route, size*(.77+.43*next()), next());
    }
  }
  school(0, 0, 48, .253, .25);
  school(0, 1, 32, .193, .28);
    school(0, 5, 24, .276, .38);
  school(1, 2, 4, .329, .72);
  school(1, 3, 3, .289, .72);
  school(2, 4, 7, .710, .56);
  return new Float32Array(fish);
}

export async function createFish(device, globals) {
  const response = await fetch('shaders/fish.wgsl');
  if (!response.ok) throw new Error(response.statusText);
  const module = device.createShaderModule({
    label:'Reef fish', code:globals.code+'\n'+await response.text()
  });
  function upload(data,usage) {
    const b = device.createBuffer({size:data.byteLength, usage:usage|GPUBufferUsage.COPY_DST});
    device.queue.writeBuffer(b,0,data);
    return b;
  }
  const vertices = [], indices = [], draws = [];
  const instances = schoolData();
  let first = 0;
  for(let type=0;type<forms.length;++type) {
    const start = indices.length;
    makeFish(type,vertices,indices);
    let count = 0;
    while(instances[(first+count)*8+4]===type) ++count;
    draws.push([indices.length-start,count,start,0,first]);
    first += count;
  }
  const geometry = upload(new Float32Array(vertices),GPUBufferUsage.VERTEX);
  const elements = upload(new Uint16Array(indices),GPUBufferUsage.INDEX);
  const shoal = upload(instances,GPUBufferUsage.VERTEX);
  const pipeline = await device.createRenderPipelineAsync({
    label:'Shoals',
    layout:device.createPipelineLayout({bindGroupLayouts:[globals.layout]}),
    vertex:{module, entryPoint:'fishVertex', buffers:[
      {arrayStride:36, attributes:[0,1,2].map(i=>({shaderLocation:i,offset:i*12,format:'float32x3'}))},
      {arrayStride:32, stepMode:'instance', attributes:[
        {shaderLocation:3,offset:0,format:'float32x4'},
        {shaderLocation:4,offset:16,format:'float32x4'}
      ]}
    ]},
    fragment:{module, entryPoint:'fishColor', targets:[{format:'rgba16float'}]},
    depthStencil:{format:'depth32float',depthCompare:'less',depthWriteEnabled:true}
  });
  return pass=>{
    pass.setPipeline(pipeline);
    pass.setBindGroup(0,globals.group);
    pass.setVertexBuffer(0,geometry);
    pass.setVertexBuffer(1,shoal);
    pass.setIndexBuffer(elements,'uint16');
    for (const draw of draws) pass.drawIndexed(...draw);
  };
}
