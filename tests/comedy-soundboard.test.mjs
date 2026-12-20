import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const {synthComedyEffect,comedyEffectSamples}=runInNewContext(readFileSync('comedy-soundboard.js','utf8')+'\n;({synthComedyEffect,comedyEffectSamples})')
test('procedural sounds are bounded, distinct, deterministic and non-silent',()=>{
  const signatures=new Set()
  for(const [name,duration] of Object.entries({applause:2.1,crickets:2.4,boo:1.6,drum:1.6,fart:.85,wah:1.65,rimshot:.55})){
    const pcm=synthComedyEffect(name)
    assert.equal(pcm.length,Math.round(22050*duration))
    assert.ok(pcm.some(x=>Math.abs(x)>.03))
    assert.ok(pcm.every(x=>Number.isFinite(x)&&Math.abs(x)<=.851))
    const signature=Array.from(pcm.slice(0,500)).join(',')
    assert.equal(signatures.has(signature),false)
    signatures.add(signature)
    assert.deepEqual(pcm,synthComedyEffect(name))
  }
  assert.equal(synthComedyEffect('unknown'),null)
})
test('Rust results are used only when valid; otherwise generate locally',async()=>{
  const n=Math.round(22050*.85)
  const r=await comedyEffectSamples('fart',async(command,args)=>{assert.equal(command,'render_comedy_fx');assert.equal(args.effect,'fart');return Array(n).fill(100)})
  assert.equal(r.engine,'Rust audio');assert.equal(r.data.length,n)
  const fallback=await comedyEffectSamples('fart',async()=>[0])
  assert.equal(fallback.engine,'Local audio');assert.equal(fallback.data.length,n)
})
