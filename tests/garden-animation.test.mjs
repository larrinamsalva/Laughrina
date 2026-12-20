import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3 } from 'three'
import { model } from '../src/models.js'
const values = (animate,t,quiet,names) => {
  const scene=animate(t,0,quiet)
  scene.updateMatrixWorld(true)
  return names.map(name=>scene.getObjectByName(name).matrixWorld.elements.slice())
}
test('garden water, independent butterflies, drifting petals and lily pads animate and stay still in quiet mode',()=>{
  const animate=model({mode:'garden',items:[0,1,2,3,4,5]})
  const names=['drop0','garden-ripple-1','garden-butterfly-0','garden-butterfly-1','garden-wing-2-r','garden-petal-3','garden-lily-1']
  const a=values(animate,.3,false,names), b=values(animate,1.1,false,names)
  names.forEach((_,i)=>assert.notDeepEqual(a[i],b[i]))
  assert.deepEqual(values(animate,.3,true,names),values(animate,9,true,names))
  const scene=animate(.9,0,false)
  const bounds=new Box3().setFromObject(scene,true)
  assert.ok(bounds.max.y<2.78 && bounds.min.y>-2.79 && Number.isFinite(bounds.max.x))
})
test('planting animates only the latest flower and retains exactly the newest twenty blooms',()=>{
  const petals=Array.from({length:100},(_,i)=>i%6)
  const animate=model({mode:'garden',items:petals,newBloom:true})
  const scene=animate(.32,0,false)
  const names=[]
  scene.traverse(node=>{if(node.name==='bloom'||node.name==='garden-new-bloom')names.push(node.name)})
  assert.equal(names.length,20)
  assert.equal(names.filter(n=>n==='garden-new-bloom').length,1)
  const first=scene.getObjectByName('garden-new-bloom').scale.x
  const full=animate(2,0,false).getObjectByName('garden-new-bloom').scale.x
  assert.ok(first<full)
  assert.equal(animate(.3,0,true).getObjectByName('garden-new-bloom').scale.x,full)
})
