import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3 } from 'three'
import { model } from '../src/models.js'
test('all seven ornament types are distinct and only the latest 24 of 500 saved notes appear',()=>{
  const items=Array.from({length:500},(_,i)=>({type:i%7,note:'Local message '+i}))
  const original=JSON.stringify(items)
  const scene=model({mode:'tree',items})(.8,0,false)
  let count=0
  scene.traverse(m=>{if(m.name.startsWith('humanity-ornament-'))count++})
  assert.equal(count,24)
  for(let n=0;n<7;n++) assert.ok(scene.getObjectByName('humanity-type-'+n))
  assert.equal(JSON.stringify(items),original)
  const bounds=new Box3().setFromObject(scene,true)
  assert.ok(bounds.max.y<2.78 && bounds.min.y>-2.79 && Number.isFinite(bounds.max.x))
})
test('canopy, ornaments and drifting lights move; new ornament grows once; reduced motion is still',()=>{
  const animate=model({mode:'tree',items:[{type:1},{type:4}],newOrnament:true})
  const names=['humanity-crown-0','humanity-crown-1','humanity-ornament-0','humanity-ornament-1','humanity-mote-0']
  const values=(t,quiet)=> {
    const scene=animate(t,0,quiet)
    scene.updateMatrixWorld(true)
    return names.map(name=>scene.getObjectByName(name).matrixWorld.elements.slice())
  }
  const a=values(.32,false),b=values(1.4,false)
  names.forEach((_,i)=>assert.notDeepEqual(a[i],b[i]))
  assert.deepEqual(values(.3,true),values(8,true))
  assert.equal(animate(.3,0,true).getObjectByName('humanity-ornament-0').scale.x,1)
  assert.equal(animate(.3,0,false).getObjectByName('humanity-ornament-1').scale.x,1)
})
