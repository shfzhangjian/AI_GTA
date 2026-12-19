import * as T from 'three'
import { rng } from './terrain.js'

// Keep the particle volume centred on the viewer. Particles wrap around the
// field instead of following the camera. Both motion and fade are continuous.
export function atmosphere(scene, map) {
  const random = rng(map.seed * 71),
    snow = map.biome === 'alpine',
    dust = map.biome === 'dry'
  const count = snow ? 2600 : dust ? 650 : 290
  const geo = new T.BufferGeometry(),
    positions = new Float32Array(count * 3)
  for (let i = 0; i < positions.length; i++) positions[i] = (random() - 0.5) * 74
  geo.setAttribute('position', new T.BufferAttribute(positions, 3))
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { tick: { value: 0 }, density: { value: 1 } },
    vertexShader: `
      uniform float tick;
      uniform float density;
      varying float fade;
      varying float theta;
      void main(){
        float seed=fract(position.x*14.15);
        theta=tick*(1.+2.*seed)+position.y;
        vec3 v=position+vec3(tick*(.9+seed*.6)+sin(theta)*.54,
          -tick*${snow ? '2.15' : dust ? '.06' : '.93'}*(.54+seed)+.2*sin(theta),
          .33*tick+.65*cos(theta*.79));
        v = mod(v-cameraPosition+37.,74.)-37.;
        vec4 mv=modelViewMatrix*vec4(v+cameraPosition,1.);
        float d=-mv.z;
        fade=(1.-smoothstep(15.,37.,length(v)))*smoothstep(.45,2.4,d)*(.5+.5*seed);
        gl_PointSize=clamp(density*${snow ? '18.' : dust ? '60.' : '45.'}/max(1.,d),1.,10.);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: `
      varying float fade;
      varying float theta;
      void main(){
        vec2 p=gl_PointCoord-.5;
        float t=theta;
        p=mat2(cos(t),sin(t),-sin(t),cos(t))*p;
        p.x*=${snow || dust ? '1.' : '1.75'};
        float opacity=(1.-smoothstep(.12,.5,length(p)))*fade;
        gl_FragColor=vec4(${snow ? 'vec3(1.,1.,.99),opacity*.79' : dust ? 'vec3(.95,.77,.49),opacity*.19' : 'vec3(.99,.65,.18),opacity*.66'});
      }`,
  })
  const dots = new T.Points(geo, mat)
  dots.frustumCulled = false
  dots.renderOrder = 5
  scene.add(dots)
  return (time, camera, pr) => {
    mat.uniforms.tick.value = time
    mat.uniforms.density.value = pr * Math.min(1.7, 62 / camera.fov)
    dots.visible = snow || camera.position.y < 34
  }
}
