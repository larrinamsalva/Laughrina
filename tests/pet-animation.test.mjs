import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3 } from 'three'
import { model } from '../src/models.js'

const pose = (animate, time, quiet = false) => {
  const scene = animate(time, 0, quiet)
  scene.updateMatrixWorld(true)
  return scene
}
const part = (scene, name) => scene.getObjectByName(name).matrixWorld.elements.slice()
test('all six pets have independent expressive heads, tails and moving species-specific features', () => {
  for (let pet = 0; pet < 6; pet++) {
    const animate = model({mode:'pet', pet, items:[], react:false})
    const a = pose(animate, .25)
    const features = ['pet-head','pet-tail',pet === 3 ? 'pet-wing1' : pet === 4 ? 'pet-paw1' : 'pet-ear1']
    const initial = features.map(name => part(a,name))
    const b = pose(animate, .94)
    features.forEach((name,i) => assert.notDeepEqual(part(b,name),initial[i]))
    const bounds = new Box3().setFromObject(b,true)
    assert.ok(bounds.max.y < 2.75 && bounds.min.y > -2.77)
    assert.ok(Number.isFinite(bounds.max.x))
    const quietA = features.map(name => part(pose(animate, .25,true),name))
    const quietB = features.map(name => part(pose(animate, 4.4,true),name))
    assert.deepEqual(quietA,quietB)
  }
})
test('play reaction is short-lived with a heart and toy, quiet mode stays still', () => {
  const animate = model({mode:'pet', pet:0, items:[], react:true, action:'play'})
  const scene=pose(animate,.4)
  assert.ok(scene.getObjectByName('pet-heart').scale.x > .1)
  assert.ok(scene.getObjectByName('pet-toy'))
  assert.ok(pose(animate,4).getObjectByName('pet-heart').scale.x < .01)
  const still = part(pose(animate,1,true),'pet')
  assert.deepEqual(part(pose(animate,6,true),'pet'),still)
})
