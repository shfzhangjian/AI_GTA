/** Export the game rig, with its transform pivots intact, for the Blender scene. */
import { Scene } from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { ambulance, critter } from '../src/models.js';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const levels = JSON.parse(readFileSync('src/levels.json', 'utf8'));
mkdirSync('work', { recursive: true });
globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((data) => {
      this.result = data;
      this.onloadend?.();
    });
  }
};
const scene = new Scene();
const van = ambulance();
const [x, z, yaw] = levels[0].start;
van.root.position.set(x, -0.011, z);
van.root.rotation.y = yaw;
van.key.rotation.y = -yaw - 0.24;
van.key.name = '发条钥匙';
van.chassis.name = '底盘';
van.body.name = '车身';
van.root.name = '发条救护车';
van.wheels.forEach(({ hub, spin }, i) => {
  hub.name = '转向 ' + i;
  spin.name = '车轮 ' + i;
});
scene.add(van.root);
for (let i = 0; i < 3; i++) {
  const pet = critter(i);
  pet.root.name = levels[i].animal;
  pet.ears.forEach((e, k) => (e.name = k ? '右耳' : '左耳'));
  pet.eyes.forEach((e, k) => (e.name = k ? '右眼' : '左眼'));
  pet.head.name = '头';
  pet.root.position.set(levels[0].patient[0] - i * 1.85, -0.044, levels[0].patient[1] + i * 0.2);
  pet.root.rotation.y = 0.34;
  pet.root.scale.setScalar([1.13, 1.16, 1.22][i]);
  scene.add(pet.root);
}
const result = await new GLTFExporter().parseAsync(scene, { binary: true, onlyVisible: true });
writeFileSync('art/actors.glb', new Uint8Array(result));
