import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
const source = readFileSync('joke-vault.js', 'utf8')
const get = runInNewContext(source + '\n;({vaultIdeaIndices, ideaFromLibrary, libraryAlreadySaved})')
const a = {text:'Dog watches a cat',tag:'Prairie dogging!',mode:'Animal Chaos'}
const b = {text:'Thanksgiving turkey',tag:'O-Jenny!',mode:'Porch Talk'}
const items = [get.ideaFromLibrary(b),get.ideaFromLibrary(a),{title:'Alpha',stage:'🌱 Seed',observation:'An odd day',setup:'',punchline:'',tags:'RV',seconds:30}]
test('vault filters and sorting preserve original notebook indices', () => {
  assert.deepEqual(Array.from(get.vaultIdeaIndices(items,'prairie cat')), [1])
  assert.deepEqual(Array.from(get.vaultIdeaIndices(items,'animal chaos')), [1])
  assert.deepEqual(Array.from(get.vaultIdeaIndices(items,'','🌱 Seed')), [2])
  assert.deepEqual(Array.from(get.vaultIdeaIndices(items,'','','oldest')), [2,1,0])
  assert.deepEqual(Array.from(get.vaultIdeaIndices(items,'','','title')), [2,1,0])
  assert.deepEqual(Array.from(get.vaultIdeaIndices(items,'no match')), [])
  assert.equal(items[0].title,'Thanksgiving turkey')
})
test('one-click library imports remain valid in existing backup format and block duplicates', () => {
  const idea = get.ideaFromLibrary(a)
  assert.equal(idea.punchline,'Prairie dogging!')
  assert.equal(idea.setup,'Dog watches a cat')
  assert.equal(idea.seconds,15)
  assert.equal(get.libraryAlreadySaved([idea], a),true)
  assert.equal(get.libraryAlreadySaved([idea], b),false)
  const storage = readFileSync('studio-storage.js','utf8')
  const validator = storage.slice(storage.indexOf('function validateStudio('),storage.indexOf('function restoreStudio('))
  const backup = {type:'Laughrina Studio',version:1,ideas:[idea],favorites:[],sets:[],theme:'dark',rating:'',heat:1}
  const valid = runInNewContext(validator+'\n;validateStudio',{})
  assert.equal(valid(backup).ideas[0].punchline,'Prairie dogging!')
})

test('saving a joke writes existing notebook only once and leaves it intact on storage failure', () => {
  const existing = get.ideaFromLibrary(b)
  let writes = 0
  let fail = false
  const ctx = { ideas:[existing], store:(key, value) => { assert.equal(key,'laughrina-ideas'); writes++; return !fail },
    notifyStudio:()=>{}, renderIdeas:()=>{}, refreshDashboard:()=>{} }
  const api = runInNewContext(source+'\n;({addLibraryJokeToVault})',ctx)
  assert.equal(api.addLibraryJokeToVault(a),true)
  assert.equal(ctx.ideas.length,2)
  assert.equal(ctx.ideas[1],existing)
  assert.equal(api.addLibraryJokeToVault(a),false)
  assert.equal(writes,1)
  fail = true
  assert.equal(api.addLibraryJokeToVault({text:'New joke',tag:'new punchline',mode:'Porch Talk'}),false)
  assert.equal(ctx.ideas.length,2)
})
