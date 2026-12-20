import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3 } from 'three'
import { model } from '../src/models.js'

test('all six permanent kingdom decorations are visible and within scene bounds',()=>{
  const scene=model({mode:'town',items:[0,1,2,3,4,5]})(.8,0,false)
  for(let n=0;n<6;n++) assert.ok(scene.getObjectByName('town-decoration-'+n))
  const empty=model({mode:'town',items:[]})(.8,0,false)
  assert.equal(empty.getObjectByName('town-decoration-0'),undefined)
  const bounds=new Box3().setFromObject(scene,true)
  assert.ok(bounds.max.y<2.78 && bounds.min.y>-2.79 && Number.isFinite(bounds.max.x))
})
test('flags, balloons and flowers move independently, new purchases settle and quiet mode stays still',()=>{
  const animate=model({mode:'town',items:[0,3,5],newDecoration:5})
  const names=['town-flag-0','town-flag-1','town-balloon-0','town-flower-0','town-lantern-0','town-decoration-5']
  const values=(t,quiet)=>{
    const s=animate(t,0,quiet)
    s.updateMatrixWorld(true)
    return names.map(name=>s.getObjectByName(name).matrixWorld.elements.slice())
  }
  const a=values(.32,false),b=values(1.4,false)
  names.forEach((_,i)=>assert.notDeepEqual(a[i],b[i]))
  assert.deepEqual(values(.3,true),values(8,true))
  assert.equal(animate(.3,0,true).getObjectByName('town-decoration-5').scale.x,1)
})
