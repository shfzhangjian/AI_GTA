import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import * as T from 'three';
import {createGame} from '../src/rules.js';
import {collectParts,projectBody} from '../src/nameplates.js';
import {instance,measure} from './projected-units.mjs';

test('HP tracks the projected top and center of all 12 units through 49 animation frames',()=>{
  const w=1440,h=900;
  for(const u of createGame().units){
    const {root,body,pose}=instance(u);
    const parts=collectParts(body);
    for(let i=0;i<=48;i++){
      const t=i/48,yaw=2*Math.PI*t,tilt=.46+.90*t,scale=20+45*t;
      const cam=new T.OrthographicCamera(-w/2/scale,w/2/scale,h/2/scale,-h/2/scale,.1,100);
      const focus=new T.Vector3(0,.94,0);
      cam.position.setFromSphericalCoords(52,Math.PI/2-tilt,yaw).add(focus);
      cam.lookAt(focus);cam.updateMatrixWorld(true);
      const matrix=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
      pose(t);
      const expected=measure(root,yaw,tilt);
      const p=projectBody(parts,matrix,w,h);
      assert.ok(Math.abs(p.x-w/2-expected.x*scale)<.001,u.id+' center at '+i);
      assert.ok(Math.abs(p.y-h/2-expected.y*scale)<.001,u.id+' top at '+i);
    }
    body.position.y=-6;root.updateMatrixWorld(true);
    assert.equal(projectBody(parts,new T.Matrix4(),w,h,true),null,'hidden underground');
  }
});
