/** Verify all exports with the same glTF loader used by the game. Run from the project with node blender/check.mjs. */
import {readFile} from 'node:fs/promises';
import {strict as assert} from 'node:assert';
import {AnimationMixer, Box3, LoopOnce, Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const mechanisms={
    bastion:['CannonL','CannonR','Turret'],
    falcon:['WingL','WingR','Nose'],
    lancer:['Railgun','Mortar','Breech'],
    viper:['WheelFront','WheelRear'],
    atlas:['Drill','Motor','RollerFrontL','RollerRearR'],
    mantis:['Abdomen','ScytheL','ScytheR','SpareL','TalonR']
};
for (const [id,pieces] of Object.entries(mechanisms)) {
    const file = await readFile(new URL('../public/models/' + id + '.glb', import.meta.url));
    const {scene, animations} = await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.length),'');
    assert.equal(animations.length,1);
    const [clip] = animations;
    assert.equal(clip.name, 'Transform');
    assert(Math.abs(clip.duration - 1.6)<.001);
    assert(clip.validate());
    assert(clip.tracks.some(t=>t.times.length===49 && t.times.every((f,i)=>Math.abs(f-i/30)<.0001)));
    for (const key of ['Head','Core','LegL','LegR','ArmL','ArmR',...pieces]){
        assert(scene.getObjectByName(key));
        assert(clip.tracks.some(t=>t.name===key+'.position'));
    }
    const materials=new Set();
    let tris=0;
    scene.traverse(o=>{
        if(!o.isMesh)return;
        materials.add(o.material.name);
        if(o.material.name==='Alloy') assert(o.material.vertexColors);
        tris+=o.geometry.index.count/3;
    });
    assert.deepEqual(materials,new Set(['Alloy','TeamBlue','TeamDark','TeamLight','Glow']));
    const mixer = new AnimationMixer(scene);
    const action = mixer.clipAction(clip);
    action.clampWhenFinished = true;
    action.setLoop(LoopOnce,1).play();
    const frames=[];
    for(let i=0;i<=48;i++){
        mixer.setTime(i*clip.duration/48);
        scene.updateMatrixWorld(true);
        const b = new Box3().setFromObject(scene,true);
        const size = b.getSize(new Vector3());
        assert(b.min.y>=-.005,id+' ground clipping at frame '+i);
        const part = name=>scene.getObjectByName(name);
        const floor = name=>Math.abs(new Box3().setFromObject(part(name),true).min.y);
        if(id==='mantis'){
            for(const [side,sign] of [['L',1],['R',-1]]){
                const hinge=part('Spare'+side).localToWorld(new Vector3(.529*sign,.21,0));
                assert(hinge.distanceTo(part('Talon'+side).position)<.002,'spider hinge at '+i);
                if(i===48) for(const member of ['Talon','Leg','Arm'])assert(floor(member+side)<.005);
            }
        }
        if(id==='viper'&&i===48){
            for (const wheel of pieces) {
                assert(floor(wheel)<.005);
                assert(Math.abs(part(wheel).position.x)<.001);
            }
        }
        if(id==='atlas'&&i===48){
            for (const roller of ['FrontL','FrontR','RearL','RearR'])assert(floor('Roller'+roller)<.005);
        }
        assert(size.x<3.8 && size.y<3.8 && size.z<3.8);
        if(i===0 || i===48) frames.push(size.toArray().map(n=>n.toFixed(2)).join(' × '));
        if(i===0) assert(b.min.y<.005 && size.y>2.65);
        if(i===48) assert(size.y<2.1 && (id==='falcon'?b.min.y>.3:b.min.y<.005));
    }
    console.log(id,clip.tracks.length+' tracks',tris+' triangles',frames.join(' → '));
}
