import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { runInNewContext } from 'node:vm'
import { Box3 } from 'three'
import { hostRig } from '../src/laughrina.js'
import { fresh, validated } from '../src/data.js'
import { lines } from '../src/lines.js'
test('all jokes, moods, labels and roast levels match Laughrina 49555c9', () => {
  const data = readFileSync('app.js', 'utf8').split(/let currentMode\s*=/)[0]
  const json = runInNewContext(
    data + '\n;' + readFileSync('comedy-pack.js', 'utf8') + '\n;JSON.stringify({modes,moods,roasts})',
  )
  assert.equal(
    createHash('sha256').update(json).digest('hex'),
    'be20e17f5c927f466fefe8d79eb45db08600321c52043cf08603b9502d0cd5ff',
  )
  const { modes, moods, roasts } = JSON.parse(json)
  assert.equal(Object.values(modes).flatMap((m) => m.jokes).length, 85)
  assert.equal(Object.values(roasts).flat().length, 21)
  assert.equal(moods.length, 5)
})
test('old family settings default to silent guidance without changing rewards', () => {
  const data = fresh()
  data.stars.push('0-story')
  delete data.settings.voice
  const updated = validated(data)
  assert.equal(updated.settings.voice, false)
  assert.deepEqual(updated.stars, data.stars)
  data.settings.voice = 'yes'
  assert.throws(() => validated(data))
})
test('hub, seven world and avatar introductions all have distinct tracks', () => {
  assert.equal(new Set(lines).size, 9)
  const hashes = lines.map((_, i) => {
    const track = readFileSync('public/voice/' + i + '.mp3')
    assert.ok(track.length > 22000)
    return createHash('sha256').update(track).digest('hex')
  })
  assert.equal(new Set(hashes).size, 9)
})
test('Laughrina poses animate in 3D, and reduced motion holds a still pose', () => {
  const animate = hostRig()
  const pose = (t, act, still = false) => {
    const g = animate(t, act, false, still)
    const bounds = new Box3().setFromObject(g, true)
    assert.ok(bounds.max.y < 2.8 && bounds.min.y > -2.85)
    return ['avatar-head', 'smile', 'sleeve1', 'leg1'].map((name) =>
      g.getObjectByName(name).matrixWorld.elements.slice(),
    )
  }
  for (const action of ['welcome', 'laugh', 'dance', 'cheer']) {
    assert.notDeepEqual(pose(0.25, action), pose(0.9, action))
    assert.deepEqual(pose(0.25, action, true), pose(0.9, action, true))
  }
  assert.notDeepEqual(pose(0.4, 'laugh'), pose(0.4, 'dance'))
})
