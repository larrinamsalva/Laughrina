import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { runInNewContext } from 'node:vm'
import { Box3 } from 'three'
import { hostRig } from '../src/laughrina.js'
import { fresh, validated } from '../src/data.js'
import { avatarTracks, isAvatarTrack, lines } from '../src/lines.js'
test('new jokes join the rotation without changing the original Laughrina library', () => {
  const data = readFileSync('app.js', 'utf8').split(/let currentMode\s*=/)[0]
  const json = runInNewContext(
    data + '\n;' + readFileSync('comedy-pack.js', 'utf8') + '\n;JSON.stringify({modes,moods,roasts})',
  )
  const { modes, moods, roasts } = JSON.parse(json)
  assert.equal(Object.values(modes).flatMap((m) => m.jokes).length, 151)
  assert.equal(Object.keys(modes).length, 14)
  const originalModes = Object.fromEntries(Object.entries(modes).slice(0, 6))
  for (const mode of Object.values(modes).slice(6)) assert.equal(mode.jokes.length, 8)
  assert.deepEqual(modes['Porch Talk'].jokes.splice(3, 1), [[
    'What kind of turkey did Forrest Gump eat for Thanksgiving?', 'O-Jenny!',
  ]])
  assert.deepEqual(modes['Animal Chaos'].jokes.splice(2, 1), [[
    'What do you call it when a dog watches a cat trying to poop in the litter box?', 'Prairie dogging!',
  ]])
  assert.equal(
    createHash('sha256').update(JSON.stringify({ modes: originalModes, moods, roasts: Object.fromEntries(Object.entries(roasts).map(([level, texts]) => [level, texts.slice(0, 7)])) })).digest('hex'),
    'be20e17f5c927f466fefe8d79eb45db08600321c52043cf08603b9502d0cd5ff',
  )
  assert.equal(Object.values(originalModes).flatMap((m) => m.jokes).length, 85)
  assert.equal(Object.values(roasts).flat().length, 57)
  assert.deepEqual(Object.values(roasts).map(pool => pool.length), [19, 19, 19])
  assert.equal(new Set(Object.values(roasts).flat()).size, 57)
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
test('both hosts, eight worlds and avatar maker have distinct introductions', () => {
  assert.equal(new Set(lines).size, 11)
  const hashes = lines.map((_, i) => {
    const track = readFileSync('public/voice/' + i + '.mp3')
    assert.ok(track.length > 22000)
    return createHash('sha256').update(track).digest('hex')
  })
  assert.equal(new Set(hashes).size, 11)
})
test('only the avatar greeting and maker get the childlike voice', () => {
  assert.deepEqual(lines.filter((_, i) => isAvatarTrack(i)), [lines[8], lines[9]])
  assert.match(lines[avatarTracks.maker], /make your own character/)
  assert.match(lines[avatarTracks.home], /star of the show/)
})
test('the home stage has three distinct bundled laugh clips', () => {
  const hashes = ['giggle', 'chuckle', 'laughrina'].map((name) => {
    const track = readFileSync('public/voice/' + name + '.mp3')
    assert.ok(track.length > 10000)
    return createHash('sha256').update(track).digest('hex')
  })
  assert.equal(new Set(hashes).size, 3)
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

import { newDraft, looks, standard } from '../src/avatar-catalog.js'
test('home avatar survives backups and older wardrobes can join the show', () => {
  const a = { ...newDraft(), name: 'Star' }
  const b = { ...newDraft(), name: 'Pickle' }
  const data = { ...fresh(), avatars: [a, b], avatarDraft: b }
  const roundTrip = () => validated(JSON.parse(JSON.stringify(data)))
  assert.equal(roundTrip().homeAvatar, null)
  delete data.homeAvatar
  assert.equal(roundTrip().homeAvatar, b.name)
  data.avatarDraft = newDraft()
  assert.equal(roundTrip().homeAvatar, a.name)
  data.homeAvatar = b.name
  assert.equal(roundTrip().homeAvatar, b.name)
  data.avatars.pop()
  assert.equal(roundTrip().homeAvatar, null)
  data.homeAvatar = { name: 'Star' }
  assert.equal(roundTrip().homeAvatar, null)
})
test('laugh volume drives the mouth and shoulders unless motion is reduced', () => {
  for (const look of [null, standard(), { ...standard(), eye: 5, mouth: 5 }]) {
    const rig = hostRig(look)
    const pose = (level, quiet) => {
      const actor = rig(0.6, 'laugh', false, quiet, level)
      return [actor.getObjectByName('smile').scale.y, actor.getObjectByName('sleeve1').rotation.z]
    }
    assert.ok(pose(1, false).every((value, i) => value > pose(0, false)[i]))
    assert.deepEqual(pose(0, true), pose(1, true))
  }
})
test('all avatar styles can wave, laugh, dance and speak without losing the original look', () => {
  for (const [k, opts] of Object.entries(looks)) {
    for (const i of opts.keys()) {
      const look = Object.freeze({ ...standard(), [k]: i })
      const animate = hostRig(look)
      for (const [t, action, talk] of [
        [5, 'welcome', false],
        [0.35, 'laugh', false],
        [0.77, 'dance', true],
        [0.56, 'cheer', false],
      ]) {
        const rig = animate(t, action, talk)
        const b = new Box3().setFromObject(rig, true)
        assert.ok(b.max.y < 3.55 && b.min.y > -2.86 && b.min.x > -2.7 && b.max.x < 2.7, k + i + action)
        assert.ok(rig.getObjectByName('smile').scale.y > 0)
      }
    }
  }
})

test('every world has a distinct local WebP scenery asset', () => {
  const ids = ['factory','kindness','skills','garden','lab','paws','tree','domistika']
  const hashes = ids.map(id => {
    const image = readFileSync('public/art/world-' + id + '.webp')
    assert.equal(image.subarray(0, 4).toString(), 'RIFF')
    assert.equal(image.subarray(8, 12).toString(), 'WEBP')
    assert.ok(image.length > 10000)
    return createHash('sha256').update(image).digest('hex')
  })
  assert.equal(new Set(hashes).size, ids.length)
})
