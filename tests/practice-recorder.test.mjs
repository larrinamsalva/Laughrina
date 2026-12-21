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

test('webcam preview, camera plus mic, silent video and cancellation release their streams', async () => {
  const elements = new Map()
  function element(tag = '') { return {tag,children:[],value:'',textContent:'',disabled:false,hidden:false,srcObject:null,
    append(...children){this.children.push(...children)},replaceChildren(){this.children=[]},
    querySelectorAll(){return []},addEventListener(){},play(){return Promise.resolve()},click(){this.onclick?.()},remove(){}} }
  const $ = id => {if (!elements.has(id))elements.set(id,element());return elements.get(id)}
  const requests=[], streams=[], listeners={}
  let pending
  function streamFor(opts) {
    const tracks = [opts.audio,opts.video].filter(Boolean).map(()=>({stopped:0,stop(){this.stopped++},addEventListener(){}}))
    const stream={getTracks:()=>tracks}
    streams.push(tracks)
    return stream
  }
  class Recorder {
    static isTypeSupported(){return true}
    constructor(s,options){this.stream=s;this.mimeType=options.mimeType;this.state='inactive'}
    start(){this.state='recording'}
    stop(){this.state='inactive';this.ondataavailable({data:new Blob(['video'],{type:this.mimeType})});this.onstop()}
  }
  const ctx = { $,document:{createElement:element,body:element()}, navigator:{mediaDevices:{getUserMedia:opts=>{
    requests.push(opts)
    if(pending) return new Promise(resolve=>{pending.resolve=()=>resolve(streamFor(opts))})
    return Promise.resolve(streamFor(opts))
  }}}, window:{addEventListener:(type,cb)=>listeners[type]=cb}, MediaRecorder:Recorder,Blob,
    URL:{createObjectURL:()=> 'blob:test',revokeObjectURL(){}},crypto:{randomUUID:()=> 'take-'+requests.length},
    indexedDB:{open(){throw Error('storage unavailable')}},setInterval:()=>1,clearInterval(){},notifyStudio(){},confirmAction(){} }
  runInNewContext(readFileSync('practice-recorder.js','utf8'),ctx)
  assert.equal(requests.length,0)
  await $('#cameraStart').onclick()
  assert.equal(requests[0].audio,false); assert.ok(requests[0].video)
  assert.equal($('#recordPreview').hidden,false)
  assert.match($('#cameraStatus').textContent,/microphone off.*not recording/)
  $('#cameraStop').onclick()
  assert.equal(streams[0][0].stopped,1)
  assert.equal($('#recordPreview').hidden,true)
  $('#recordMode').value='video'
  await $('#recordStart').onclick()
  assert.equal(requests[1].audio,true);assert.ok(requests[1].video)
  assert.equal($('#cameraStart').disabled,true)
  assert.equal($('#recordMode').disabled,true)
  $('#recordStop').onclick()
  await new Promise(resolve=>setImmediate(resolve))
  assert.ok(streams[1].every(track=>track.stopped===1))
  assert.equal($('#recordingsList').children[0].children[2].tag,'video')
  assert.equal($('#recordingsList').children[0].children[3].children[0].textContent,'Download video')
  $('#recordMode').value='silent'
  await $('#recordStart').onclick()
  assert.equal(requests[2].audio,false);assert.ok(requests[2].video)
  listeners['practice-away']()
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(streams[2][0].stopped,1)
  assert.equal($('#recordPreview').hidden,true)
  pending={}
  const request=$('#cameraStart').onclick()
  listeners['practice-away']()
  pending.resolve()
  await request
  assert.equal(streams[3][0].stopped,1)
  assert.equal($('#recordPreview').hidden,true)
  assert.equal($('#cameraStart').disabled,false)
  const file=recordingFilename({name:'Video',created:0,kind:'video',blob:{type:'video/mp4'}})
  assert.ok(file.endsWith('.mp4'))
  assert.equal(recordingMime({isTypeSupported:t=>t==='video/mp4'},true),'video/mp4')
})

test('practice permission messages distinguish blocked, missing and busy hardware', () => {
  const {practiceMediaFailure,practiceVolume} = runInNewContext(
    readFileSync('practice-recorder.js','utf8') + '\n;({practiceMediaFailure,practiceVolume})')
  assert.match(practiceMediaFailure({name:'NotAllowedError'}, 'Camera'), /access is blocked/)
  assert.match(practiceMediaFailure({name:'NotFoundError'}, 'Microphone'), /not found/)
  assert.match(practiceMediaFailure({name:'NotReadableError'}, 'Camera'), /Close other apps/)
  assert.equal(practiceVolume('150', 150), 1.5)
  assert.equal(practiceVolume('150', 100), 1)
  assert.equal(practiceVolume('-10', 150), 0)
  assert.equal(practiceVolume('bad', 150), 1)
  const html = readFileSync('studio.html','utf8')
  for (const id of ['recordMic','recordGain','recordPlayback','cameraStandaloneLink']) assert.ok(html.includes('id="' + id + '"'))
})
