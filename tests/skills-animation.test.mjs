import test from 'node:test'
import assert from 'node:assert/strict'
import { model } from '../src/models.js'
import { Box3 } from 'three'
test('every Finn topic prop renders within the stage with a finite geometry and an expressive fox',()=>{
  for(const topic of [0,1,2,3,4,5,6,7,9,10,12,13]){
    const scene=model({mode:'skills',topic,total:8,basket:[1,2,1,2,1,1]})(.6,0,false)
    assert.ok(scene.getObjectByName('skills-head'))
    const bounds=new Box3().setFromObject(scene,true)
    assert.ok(bounds.max.y<2.78 && bounds.min.y>-2.79 && Number.isFinite(bounds.max.x),'topic '+topic)
  }
})
test('Finn, coins, washer and bubbles animate but reduced motion remains stable',()=>{
  for(const [topic,prop] of [[1,'skills-coin'],[3,'skills-washer'],[10,'skills-bubble-0']]){
    const animate=model({mode:'skills',topic,total:4})
    const values=(t,quiet)=>{
      const scene=animate(t,0,quiet)
      scene.updateMatrixWorld(true)
      return ['skills-head','skills-tail','skills-arm-1',prop].map(n=>scene.getObjectByName(n).matrixWorld.elements.slice())
    }
    const a=values(.2,false),b=values(1.4,false)
    a.forEach((v,i)=>assert.notDeepEqual(v,b[i]))
    assert.deepEqual(values(.2,true),values(4,true))
  }
})
