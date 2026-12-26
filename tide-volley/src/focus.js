import * as T from 'three'

// A low-resolution plate leaves the silhouettes of the moving hands, eyelashes
// and hair at full render resolution. No depth texture or temporal history.
export function portraitPass(renderer,scene,players){
 const plate=new T.WebGLRenderTarget(1,1)
 const screen=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const blur=new T.ShaderMaterial({
  uniforms:{image:{value:plate.texture},radius:{value:new T.Vector2()}},
  vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
   uniform sampler2D image;
   uniform vec2 radius;
   varying vec2 vUv;
   void main(){
    vec3 col=texture2D(image,vUv).rgb;
    for(int i=0;i<16;i++){
     float idx=float(i)+.5;
     float a=idx*2.399963;
     vec2 unit=vec2(cos(a),sin(a));
     col+=texture2D(image,vUv+radius*unit*sqrt(idx/16.)).rgb;
    }
    gl_FragColor=vec4(mix(col/17.,vec3(.88,.95,1.),.065),1.);
    #include <colorspace_fragment>
   }`,
  depthWrite:false,depthTest:false
 })
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),blur))
 const actors=players.slice(0,2)
 return (camera,radius)=>{
  const {width,height}=renderer.domElement
  plate.setSize(Math.ceil(width/4),Math.ceil(height/4))
  blur.uniforms.radius.value.set(radius*height/width,radius)
  const hidden=[]
  for(const a of actors)a.visible=false
  for(const n of scene.children)if(n.visible&&n.userData.inFocus){hidden.push(n);n.visible=false}
  // Only the foreground pass needs to refresh the live shadow map.
  renderer.shadowMap.autoUpdate=false
  renderer.setRenderTarget(plate)
  renderer.render(scene,camera)
  renderer.shadowMap.autoUpdate=true
  renderer.setRenderTarget(null)
  renderer.render(screen,lens)
  for(const n of hidden)n.visible=true
  const back=[]
  for(const n of scene.children)if(n.visible&&!n.isLight&&!n.userData.inFocus){back.push(n);n.visible=false}
  for(const a of actors)a.visible=true
  renderer.autoClear=false
  renderer.render(scene,camera)
  renderer.autoClear=true
  for(const n of back)n.visible=true
 }
}
