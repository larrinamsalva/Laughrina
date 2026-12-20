import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3 } from 'three'
import { model } from '../src/models.js'
test('all eight original mascots still animate, with four distinct stage palettes',()=>{
  for(let i=0;i<8;i++){
    const animate=model({mode:'actor',model:i,paint:i,pose:0,bg:i%4})
    const a=animate(.2,0,false)
    const before=a.getObjectByName('dancer').rotation.z
    const b=animate(1.2,0,false)
    assert.notEqual(before,b.getObjectByName('dancer').rotation.z)
    const bounds=new Box3().setFromObject(b,true)
    assert.ok(bounds.max.y<3.1 && bounds.min.y>-2.8 && Number.isFinite(bounds.max.x),'mascot '+i)
  }
  const colors=new Set()
  for(let bg=0;bg<4;bg++) colors.add(model({mode:'actor',model:0,paint:0,pose:0,bg})(.5,0,false).getObjectByName('tile').material.color.getHexString())
  assert.equal(colors.size,4)
})
test('disco ball and dance floor animate, while freeze and quiet hold the complete scene still',()=>{
  const config={mode:'actor',model:0,paint:0,bg:0}
  const matrices=(animate,t,quiet)=>{
    const scene=animate(t,0,quiet)
    scene.updateMatrixWorld(true)
    const list=[]
    scene.traverse(m=>{if(m.isMesh)list.push(m.matrixWorld.elements.slice())})
    return list
  }
  const moving=model({...config,pose:0})
  assert.notDeepEqual(matrices(moving,.2,false),matrices(moving,1.2,false))
  assert.deepEqual(matrices(moving,.2,true),matrices(moving,4,true))
  const freeze=model({...config,pose:3})
  assert.deepEqual(matrices(freeze,.2,false),matrices(freeze,4,false))
})
