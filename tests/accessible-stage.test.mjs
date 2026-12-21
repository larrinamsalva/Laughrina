import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const src=readFileSync('accessible-stage.js','utf8')
const {captionLines,nextCaptionIndex,localCaptionVoices,captionFromJoke,captionFromSet,captionSpeechChunks,validCaptionRoutines}=runInNewContext(src+'\n;({captionLines,nextCaptionIndex,localCaptionVoices,captionFromJoke,captionFromSet,captionSpeechChunks,validCaptionRoutines})')
test('caption cues preserve setup and punchline and have bounded navigation',()=>{
  assert.deepEqual(Array.from(captionLines(' Setup \r\n\n Punchline ')),['Setup','Punchline'])
  assert.equal(nextCaptionIndex(0,-1,2),0)
  assert.equal(nextCaptionIndex(1,1,2),1)
  assert.equal(nextCaptionIndex(0,1,2),1)
  assert.equal(nextCaptionIndex(0,1,0),0)
  assert.equal(captionFromJoke({text:'Turkey?',tag:'O-Jenny!'}),'Turkey?\nO-Jenny!')
  assert.equal(captionFromSet([{observation:'',setup:'Dog?',punchline:'Prairie dogging!'}]),'Dog?\nPrairie dogging!')
})
test('only explicit local voices are offered',()=>{
  const local={name:'On device',localService:true},remote={name:'Cloud',localService:false},unknown={name:'Unknown'}
  assert.deepEqual(Array.from(localCaptionVoices([remote,local,unknown])),[local])
  assert.deepEqual(Array.from(localCaptionVoices()),[])
})
test('captioning, voice and reactions have independent labeled controls',()=>{
  const html=readFileSync('studio.html','utf8')
  assert.ok(html.includes('aria-live="polite" aria-atomic="true" tabindex="0"'))
  assert.ok(html.includes('id="captionSpeak" class="secondary-button" disabled'))
  assert.ok(html.includes('id="captionContrast" type="checkbox"'))
  assert.ok(html.includes('Visual reactions (silent)'))
  assert.ok(readFileSync('build.mjs','utf8').includes("'accessible-stage.js'"))
})

function harness(initial=[],available=true){
  const elements=new Map()
  function element(){return {value:'',disabled:false,textContent:'',children:[],dataset:{},classList:{toggle(){}},
    append(child){this.children.push(child);if(this.children.length===1)this.value=child.value},
    replaceChildren(){this.children=[];this.value=''},addEventListener(name,handler){this[name]=handler},focus(){}}}
  const $=id=>{if(!elements.has(id))elements.set(id,element());return elements.get(id)}
  let spoken=[],canceled=0
  const voice={name:'Local',lang:'en-US',localService:true}
  const synthesis={getVoices:()=>[...(available?[voice]:[]),{name:'Remote',localService:false}],addEventListener(){},
    speak(utterance){spoken.push(utterance);utterance.onstart?.()},cancel(){canceled++}}
  const reactions=[{dataset:{reaction:'👏 Applause'}}]
  const events={}
  const timers=new Map(),storage=new Map([['laughrina-caption-routines',initial]])
  let sequence=0,canSave=true
  $('#captionMode').value='spoken'
  $('#captionSize').value='normal'
  const ctx={$,load:(k,d)=>storage.get(k)??d,store:(k,v)=>{if(!canSave)return false;storage.set(k,v);return true},
    setTimeout:(fn)=>{const id=++sequence;timers.set(id,fn);return id},clearTimeout:id=>timers.delete(id),
    confirmAction:(title,detail,action)=>action(),
    window:{speechSynthesis:synthesis,addEventListener:(name,fn)=>events[name]=fn,dispatchEvent(){}},
    document:{createElement:element,querySelectorAll:()=>reactions},
    SpeechSynthesisUtterance:class{constructor(text){this.text=text}},CustomEvent:class{},
    Event:class{},currentJoke:{text:'Turkey?',tag:'O-Jenny!'},workingSet:[],notifyStudio(){}}
  runInNewContext(src,ctx)
  return {$,spoken,voice,events,reactions,storage,timers,canceled:()=>canceled,
    refuseSave:()=>{canSave=false},tick:()=>{const entry=timers.entries().next().value;if(entry){timers.delete(entry[0]);entry[1]()}}}
}
test('caption stage stays silent until asked, switches to the next line and stops local speech',()=>{
  const {$,spoken,canceled,voice,reactions,events}=harness()
  $('#captionUseJoke').onclick()
  $('#captionPresent').onclick()
  assert.equal($('#captionLine').textContent,'Turkey?')
  assert.equal(spoken.length,0)
  $('#captionNext').onclick()
  assert.equal($('#captionLine').textContent,'O-Jenny!')
  reactions[0].onclick()
  assert.equal($('#captionReaction').textContent,'👏 Applause')
  assert.equal(spoken.length,0)
  $('#captionSpeak').onclick()
  assert.equal(spoken[0].voice,voice)
  assert.equal(spoken[0].text,'O-Jenny!')
  events['practice-away']()
  assert.equal(canceled(),1)
  assert.equal($('#captionStopVoice').disabled,true)
})

test('routine playback applies independent voice controls, advances after the pause, and stops at the end',()=>{
  const {$,spoken,tick,timers}=harness()
  $('#captionScript').value='Why the dog?\nPrairie dogging!'
  $('#captionRate').value='1.2';$('#captionPitch').value='.8';$('#captionVolume').value='45'
  $('#captionPlayRoutine').onclick()
  assert.equal(spoken[0].text,'Why the dog?')
  assert.equal(spoken[0].rate,1.2);assert.equal(spoken[0].pitch,.8);assert.equal(spoken[0].volume,.45)
  spoken[0].onend()
  assert.equal(timers.size,1)
  tick()
  assert.equal($('#captionLine').textContent,'Prairie dogging!')
  assert.equal(spoken[1].text,'Prairie dogging!')
  spoken[1].onend()
  assert.equal($('#captionStopVoice').disabled,true)
  assert.equal(timers.size,0)
})
test('pausing restarts only the current line and stale speech callbacks cannot advance',()=>{
  const {$,spoken,events,timers,tick}=harness()
  $('#captionScript').value='Setup\nPunchline'
  $('#captionPlayRoutine').onclick()
  $('#captionPauseRoutine').onclick()
  assert.equal($('#captionPauseRoutine').textContent,'Resume')
  spoken[0].onend()
  assert.equal(timers.size,0)
  $('#captionPauseRoutine').onclick()
  assert.equal(spoken[1].text,'Setup')
  spoken[1].onend()
  events['practice-away']()
  tick()
  assert.equal(spoken.length,2)
  assert.equal($('#captionStopVoice').disabled,true)
  $('#captionReplayRoutine').onclick()
  assert.equal(spoken[2].text,'Setup')
})
test('silent routine playback works without local speech voices and cancels pending cues',()=>{
  const {$,spoken,tick,timers}=harness([],false)
  $('#captionScript').value='One\nTwo'
  $('#captionPlayRoutine').onclick()
  assert.match($('#captionVoiceStatus').textContent,/No selected on-device voice/)
  $('#captionMode').value='silent'
  $('#captionPlayRoutine').onclick()
  assert.equal(spoken.length,0);assert.equal($('#captionLine').textContent,'One')
  tick();tick()
  assert.equal($('#captionLine').textContent,'Two')
  $('#captionStopVoice').onclick()
  assert.equal(timers.size,0)
  assert.equal(spoken.length,0)
})
test('routine save, reopen, validation, explicit update and storage failure preserve previous work',()=>{
  const {$,storage,refuseSave,spoken}=harness()
  $('#captionRoutineName').value='Test set';$('#captionScript').value='Setup\nPunchline'
  $('#captionRate').value='1.2';$('#captionContrast').checked=true
  $('#captionSaveRoutine').onclick()
  const list=storage.get('laughrina-caption-routines')
  assert.ok(validCaptionRoutines(list));assert.equal(list[0].settings.rate,1.2)
  assert.equal(validCaptionRoutines([{...list[0],settings:{...list[0].settings,rate:5}}]),false)
  assert.equal(validCaptionRoutines([list[0],list[0]]),false)
  $('#captionScript').value='Changed';$('#captionRate').value='.5'
  $('#captionOpenRoutine').onclick()
  assert.equal($('#captionScript').value,'Setup\nPunchline');assert.equal($('#captionRate').value,'1.2')
  assert.equal($('#captionContrast').checked,true);assert.equal(spoken.length,0)
  refuseSave();$('#captionScript').value='Not saved';$('#captionSaveRoutine').onclick()
  assert.equal(storage.get('laughrina-caption-routines')[0].script,'Setup\nPunchline')
})
test('long caption speech chunks retain words and stay bounded',()=>{
  const text='One very funny line. '.repeat(40).trim()
  const chunks=Array.from(captionSpeechChunks(text))
  assert.ok(chunks.every(s=>s.length<=180))
  assert.equal(chunks.join(' '),text)
})
test('Studio backup validates routines and old files restore without replacing the routine library',()=>{
  const storage=readFileSync('studio-storage.js','utf8')
  const validator=storage.slice(storage.indexOf('function validateStudio('),storage.indexOf('async function importStudio'))
  const old={type:'Laughrina Studio',version:1,ideas:[],favorites:[],sets:[],theme:'dark',rating:'',heat:1}
  const entry={name:'Practice',script:'Joke',settings:{voice:'Local|en-US',mode:'spoken',rate:1,pitch:1,volume:100,gap:1,size:'normal',contrast:false,still:false}}
  const data=new Map([['laughrina-caption-routines',JSON.stringify([entry])]])
  const api=runInNewContext(src+'\n'+validator+'\n;({validateStudio,restoreStudio})',{
    localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)},
    location:{reload(){}},notifyStudio(){}})
  assert.equal(api.validateStudio(old),old)
  api.restoreStudio(old)
  assert.equal(JSON.parse(data.get('laughrina-caption-routines'))[0].name,'Practice')
  const updated={...old,captionRoutines:[{...entry,name:'New name'}]}
  assert.equal(api.validateStudio(updated),updated)
  api.restoreStudio(updated)
  assert.equal(JSON.parse(data.get('laughrina-caption-routines'))[0].name,'New name')
  assert.throws(()=>api.validateStudio({...old,captionRoutines:[{...entry,settings:{...entry.settings,volume:1000}}]}))
})
