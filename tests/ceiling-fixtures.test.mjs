import test from 'node:test';
import assert from 'node:assert/strict';
import {Euler,Vector3} from 'three';
import decor from '../src/scene/wall-decor.json' with {type:'json'};
import space from '../src/navigation/space-layout.json' with {type:'json'};
import {ceilingEmitter} from '../src/scene/ceilingFixtures.js';

test('Every room emitter faces down from just below its real round opal face',()=>{
  assert.equal(decor.ceilingFixtures.length,4);
  assert.ok(decor.ceilingFixtures.some(f=>f.name==='Studio'));
  assert.ok(decor.ceilingFixtures.some(f=>f.name==='Library'));
  assert.equal(decor.ceilingFixtures.filter(f=>f.name.startsWith('Atelier')).length,2);
  const faceDrop=decor.roundCeiling.opalOffset+decor.roundCeiling.opalDepth/2;
  for(const fitting of decor.ceilingFixtures){
    if(fitting.name==='Library'){
      const rib=space.upperRoof.ribs;
      for(const [axis,positions] of [[0,rib.x],[2,rib.z]])for(const coordinate of positions){
        assert.ok(Math.abs(fitting.position[axis]-coordinate)>decor.roundCeiling.radius+rib.width/2,'library housing mounts on a flat satin field, clear of the shallow ceiling ribs');
      }
    }
    for(const strip of decor.interiorStrips.filter(s=>(s.name==='Library')===(fitting.name==='Library')&&Math.abs(s.position[0]-fitting.position[0])<s.width/2)){
      assert.ok(Math.abs(strip.position[2]-fitting.position[2])>decor.roundCeiling.radius+.035,'round housings clear the recessed linear channels');
    }
    const emitter=ceilingEmitter(fitting),direction=new Vector3(0,0,-1).applyEuler(new Euler(emitter.rotationX,0,0));
    const separation=new Vector3().fromArray(emitter.position).sub(new Vector3().fromArray(fitting.position));
    assert.ok(direction.y<-.99,'light emits down into the room, away from the ceiling');
    assert.ok(separation.clone().normalize().distanceTo(direction)<1e-9,'the source follows the fitting normal, including the pitched ceiling');
    assert.ok(separation.length()-faceDrop>0&&separation.length()-faceDrop<.01,'source is immediately outside the visible diffuser');
    assert.ok(emitter.width<decor.roundCeiling.radius*2,'live source stays within the round housing width');
  }
});
