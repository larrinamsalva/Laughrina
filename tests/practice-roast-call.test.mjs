import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {runInNewContext} from 'node:vm'
const js=readFileSync('practice-roast-call.js','utf8')
const load=(timers={})=>runInNewContext(js+'\n;({practiceRoastInvite,createPracticeRoastCall})',{URL,Error,
  setTimeout:timers.setTimeout||setTimeout,clearTimeout:timers.clearTimeout||clearTimeout})
const tick=()=>new Promise(resolve=>setImmediate(resolve))
function inputs(){
  const micTrack={readyState:'live',stop(){this.readyState='ended'}}
  const camTrack={readyState:'live',stop(){this.readyState='ended'}}
  const camera={getVideoTracks:()=>[camTrack]}
  const mic={getAudioTracks:()=>[micTrack],getTracks:()=>[micTrack]}
  return {micTrack,camTrack,camera,mic}
}

test('guest invite reveals only the room code and specific guest page',()=>{
  const {practiceRoastInvite}=load()
  const invite=new URL(practiceRoastInvite('ABCDEF23'))
  assert.equal(invite.origin,'https://rtrn-guest-call-test.larrina.chatgpt.site')
  assert.equal(invite.pathname,'/guest')
  assert.deepEqual([...invite.searchParams],[['room','ABCDEF23'],['show','roast']])
})

test('guest room uses the current camera, connects a peer and can stop sharing',async()=>{
  const calls=[],states=[],incoming=[]
  const {createPracticeRoastCall}=load({setTimeout:()=>1,clearTimeout:()=>{}})
  const {camera,mic,micTrack,camTrack}=inputs()
  const fetcher=async(url,options)=>{
    calls.push([new URL(url).pathname,options])
    if(url.endsWith('/api/rooms'))return {ok:true,json:async()=>({code:'ABCDEF23',hostKey:'secret-room-key'})}
    if(options.method==='GET')return {ok:true,json:async()=>({hasGuest:true,signals:[{id:1,type:'joined'}]})}
    return {ok:true,json:async()=>({closed:true})}
  }
  class Stream {
    constructor(tracks=[]){this.tracks=tracks}
    getTracks(){return this.tracks}
    addTrack(t){this.tracks.push(t)}
  }
  let peer
  class Peer{
    constructor(){peer=this;this.tracks=[]}
    addTrack(t){this.tracks.push(t)}
    async createOffer(){return {type:'offer',sdp:'fixture'}}
    async setLocalDescription(offer){this.localDescription=offer}
    close(){this.closed=true}
  }
  const call=createPracticeRoastCall({update:s=>states.push(s),receive:s=>incoming.push(s),fetcher,Peer,Stream})
  await call.open(camera,async()=>mic)
  await tick()
  assert.ok(call.isOpen())
  assert.match(states.find(s=>s.link).link,/room=ABCDEF23&show=roast/)
  assert.ok(!states.some(s=>JSON.stringify(s).includes('secret-room-key')))
  assert.deepEqual(peer.tracks,[camTrack,micTrack])
  assert.ok(calls.some(([path,options])=>path.endsWith('/signals')&&options.method==='POST'&&options.headers['x-rtrn-room-key']==='secret-room-key'))
  peer.connectionState='connected'
  peer.ontrack({track:{kind:'video'}})
  assert.equal(incoming.at(-1).getTracks()[0].kind,'video')
  await call.close()
  assert.equal(peer.closed,true)
  assert.equal(micTrack.readyState,'ended')
  assert.equal(camTrack.readyState,'live') // Only private local preview remains.
  assert.equal(incoming.at(-1),null)
  assert.equal(calls.at(-1)[1].method,'DELETE')
  assert.ok(!call.isOpen())
})

test('cancel during device permission releases a later microphone without creating a room',async()=>{
  const {createPracticeRoastCall}=load()
  const {camera,mic,micTrack}=inputs()
  let grant,calls=0
  const call=createPracticeRoastCall({fetcher:async()=>{calls++},Peer:class{},Stream:class{}})
  const opening=call.open(camera,()=>new Promise(resolve=>{grant=resolve}))
  await call.close()
  grant(mic);await opening
  assert.equal(micTrack.readyState,'ended')
  assert.equal(calls,0)
  assert.ok(!call.isOpen())
})

test('both stage choices remain, Messenger is manual, and a background tab stays in the room',()=>{
  const html=readFileSync('studio.html','utf8'), recorder=readFileSync('practice-recorder.js','utf8')
  assert.match(html,/<option value="roast">Self Roast Battle/)
  assert.match(html,/<option value="guest-roast">Public Roast Battle/)
  assert.match(html,/https:\/\/www\.messenger\.com\//)
  assert.match(recorder,/guestCall\?\.isOpen\(\)&&!session\?\.guestRecording/)
  assert.match(recorder,/guestCall\.recordStarted\(\)/)
})


test('both battle scenes draw a second mic outside the guest box without changing solo',()=>{
  const js=readFileSync('practice-recorder.js','utf8')
  const {drawPracticeClubScene,PRACTICE_ROAST_SEATS}=runInNewContext(js+'\n;({drawPracticeClubScene,PRACTICE_ROAST_SEATS})')
  for(const scene of ['club','roast','guest-roast']) {
    const mic=[]
    const ctx=new Proxy({}, {get:(_,op)=>(...args)=>{
      if(op==='lineTo'&&args[0]===812&&args[1]===302)mic.push(args)
      return {addColorStop(){}}
    }})
    drawPracticeClubScene(ctx,{complete:true,naturalWidth:1280},scene)
    assert.equal(mic.length,scene==='club'?0:2)
  }
  assert.ok(PRACTICE_ROAST_SEATS[1].x+PRACTICE_ROAST_SEATS[1].width<776)
})

test('consent is fail-closed, single-use, paired by take, and can be revoked',()=>{
  const {createPracticeRoastConsent}=runInNewContext(js+'\n;({createPracticeRoastConsent})')
  const messages=[],states=[]
  const channel={readyState:'open',send:data=>messages.push(JSON.parse(data))}
  const gate=createPracticeRoastConsent(channel,(state)=>states.push(state))
  const guest=(type,take)=>channel.onmessage({data:JSON.stringify({type,take})})
  assert.equal(gate.start(),false)
  assert.equal(gate.ask(),true)
  guest('allow',0)
  assert.equal(gate.start(),false)
  guest('decline',1)
  assert.equal(gate.start(),false)
  gate.ask();guest('allow',2)
  assert.equal(gate.start(),true)
  assert.equal(gate.start(),false)
  gate.finish()
  assert.equal(gate.start(),false)
  gate.ask();guest('allow',3);gate.start()
  guest('revoke',3);assert.equal(gate.state(),'idle')
  gate.ask();guest('allow',4);channel.onclose()
  assert.equal(gate.start(),false)
  assert.deepEqual(messages.filter(m=>m.type==='started').map(m=>m.take),[2,3])
  assert.ok(states.includes('recording'))
})

test('Public Roast Solo uses one centered camera box and leaves the guest gate intact',()=>{
  const js=readFileSync('practice-recorder.js','utf8')
  const html=readFileSync('studio.html','utf8')
  const {practiceStageCameraRects,PRACTICE_STAGE_LABELS}=runInNewContext(
    js+'\n;({practiceStageCameraRects,PRACTICE_STAGE_LABELS})')
  const [view,...others]=practiceStageCameraRects(1280,720,'solo-roast')
  assert.equal(others.length,0)
  assert.equal(view[4]+view[6]/2,480)
  assert.equal(PRACTICE_STAGE_LABELS['solo-roast'],'Public Roast Battle · Solo')
  assert.match(html,/id="roastSoloMode" aria-pressed="false">Solo/)
  assert.match(html,/id="roastGuestMode" aria-pressed="true">Host \+ Guest/)
  assert.match(js,/const guestStage=\(\)=>publicStage\(\)&&!publicSolo/)
  assert.match(js,/guestCall\.recordStarted\(\)/)
})
