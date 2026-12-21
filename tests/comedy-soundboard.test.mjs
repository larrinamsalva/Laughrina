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
const {customFxName,customFxFileError,customFxDurationError}=runInNewContext(readFileSync('comedy-soundboard.js','utf8')+'\n;({customFxName,customFxFileError,customFxDurationError})')
test('custom sound limits accept local audio and reject empty, oversized and unsupported files',()=>{
  assert.equal(customFxFileError({name:'laugh.mp3',type:'audio/mpeg',size:32}),'')
  assert.equal(customFxFileError({name:'fun.wav',type:'',size:32}),'')
  assert.ok(customFxFileError({name:'not-a-sound.html',type:'text/html',size:32}))
  assert.ok(customFxFileError({name:'empty.wav',size:0}))
  assert.ok(customFxFileError({name:'large.wav',size:15*1024*1024+1}))
  assert.equal(customFxDurationError(60),'')
  for(const duration of [0,61,Infinity,NaN])assert.ok(customFxDurationError(duration))
  assert.equal(customFxName('  My laugh  '),'My laugh')
  assert.equal(customFxName('x'.repeat(100)).length,80)
})
test('custom sound storage waits for a successful IndexedDB transaction',async()=>{
  let fail=false
  const store = {put:value=>({result:value.id}),getAll:()=>({result:[{id:'clip'}]})}
  const db={transaction:()=>{const tx={objectStore:()=>store};queueMicrotask(()=>fail?tx.onabort():tx.oncomplete());return tx}}
  const indexedDB={open:()=>{const request={result:db};queueMicrotask(()=>request.onsuccess());return request}}
  const {customFxTransaction}=runInNewContext(readFileSync('comedy-soundboard.js','utf8')+'\n;({customFxTransaction})',{indexedDB})
  assert.equal(await customFxTransaction('readwrite',s=>s.put({id:'clip'})),'clip')
  assert.equal((await customFxTransaction('readonly',s=>s.getAll()))[0].id,'clip')
  fail=true
  await assert.rejects(customFxTransaction('readwrite',s=>s.put({id:'new'})),/storage failed/)
})
test('custom sound controls and shared stop are present in the Studio',()=>{
  const html=readFileSync('studio.html','utf8')
  for(const id of ['customFxFiles','customFxAdd','customFxStatus','customFxList','fxStop','fxVolume'])assert.ok(html.includes('id="'+id+'"'))
  assert.match(html,/id="customFxFiles"[^>]+multiple/)
  assert.match(html,/Saved on this device only/)
})

test('Comedy Sound Effects starts folded, preserves its controls, and stops hidden playback',()=>{
  const html=readFileSync('studio.html','utf8')
  const js=readFileSync('comedy-soundboard.js','utf8')
  const css=readFileSync('public/original.css','utf8')
  const start=html.match(/<details[^>]*id="fxPanel"[^>]*>/)?.[0]
  assert.ok(start)
  assert.doesNotMatch(start,/\sopen(?:\s|=|>)/)
  const panel=html.slice(html.indexOf(start),html.indexOf('id="ratingOptions"'))
  for(const id of ['fxStop','fxVolume','fxPads','customFxPanel'])assert.match(panel,new RegExp('id="'+id+'"'))
  assert.match(panel,/<summary[^>]*>.*Comedy Sound Effects/)
  assert.match(js,/panel\?\.addEventListener\('toggle',\(\)=>\{if\(!panel.open\)stop\(\)\}\)/)
  assert.match(css,/\.practice-options\[open\] > summary::after/)
})
