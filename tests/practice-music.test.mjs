import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {runInNewContext} from 'node:vm'
test('practice music accepts original local MP3s without a storage or upload path',()=>{
  const js=readFileSync('practice-music.js','utf8')
  const {practiceMusicFile}=runInNewContext(js+'\n;({practiceMusicFile})')
  assert.equal(practiceMusicFile({name:'my music.MP3',size:42,type:''}),true)
  assert.equal(practiceMusicFile({name:'my music',size:42,type:'audio/mpeg'}),true)
  for(const file of [{name:'silent.mp3',size:0},{name:'take.webm',size:4,type:'video/webm'},null])
    assert.equal(practiceMusicFile(file),false)
  assert.doesNotMatch(js,/\b(fetch|indexedDB|localStorage)\b/)
  const html=readFileSync('studio.html','utf8')
  for(const id of ['musicQuickPlay','musicQuickStop','musicPlayerPanel','practiceMusicDownload'])
    assert.match(html,new RegExp('id="'+id+'"'))
})
test('zoom centers every crop, keeps the two sides distinct and leaves original webcam aspect intact',()=>{
  const {practicePlainCameraRect,practiceStageCameraRects,practiceZoom}=runInNewContext(
    readFileSync('practice-recorder.js','utf8')+'\n;({practicePlainCameraRect,practiceStageCameraRects,practiceZoom})')
  assert.equal(practiceZoom(100),2.5);assert.equal(practiceZoom(-1),1)
  for(const [w,h] of [[1280,720],[720,1280]]){
    const a=practicePlainCameraRect(w,h,1),b=practicePlainCameraRect(w,h,2)
    assert.equal(a[2],b[2]*2);assert.equal(a[3],b[3]*2)
    assert.ok(Math.abs(b[6]/b[7]-w/h)<1e-8)
    assert.equal(b[0]+b[2]/2,w/2);assert.equal(b[1]+b[3]/2,h/2)
    const [left,right]=practiceStageCameraRects(w,h,'roast',2)
    assert.ok(left[0]+left[2]<=w/2&&right[0]>=w/2)
  }
})
test('Mic Off touches only microphone tracks, without stopping either live device',()=>{
  const {practiceSetMicrophone}=runInNewContext(readFileSync('practice-recorder.js','utf8')+'\n;({practiceSetMicrophone})')
  const mic={enabled:true,readyState:'live'}
  const camera={enabled:true,readyState:'live'}
  const stream={getAudioTracks:()=>[mic],getVideoTracks:()=>[camera]}
  practiceSetMicrophone(stream,true)
  assert.equal(mic.enabled,false);assert.equal(mic.readyState,'live');assert.equal(camera.enabled,true)
  practiceSetMicrophone(stream,false)
  assert.equal(mic.enabled,true)
})

test('top Music Volume controls and the Music Player slider stay in sync',()=>{
  const {bindPracticeMusicVolume}=runInNewContext(
    readFileSync('practice-music.js','utf8')+'\n;({bindPracticeMusicVolume})')
  const listeners={}
  const audio={volume:1,muted:false,addEventListener:(name,fn)=>{listeners[name]=fn}}
  const slider={value:'50'},quieter={},louder={},output={}
  bindPracticeMusicVolume({audio,slider,quieter,louder,output})
  assert.equal(audio.volume,.5)
  louder.onclick()
  assert.equal(audio.volume,.55);assert.equal(slider.value,'55');assert.equal(output.textContent,'55%')
  quieter.onclick()
  assert.equal(audio.volume,.50)
  slider.value='0';slider.oninput()
  assert.equal(audio.muted,true);assert.equal(quieter.disabled,true)
  louder.onclick()
  assert.equal(audio.muted,false);assert.equal(audio.volume,.05)
  audio.volume=1;listeners.volumechange()
  assert.equal(output.textContent,'100%');assert.equal(louder.disabled,true)
})

test('Start Mic and Stop Mic share a compact group with their independent volume',()=>{
  const markup=readFileSync('studio.html','utf8')
  const part=markup.split('class="recorder-mic-stack"')[1]?.split('class="recorder-music-stack"')[0]
  assert.ok(part)
  const ids=['recordMicStart','recordMicStop','recordGainLabel','recordGainDown','recordGainUp']
  const indexes=ids.map(id=>part.indexOf('id="'+id+'"'))
  assert.ok(indexes.every((index,i)=>index>=0&&(i===0||index>indexes[i-1])))
  const recorder=readFileSync('practice-recorder.js','utf8')
  assert.match(recorder,/micStart.onclick=\(\)=>setMicMuted\(false\)/)
  assert.match(recorder,/micStop.onclick=\(\)=>setMicMuted\(true\)/)
})
