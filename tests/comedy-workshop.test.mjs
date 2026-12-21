import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const source = file => readFileSync(file, 'utf8')
const original = source('app.js').split(/let currentMode\s*=/)[0]
const workshop = source('comedy-workshop.js')
const appData = runInNewContext(original + '\n;' + workshop +
  '\n;({ modes, writingPrompts, nextWritingPrompt, workshopModes: comedyWorkshopModes() })')

test('every joke category and Gentle Fire have three distinct writing prompts', () => {
  const { modes, writingPrompts, workshopModes, nextWritingPrompt } = appData
  const all = [...Object.keys(modes), ...Object.keys(workshopModes), 'Gentle Fire']
  assert.equal(all.length, 18)
  assert.deepEqual(Object.keys(writingPrompts).sort(), all.sort())
  for (const name of all) {
    const pool = writingPrompts[name]
    assert.equal(new Set(pool).size, 3)
    const first = nextWritingPrompt(name, '', () => 0)
    assert.equal(first, pool[0])
    assert.equal(nextWritingPrompt(name, first, () => 0), pool[1])
  }
  const combined = Object.values(writingPrompts).flat()
  assert.equal(new Set(combined).size, 54)
  assert.equal(nextWritingPrompt('', '', () => 0), combined[0])
  assert.equal(nextWritingPrompt('', combined[0], () => 0), combined[1])
  assert.equal(nextWritingPrompt('', '', () => 0.999), combined.at(-1))
})

test('three original styles provide distinct jokes without replacing existing categories', () => {
  const { modes, workshopModes } = appData
  assert.deepEqual(Object.keys(workshopModes), ['Quick Crowd Roasts', 'Deadpan Storytelling', 'Goofy Characters'])
  const combined = Object.values(workshopModes).flatMap(mode => mode.jokes)
  assert.equal(combined.length, 48)
  assert.equal(new Set(combined.map(([joke]) => joke)).size, 48)
  for (const [name, { jokes }] of Object.entries(workshopModes)) {
    assert.ok(!Object.hasOwn(modes, name))
    assert.equal(jokes.length, 16)
    assert.ok(jokes.every(([text, tag]) => text.length > 25 && tag === name))
  }
})
