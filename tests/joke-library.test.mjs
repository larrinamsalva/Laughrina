import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const library = readFileSync('joke-library.js', 'utf8')
const { jokeSearchIndices, jokeSearchEngine } = runInNewContext(library + '\n;({ jokeSearchIndices, jokeSearchEngine })')
const entries = ['Animal Chaos | Dog watches a cat | Prairie dogging!', 'Porch Talk | Thanksgiving turkey | O-Jenny!']
test('local search matches words, case, punchlines and categories', () => {
  assert.deepEqual(Array.from(jokeSearchIndices('DOG cat', entries)), [0])
  assert.deepEqual(Array.from(jokeSearchIndices('jenny turkey', entries)), [1])
  assert.deepEqual(Array.from(jokeSearchIndices('Porch Talk', entries)), [1])
  assert.deepEqual(Array.from(jokeSearchIndices('  ', entries)), [0,1])
  assert.deepEqual(Array.from(jokeSearchIndices('unicorn', entries)), [])
})
test('desktop calls Rust first, then falls back on invalid or failed IPC', async () => {
  const native = await jokeSearchEngine('cat', entries, async (command, args) => {
    assert.equal(command, 'search_jokes')
    assert.equal(args.query, 'cat')
    return [0]
  })
  assert.equal(native.engine, 'Rust search')
  assert.deepEqual(Array.from(native.indices), [0])
  for (const invoke of [undefined, async () => [999], async () => { throw Error('unavailable') }]) {
    const result = await jokeSearchEngine('turkey', entries, invoke)
    assert.equal(result.engine, 'Local search')
    assert.deepEqual(Array.from(result.indices), [1])
  }
})
test('both new jokes are in the actual compiled library source', () => {
  const data = readFileSync('app.js', 'utf8').split(/let currentMode\s*=/)[0]
  const pack = readFileSync('comedy-pack.js', 'utf8')
  const catalog = runInNewContext(data + '\n;' + pack + '\n;Object.entries(modes).flatMap(([mode,data]) => data.jokes.map(pair => [mode,...pair].join(" | ")))')
  assert.equal(jokeSearchIndices('prairie dogging', catalog).length, 1)
  assert.equal(jokeSearchIndices('o-jenny', catalog).length, 1)
})
