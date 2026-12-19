const resource=name=>new URL(name,import.meta.url).href
import {GLTFLoader} from './GLTFLoader.js'
import {fleet} from './fleet.mjs'
import {kits} from './sim.mjs'
const loader=new GLTFLoader()
const loaded={},pending={}
function get(name){
 if(!pending[name])pending[name]=loader.loadAsync(resource(name+'.glb')).then(gltf=>loaded[name]=gltf.scene)
 return pending[name]
}
export function prepare(i){
 return Promise.all([...fleet,...kits].map(k=>get(k[0])).concat(get('Gantry'),get('Circuit'+i)))
}
export const prefab=name=>loaded[name]?.clone(true)
