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

test('recording downloads each take and keeps only the newest preview without browser storage', async () => {
  const elements = new Map()
  function element() { return {children:[],value:'',textContent:'',disabled:false,
    append(...children){this.children.push(...children)},replaceChildren(){this.children=[]},
    querySelectorAll(){return []},addEventListener(){},click(){this.onclick?.()},remove(){}} }
  const $ = id => {if (!elements.has(id))elements.set(id,element());return elements.get(id)}
  let requests=0, stops=0, opens=0
  const downloads=[]
  const stream={getTracks:()=>[{stop:()=>stops++}]}
  class Recorder {
    static isTypeSupported(){return true}
    constructor(s,options){assert.equal(s,stream);this.mimeType=options.mimeType;this.state='inactive'}
    start(){this.state='recording'}
    stop(){this.state='inactive';this.ondataavailable({data:new Blob(['voice'],{type:this.mimeType})});this.onstop()}
  }
  const listeners={}
  const ctx = { $, document:{createElement:tag=>tag==='a' ? {...element(),click(){downloads.push(this.download)}} : element(),body:element()}, navigator:{mediaDevices:{getUserMedia:async opts=>{
    requests++;assert.equal(opts.audio,true);assert.equal(opts.video,false);return stream
  }}}, window:{addEventListener:(type,cb)=>listeners[type]=cb}, MediaRecorder:Recorder, Blob,
    URL:{createObjectURL:()=> 'blob:test',revokeObjectURL(){}},crypto:{randomUUID:()=> 'take-id'},
    indexedDB:{open(){opens++;throw Error('storage unavailable')}},setInterval:()=>1,clearInterval(){},setTimeout(){},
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
  assert.match($('#recordStatus').textContent,/Download requested/)
  assert.equal($('#latestRecording').children[0].children[0].textContent,'My first set')
  assert.equal($('#recordStop').disabled,true)
  $('#recordName').value='My second set'
  await $('#recordStart').onclick()
  $('#recordStop').onclick()
  assert.equal($('#latestRecording').children.length,1)
  assert.equal($('#latestRecording').children[0].children[0].textContent,'My second set')
  assert.equal(downloads.length,2)
  assert.match(downloads[0],/My first set.*\.webm$/)
  assert.match(downloads[1],/My second set.*\.webm$/)
  assert.equal(opens,1)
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
    indexedDB:{open(){throw Error('storage unavailable')}},setInterval:()=>1,clearInterval(){},setTimeout(){},notifyStudio(){},confirmAction(){} }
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
  assert.equal($('#latestRecording').children[0].children[2].tag,'video')
  assert.equal($('#latestRecording').children[0].children[3].children[0].textContent,'Download again')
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

test('auto-stop arrows set a bounded countdown and save the take without Stop', async () => {
  let clock = 1000, tick, stopped = 0
  const elements = new Map()
  const element = () => ({
    children:[], append(...items){this.children.push(...items)}, replaceChildren(){this.children=[]},
    addEventListener(){},querySelectorAll(){return []}, click(){},remove(){},value:'', textContent:'', hidden:false
  })
  const $ = selector => {
    if (!elements.has(selector)) elements.set(selector, element())
    return elements.get(selector)
  }
  class Recorder {
    static isTypeSupported(){return true}
    constructor(){this.state='inactive';this.mimeType='audio/webm'}
    start(){this.state='recording'}
    stop(){
      this.state='inactive'
      this.ondataavailable({data:new Blob(['test audio'])})
      this.onstop()
    }
  }
  const ctx = { $, document:{createElement:element,body:element()},
    navigator:{mediaDevices:{getUserMedia:async()=>({getTracks:()=>[{stop(){stopped++}}]})}},
    window:{addEventListener(){}},MediaRecorder:Recorder, Blob, crypto:{randomUUID:()=> 'timed-take'},
    URL:{createObjectURL:()=> 'blob:test',revokeObjectURL(){}},
    Date:class extends Date { static now(){return clock} },
    setInterval:callback=>(tick=callback,1),clearInterval(){},setTimeout(){},
    confirmAction(){},notifyStudio(){} }
  runInNewContext(readFileSync('practice-recorder.js','utf8'),ctx)
  assert.equal($('#recordLimitValue').textContent,'Off')
  assert.equal($('#recordLimitDown').disabled,true)
  for(let i=0;i<12;i++) $('#recordLimitUp').onclick()
  assert.equal($('#recordLimitValue').textContent,'10 min')
  assert.equal($('#recordLimitUp').disabled,true)
  for(let i=0;i<9;i++) $('#recordLimitDown').onclick()
  await $('#recordStart').onclick()
  assert.equal($('#recordRemaining').textContent,'1:00 left')
  assert.equal($('#recordLimitDown').disabled,true)
  assert.equal($('#recordLimitUp').disabled,true)
  clock+=59999;tick()
  assert.equal($('#recordRemaining').textContent,'0:01 left')
  assert.equal(stopped,0)
  clock++;tick()
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(stopped,1)
  assert.equal($('#recordRemaining').hidden,true)
  assert.equal($('#latestRecording').children[0].children[0].textContent,'Comedy take')
  assert.match($('#recordStatus').textContent,/Download requested/)
})

test('comedy club centers portrait and wide cameras in a tall stage box', () => {
  const {practiceStageCameraRect} = runInNewContext(readFileSync('practice-recorder.js','utf8')+'\n;({practiceStageCameraRect})')
  assert.equal(practiceStageCameraRect(0,0),null)
  for (const [w,h] of [[640,480],[720,1280],[1280,720],[3840,1080]]) {
    const [x,y,width,height,dx,dy,dw,dh]=practiceStageCameraRect(w,h)
    assert.ok(x>=0 && y>=0 && x+width<=w+1e-7 && y+height<=h+1e-7)
    assert.ok(Math.abs(width/height-9/16)<1e-10)
    assert.ok(Math.abs((x+width/2)-w/2)<1e-8)
    assert.ok(Math.abs((y+height/2)-h/2)<1e-8)
    assert.equal(dw/dh,9/16)
    assert.equal(dx,248) // Keep the portrait beside, not over, the mic stand.
    assert.ok(dy+dh<=540)
  }
  const html=readFileSync('studio.html','utf8')
  assert.match(html,/Camera only/)
  assert.match(html,/Comedy Club Stage/)
  assert.match(html,/id="recordStagePreview"/)
})

test('roast battle shows different halves of one camera side by side', () => {
  const {practiceStageCameraRects,drawPracticeClubScene}=runInNewContext(
    readFileSync('practice-recorder.js','utf8')+'\n;({practiceStageCameraRects,drawPracticeClubScene})')
  for (const [width,height] of [[1280,720],[640,480],[720,1280],[854,480],[853,480]]) {
    const [left,right]=practiceStageCameraRects(width,height,'roast')
    assert.ok(left[0]>=0 && left[0]+left[2]<=width/2+1e-8)
    assert.ok(right[0]>=width/2-1e-8 && right[0]+right[2]<=width+1e-8)
    assert.ok(left[4]+left[6]<right[4])
    for (const [x,y,w,h,dx,dy,dw,dh] of [left,right]) {
      assert.ok(y>=0 && y+h<=height+1e-8)
      assert.ok(Math.abs(w/h-dw/dh)<1e-8)
      assert.ok(dy+dh<494)
    }
  }
  assert.equal(practiceStageCameraRects(1280,720,'club').length,1)
  assert.equal(practiceStageCameraRects(1280,0,'roast').length,0)
  assert.match(readFileSync('studio.html','utf8'),/<option value="roast">/)
  const labels=[]
  const ctx=new Proxy({}, { get:(_,name)=> (...args)=>{
    if(name==='fillText') labels.push(args[0])
    return {addColorStop(){}}
  } })
  drawPracticeClubScene(ctx,{complete:true,naturalWidth:1280},'roast')
  assert.deepEqual(labels,['LAUGHRINA  •  ROAST BATTLE','LEFT PERFORMER','RIGHT PERFORMER','VS'])
})

test('club audience faces the stage from below the video box', () => {
  const js=readFileSync('practice-recorder.js','utf8')
  const {PRACTICE_AUDIENCE_TOP,PRACTICE_PORTRAIT,drawPracticeClubScene}=runInNewContext(
    js+'\n;({PRACTICE_AUDIENCE_TOP,PRACTICE_PORTRAIT,drawPracticeClubScene})')
  assert.ok(PRACTICE_AUDIENCE_TOP > PRACTICE_PORTRAIT.y+PRACTICE_PORTRAIT.height)
  const calls=[]
  const ctx=new Proxy({}, { get:(_,name)=> (...args)=>{
    calls.push([name,...args])
    return {addColorStop(){}}
  } })
  drawPracticeClubScene(ctx,{complete:true,naturalWidth:1280})
  const clip=calls.findIndex(([name])=>name==='clip')
  assert.ok(clip>0)
  assert.deepEqual(calls[clip-1],['rect',0,PRACTICE_AUDIENCE_TOP,960,540-PRACTICE_AUDIENCE_TOP])
  assert.ok(calls.filter(([name])=>name==='ellipse').length>12)
  assert.ok(calls.findIndex(([name])=>name==='drawImage')<clip)
})

test('realistic clubhouse artwork is bundled locally with a drawn fallback', () => {
  const html = readFileSync('studio.html','utf8')
  const js = readFileSync('practice-recorder.js','utf8')
  assert.match(html,/src="\.\/art\/laughrina-open-mic-club\.webp"/)
  assert.match(js,/if \(!image\?\.complete \|\| !image\.naturalWidth\) drawPracticeClub\(ctx\)/)
  const bytes=readFileSync('public/art/laughrina-open-mic-club.webp')
  assert.equal(bytes.toString('ascii',0,4),'RIFF')
  assert.equal(bytes.toString('ascii',8,12),'WEBP')
})

test('social MP4 is a new copy with a clear filename and a local export button', () => {
  const {socialRecordingFilename} = runInNewContext(
    readFileSync('practice-recorder.js','utf8')+'\n;({socialRecordingFilename})')
  const record={name:'Comedy Act',created:0,kind:'video',blob:{type:'video/webm'}}
  assert.match(socialRecordingFilename(record),/Comedy Act.*-share\.mp4$/)
  assert.equal(record.blob.type,'video/webm')
  assert.match(readFileSync('studio.html','utf8'),/Download MP4 for sharing/)
  assert.match(readFileSync('practice-recorder.js','utf8'),/import\('\.\/social-video\.js'\)/)
  assert.match(readFileSync('src/social-video.js','utf8'),/codec:'avc'/)
  assert.match(readFileSync('src/social-video.js','utf8'),/codec:'aac'/)
})

test('compact volume buttons adjust the intended volume and clamp at the limits', () => {
  const {bindPracticeVolume} = runInNewContext(readFileSync('practice-recorder.js','utf8')+'\n;({bindPracticeVolume})')
  const input={value:'100'},output={},up={},down={}
  const heard=[]
  bindPracticeVolume({input,output,up,down,max:100,apply:v=>heard.push(v)})
  assert.equal(up.disabled,true)
  down.onclick()
  assert.equal(output.textContent,'90%')
  for(let i=0;i<10;i++) down.onclick()
  assert.equal(down.disabled,true)
  assert.equal(heard.at(-1),0)
  bindPracticeVolume({input,output,up,down,max:150,apply:v=>heard.push(v)})
  for(let i=0;i<20;i++) up.onclick()
  assert.equal(output.textContent,'150%')
  assert.equal(heard.at(-1),1.5)
  bindPracticeVolume({input,output,up,down,max:150,apply:v=>heard.push(v),enabled:false})
  assert.equal(output.textContent,'System')
  assert.equal(down.disabled,true)
  assert.equal(up.disabled,true)
})

test('record from a running webcam without asking Windows to reopen its camera', async () => {
  const elements=new Map(), handlers={}, requests=[]
  const node=()=>({value:'',children:[],append(...items){this.children.push(...items)},replaceChildren(){this.children=[]},
    querySelectorAll(){return []},addEventListener(){},play(){return Promise.resolve()}})
  const $=id=>{if(!elements.has(id))elements.set(id,node());return elements.get(id)}
  const doc={hidden:false,createElement:node,body:node(),addEventListener:(e,cb)=>handlers[e]=cb}
  const video={kind:'video',readyState:'live',stopped:0,stop(){this.stopped++;this.readyState='ended'}}
  const mic={kind:'audio',readyState:'live',stopped:0,stop(){this.stopped++;this.readyState='ended'}}
  class Stream {
    constructor(tracks){this.tracks=tracks}
    getTracks(){return this.tracks}
    getVideoTracks(){return this.tracks.filter(t=>t.kind==='video')}
    getAudioTracks(){return this.tracks.filter(t=>t.kind==='audio')}
  }
  let permit, denyMic=true
  class Recorder {
    static isTypeSupported(){return true}
    constructor(input){assert.equal(input.getVideoTracks()[0],video);this.state='inactive'}
    start(){this.state='recording'}
    stop(){this.state='inactive';this.ondataavailable({data:new Blob(['test'])});this.onstop()}
  }
  const ctx={ $,document:doc,navigator:{mediaDevices:{getUserMedia:async opts=>{
    requests.push(opts)
    if (opts.video) {
      assert.equal(requests.length,1,'camera may only be opened once')
      return new Stream([video])
    }
    if (denyMic) throw Object.assign(new Error(),{name:'NotAllowedError'})
    return new Promise(resolve=>{permit=()=>resolve(new Stream([mic]))})
  }}},window:{addEventListener(){}},MediaStream:Stream,MediaRecorder:Recorder,Blob,
    URL:{createObjectURL:()=> 'blob:test',revokeObjectURL(){}},crypto:{randomUUID:()=> 'test-reused-camera'},
    indexedDB:{open(){throw Error('storage unavailable')}},setInterval:()=>1,clearInterval(){},setTimeout:()=>1,clearTimeout,
    notifyStudio(){},confirmAction(){}}
  runInNewContext(readFileSync('practice-recorder.js','utf8'),ctx)
  $('#recordMode').value='audio'
  await $('#cameraStart').onclick()
  assert.equal($('#recordMode').value,'video')
  await $('#recordStart').onclick()
  assert.match($('#recordStatus').textContent,/Microphone access is blocked/)
  assert.equal(video.stopped,0)
  assert.equal($('#recordPreview').hidden,false)
  denyMic=false
  const pending=$('#recordStart').onclick()
  doc.hidden=true;handlers.visibilitychange()
  assert.equal(video.stopped,0)
  assert.equal(requests[2].audio,true)
  assert.equal(requests[2].video,false)
  doc.hidden=false;handlers.visibilitychange()
  permit()
  await pending
  assert.match($('#recordStatus').textContent,/Recording/)
  $('#recordStop').onclick()
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(video.stopped,1)
  assert.equal(mic.stopped,1)
  assert.equal($('#latestRecording').children[0].children[2].controls,true)
})
