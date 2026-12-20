import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
const {recordingMime,recordingName,recordingFilename,recordingTime} = runInNewContext(
  readFileSync('practice-recorder.js','utf8') + '\n;({recordingMime,recordingName,recordingFilename,recordingTime})')
test('recording names, time labels and supported format selection', () => {
  assert.equal(recordingName('   '),'Comedy take')
  assert.equal(recordingName('a'.repeat(100)).length,80)
  assert.equal(recordingTime(124000),'2:04')
  assert.equal(recordingMime({isTypeSupported: t => t === 'audio/mp4'}),'audio/mp4')
  assert.equal(recordingMime({isTypeSupported: () => false}), '')
  const file = recordingFilename({name:'../My take: funny!',created:0,blob:{type:'audio/webm;codecs=opus'}})
  assert.ok(file.startsWith('Laughrina-My take'))
  assert.ok(file.endsWith('.webm'))
  assert.ok(!/[\\/:*?"<>|]/.test(file))
})
test('recording UI remains explicit and private', () => {
  const html = readFileSync('studio.html','utf8')
  assert.ok(html.includes("media-src 'self' blob:"))
  assert.ok(html.includes('id="recordStart"'))
  assert.ok(html.includes('id="recordStop" class="secondary-button" disabled'))
  assert.ok(readFileSync('build.mjs','utf8').includes("'practice-recorder.js'"))
})

test('recording starts only after a click, stops tracks and retains a take when storage fails', async () => {
  const elements = new Map()
  function element() { return {children:[],value:'',textContent:'',disabled:false,
    append(...children){this.children.push(...children)},replaceChildren(){this.children=[]},
    querySelectorAll(){return []},addEventListener(){},click(){this.onclick?.()},remove(){}} }
  const $ = id => {if (!elements.has(id))elements.set(id,element());return elements.get(id)}
  let requests=0, stops=0
  const stream={getTracks:()=>[{stop:()=>stops++}]}
  class Recorder {
    static isTypeSupported(){return true}
    constructor(s,options){assert.equal(s,stream);this.mimeType=options.mimeType;this.state='inactive'}
    start(){this.state='recording'}
    stop(){this.state='inactive';this.ondataavailable({data:new Blob(['voice'],{type:this.mimeType})});this.onstop()}
  }
  const listeners={}
  const ctx = { $, document:{createElement:element,body:element()}, navigator:{mediaDevices:{getUserMedia:async opts=>{
    requests++;assert.equal(opts.audio,true);assert.equal(opts.video,false);return stream
  }}}, window:{addEventListener:(type,cb)=>listeners[type]=cb}, MediaRecorder:Recorder, Blob,
    URL:{createObjectURL:()=> 'blob:test',revokeObjectURL(){}},crypto:{randomUUID:()=> 'take-id'},
    indexedDB:{open(){throw Error('storage unavailable')}},setInterval:()=>1,clearInterval(){},
    notifyStudio(){},confirmAction(){} }
  runInNewContext(readFileSync('practice-recorder.js','utf8'),ctx)
  assert.equal(requests,0)
  $('#recordName').value='My first set'
  await $('#recordStart').onclick()
  assert.equal(requests,1)
  assert.match($('#recordStatus').textContent,/Recording/)
  $('#recordStop').onclick()
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(stops,1)
  assert.match($('#recordStatus').textContent,/Download this take/)
  assert.equal($('#recordingsList').children[0].children[0].textContent,'My first set')
  assert.equal($('#recordStop').disabled,true)
})
