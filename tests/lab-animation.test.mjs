import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3 } from 'three'
import { model } from '../src/models.js'
const base={mode:'experiment',other:3,run:false}
test('gears rotate in opposite directions, reverse and stop',()=>{
  for(const speed of [1,3,-1,0]){
    const animate=model({...base,part:1,value:speed})
    const first=animate(.2,0,false),a=first.getObjectByName('left').rotation.z,b=first.getObjectByName('right').rotation.z
    const end=animate(.7,0,false)
    assert.ok(Math.abs(end.getObjectByName('left').rotation.z-a-speed*.5)<1e-8)
    assert.ok(Math.abs(end.getObjectByName('right').rotation.z-b+speed*.5)<1e-8)
  }
})
test('magnet polarity, circuit state and gravity produce different visual results',()=>{
  const repel=model({...base,part:2,value:1})(5,0,false)
  const attract=model({...base,part:2,value:0})(5,0,false)
  assert.ok(repel.getObjectByName('pole1').position.x>attract.getObjectByName('pole1').position.x)
  assert.ok(model({...base,part:3,value:1})(1,0,false).getObjectByName('lab-circuit-0'))
  assert.equal(model({...base,part:3,value:0})(1,0,false).getObjectByName('lab-circuit-0'),undefined)
  const moon=model({...base,part:4,value:1.6,run:true})
  const earth=model({...base,part:4,value:9.8,run:true})
  assert.ok(earth(.5,0,false).getObjectByName('fall').position.y<moon(.5,0,false).getObjectByName('fall').position.y)
  assert.equal(earth(4,0,false).getObjectByName('fall').position.y,moon(4,0,false).getObjectByName('fall').position.y)
})
test('all science activities remain still in quiet mode with finite bounded geometry',()=>{
  for(const [part,value,other] of [[1,3,3],[2,1,3],[3,1,3],[4,9.8,3],[5,6,0],[5,0,6]]){
    const animate=model({...base,part,value,other,run:true})
    const capture=t=>{
      const scene=animate(t,0,true)
      scene.updateMatrixWorld(true)
      const matrices=[]
      scene.traverse(m=>{if(m.isMesh)matrices.push(m.matrixWorld.elements.slice())})
      const bounds=new Box3().setFromObject(scene,true)
      assert.ok(bounds.max.y<2.78 && bounds.min.y>-2.79 && Number.isFinite(bounds.max.x))
      return matrices
    }
    assert.deepEqual(capture(.2),capture(4))
  }
})
