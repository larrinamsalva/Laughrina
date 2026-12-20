import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, validated, worlds, mascots, names } from '../src/data.js'
test('world counts and game inventory', () => {
  assert.equal(worlds.length, 8)
  assert.equal(worlds.flatMap((w) => w.parts).length, 37)
  assert.equal(names.length, 15)
  assert.equal(mascots.length, 8)
})
test('DJ name and latest game result are optional, separate and limited to 70 characters', () => {
  const old = fresh()
  delete old.djName
  delete old.lastDJ
  assert.deepEqual(validated(old), fresh())
  const data = { ...old, djName: 'DJ Waffle', lastDJ: 'DJ Disco Pickle' }
  assert.deepEqual(validated(JSON.parse(JSON.stringify(data))), data)
  for (const key of ['djName', 'lastDJ']) {
    assert.throws(() => validated({ ...data, [key]: 'z'.repeat(71) }))
    assert.throws(() => validated({ ...data, [key]: [] }))
  }
})
test('round-trip local save', () => {
  const data = fresh()
  data.stars.push('1-kind0')
  data.coins = 2
  data.journal.push('I like the sea')
  data.tree.push({ type: 4, note: 'For a friend' })
  data.inventions.push({ name: 'Jet', kind: 4, blocks: [{ kind: 2, x: 2, y: 1, color: 0 }] })
  data.quiz.skill0 = { at: 4, order: [1, 0, 2], done: false, tried: [0], correct: [4] }
  data.posters.push(data.actor)
  assert.deepEqual(validated(JSON.parse(JSON.stringify(data))), data)
})
for (const [msg, path, value] of [
  ['old format', 'version', 0],
  ['overflow', 'coins', Infinity],
  ['invalid photo', 'drawings', ['javascript:evil', null]],
  ['bogus size', 'garden', Array(101).fill(0)],
  ['bad world', 'bookmarks', [99, 0, 0, 0, 0, 0, 0]],
  ['wrong settings', 'settings', {}],
  ['bad inventory', 'characters', [{ name: 'Hi' }]],
  ['bad message', 'tree', [{ type: 1, note: 22 }]],
  ['invalid model', 'inventions', [{ name: 'Jet', kind: 4, blocks: [{ kind: 9, x: 22, y: 1, color: 0 }] }]],
  ['quiz injection', 'quiz', { game: { tried: [0] } }],
])
  test('rejects ' + msg, () => assert.throws(() => validated({ ...fresh(), [path]: value })))

import { looks, colors, palettes, newDraft, randomLook, validLook, standard } from '../src/avatar-catalog.js'
import { makeAvatar } from '../src/avatar-model.js'
import { existsSync } from 'node:fs'
import { Box3 } from 'three'
test('pre-avatar saves keep all original data and receive an empty wardrobe', () => {
  const data = fresh()
  data.stars.push('0-story')
  data.characters.push(data.actor)
  delete data.avatars
  delete data.avatarDraft
  assert.deepEqual(validated(data), { ...data, avatarDraft: newDraft(), avatars: [] })
})
test('custom avatar draft, saved looks, characters and poster poses survive a backup', () => {
  const d = fresh()
  d.avatarDraft = { name: 'Starlight', bg: 3, pose: 1, look: randomLook() }
  d.avatars = [d.avatarDraft]
  d.actor.avatar = d.avatarDraft.look
  d.posters = [{ ...d.actor, snapshot: [0.51, 0.79, false] }]
  d.characters = [d.actor]
  assert.deepEqual(validated(JSON.parse(JSON.stringify(d))), d)
})
test('legacy wardrobe is upgraded without changing previous choices', () => {
  const d = fresh()
  const original = { ...standard(), outfit: 2, shoe: 5, hat: 8, glasses: 4 }
  const old = { ...original }
  for (const k of ['earring', 'bow', 'earringColor', 'bowColor']) delete old[k]
  d.avatarDraft = { ...newDraft(), look: old, name: 'Old favorite' }
  d.avatars = [d.avatarDraft]
  d.homeAvatar = d.avatarDraft.name
  d.actor.avatar = old
  d.characters = [d.actor]
  d.posters = [{ ...d.actor, snapshot: [0.51, 0.79, false] }]
  const upgraded = validated(JSON.parse(JSON.stringify(d)))
  const expected = { ...original, earring: 1 }
  for (const look of [upgraded.avatarDraft.look, upgraded.avatars[0].look,
    upgraded.actor.avatar, upgraded.characters[0].avatar, upgraded.posters[0].avatar]) {
    assert.deepEqual(look, expected)
  }
  assert.equal(upgraded.homeAvatar, 'Old favorite')
  assert.equal(Object.hasOwn(old, 'earring'), false)
})
test('expanded wardrobe accessories can be combined and saved independently', () => {
  const d = fresh()
  const look = { ...standard(), outfit: 17, shoe: 10, hat: 12, glasses: 7,
    earring: 5, bow: 3, earringColor: 6, bowColor: 4 }
  d.avatarDraft = { ...newDraft(), look }
  d.avatars = [{ ...d.avatarDraft, name: 'Sparkle' }]
  assert.deepEqual(validated(JSON.parse(JSON.stringify(d))), d)
  const bounds = new Box3().setFromObject(makeAvatar(look, 2, true)(0.35, 0, false), true)
  assert.ok(bounds.max.y < 3.1 && bounds.min.y > -2.7)
})
test('all avatar choices have a local selection picture, valid IDs and finite 3D bounds', () => {
  for (const [k, v] of Object.entries(looks))
    for (const i of v.keys()) {
      assert.ok(existsSync('public/looks/' + k + i + '.webp'))
      const look = { ...standard(), [k]: i }
      assert.ok(validLook(look))
      const root = makeAvatar(look, i % 4, true)(0.35, i * 0.69, false)
      const b = new Box3().setFromObject(root, true)
      assert.ok(b.min.y >= -2.61 && b.max.y <= 3.02 && b.min.x >= -2.52 && b.max.x <= 2.52, k + i)
    }
})
test('all avatar fields reject missing, negative, fractional and out-of-range values', () => {
  const d = fresh()
  for (const k of Object.keys(standard())) {
    const v = looks[k] || palettes[colors[k]]
    for (const n of [undefined, -1, 0.5, v.length, '1']) {
      const bad = { ...standard(), [k]: n }
      assert.throws(() => validated({ ...d, avatars: [{ ...newDraft(), look: bad }] }))
      assert.throws(() => validated({ ...d, actor: { ...d.actor, avatar: bad } }))
      assert.throws(() => validated({ ...d, avatarDraft: { ...newDraft(), look: bad } }))
    }
  }
  assert.throws(() => validated({ ...d, avatars: Array(101).fill(newDraft()) }))
  assert.throws(() => validated({ ...d, avatarDraft: { ...newDraft(), name: 'a'.repeat(31) } }))
})

test('older seven-world backups preserve bookmarks and gain the Domistika destination', () => {
  const old = fresh()
  old.bookmarks = [3, 1, 2, 6, 7, 2, 2]
  assert.deepEqual(validated(old).bookmarks, [3, 1, 2, 6, 7, 2, 2, 0])
  assert.equal(worlds[7].id, 'domistika')
  assert.equal(worlds[7].parts.length, 1)
  assert.throws(() => validated({...fresh(), bookmarks: [0,0,0,0,0,0,0,1]}))
})
