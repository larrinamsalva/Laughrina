import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const src=readFileSync('accessible-stage.js','utf8')
const {captionLines,nextCaptionIndex,localCaptionVoices,captionFromJoke,captionFromSet}=runInNewContext(src+'\n;({captionLines,nextCaptionIndex,localCaptionVoices,captionFromJoke,captionFromSet})')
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

test('caption stage stays silent until asked, switches to the next line and stops local speech',()=>{
  const elements=new Map()
  function element(){return {value:'',disabled:false,textContent:'',children:[],dataset:{},classList:{toggle(){}},
    append(child){this.children.push(child);if(this.children.length===1)this.value=child.value},
    replaceChildren(){this.children=[];this.value=''},addEventListener(name,handler){this[name]=handler},focus(){}}}
  const $=id=>{if(!elements.has(id))elements.set(id,element());return elements.get(id)}
  let spoken=[],canceled=0
  const voice={name:'Local',lang:'en-US',localService:true}
  const synthesis={getVoices:()=>[voice,{name:'Remote',localService:false}],addEventListener(){},
    speak(utterance){spoken.push(utterance);utterance.onstart?.()},cancel(){canceled++}}
  const reactions=[{dataset:{reaction:'👏 Applause'}}]
  const events={}
  const ctx={$,
    window:{speechSynthesis:synthesis,addEventListener:(name,fn)=>events[name]=fn,dispatchEvent(){}},
    document:{createElement:element,querySelectorAll:()=>reactions},
    SpeechSynthesisUtterance:class{constructor(text){this.text=text}},CustomEvent:class{},
    Event:class{},currentJoke:{text:'Turkey?',tag:'O-Jenny!'},workingSet:[],notifyStudio(){}}
  runInNewContext(src,ctx)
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
  assert.equal(canceled,1)
  assert.equal($('#captionStopVoice').disabled,true)
})
