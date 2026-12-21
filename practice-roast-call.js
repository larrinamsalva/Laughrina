/* Private host UI; only a room invitation leaves the studio. */
const PRACTICE_ROAST_SERVICE = 'https://rtrn-guest-call-test.larrina.chatgpt.site'
function practiceRoastInvite(code) {
  const url=new URL('/guest',PRACTICE_ROAST_SERVICE)
  url.searchParams.set('room',code)
  url.searchParams.set('show','roast')
  return url.href
}
// One consent token is valid for one take on one connected guest link.
function createPracticeRoastConsent(channel,change){
  let state='idle',take=0,reason=''
  const update=(next,message='')=>{state=next;reason=message;change?.(state,reason)}
  function send(type){
    if(channel.readyState!=='open')return false
    try{channel.send(JSON.stringify({type,take}));return true}catch{return false}
  }
  channel.onopen=()=>change?.(state,reason)
  channel.onmessage=event=>{
    if(typeof event.data!=='string'||event.data.length>256)return
    let msg;try{msg=JSON.parse(event.data)}catch{return}
    if(!msg||msg.take!==take)return
    if(msg.type==='allow'&&state==='pending')update('approved')
    else if(msg.type==='decline'&&state==='pending')update('idle','Guest declined. You can keep talking without recording.')
    else if(msg.type==='revoke'&&['approved','recording'].includes(state))update('idle','Guest withdrew permission.')
  }
  function clear(message='Recording permission ended.'){
    if(state==='idle')return
    send('stopped');update('idle',message)
  }
  channel.onclose=()=>clear('Guest recording connection closed.')
  channel.onerror=()=>clear('Guest recording connection interrupted.')
  return {
    ready:()=>channel.readyState==='open',
    state:()=>state,
    ask(){if(state!=='idle'||channel.readyState!=='open')return false;take++;if(!send('ask'))return false;update('pending');return true},
    start(){if(state!=='approved'||!send('started'))return false;update('recording');return true},
    finish:()=>clear('Recording ended. Ask again for another take.'),
    clear,
  }
}
function createPracticeRoastCall({update,receive,recordUpdate,fetcher=fetch,Peer=globalThis.RTCPeerConnection,Stream=globalThis.MediaStream}) {
  let room=null, generation=0, pending=false, micMuted=false
  const route=r=>'/api/rooms/'+encodeURIComponent(r.code)
  const note=message=>update?.({message,link:room ? practiceRoastInvite(room.code) : '',pending,active:!!room})
  const isCurrent=r=>room===r
  const usable=track=>track?.readyState==='live'
  function recordMedia(){
    if(room?.peer?.connectionState!=='connected'||!room.consent?.ready())return null
    const local=room.mic.getAudioTracks().find(usable)
    const remote=room.incoming?.getAudioTracks().find(usable)
    const picture=room.incoming?.getVideoTracks().find(usable)
    return local&&remote&&picture ? {local,remote,picture} : null
  }
  function recordNote(message=''){
    recordUpdate?.({ready:!!recordMedia(),state:room?.consent?.state()||'idle',message})
  }
  async function request(path,{method='GET',data,key,keepalive=false}={}) {
    const response=await fetcher(PRACTICE_ROAST_SERVICE+path,{method,credentials:'omit',cache:'no-store',keepalive,
      headers:{...(data?{'Content-Type':'application/json'}:{}),...(key?{'x-rtrn-room-key':key}:{})},
      ...(data?{body:JSON.stringify(data)}:{})})
    if (!response.ok) throw Object.assign(new Error('Guest room request failed.'),{status:response.status})
    return response.json()
  }
  const stopTracks=stream=>stream?.getTracks().forEach(track=>track.stop())
  function releasePeer(r) {
    clearTimeout(r.connectTimer)
    const peer=r.peer
    r.consent?.clear('Guest disconnected. Recording stopped.');r.consent=null;r.incoming=null
    r.peer=null;r.candidates=[]
    recordNote()
    peer?.close()
    receive?.(null)
  }
  async function close(message='Guest room ended. Your webcam preview is not shared.',keepalive=false) {
    generation++
    pending=false
    const previous=room
    room=null
    if(previous) {
      clearTimeout(previous.timer)
      releasePeer(previous)
      stopTracks(previous.mic)
    }
    note(message)
    if(previous) await request(route(previous),{method:'DELETE',key:previous.hostKey,keepalive}).catch(()=>{})
  }
  async function beginPeer(r) {
    if(!isCurrent(r)||r.peer)return
    const camera=r.camera?.getVideoTracks().find(track=>track.readyState==='live')
    const microphone=r.mic?.getAudioTracks().find(track=>track.readyState==='live')
    if(!camera||!microphone){void close('Camera or microphone stopped. Start a new room.');return}
    const peer=new Peer({iceServers:[{urls:'stun:stun.l.google.com:19302'}]})
    r.peer=peer
    const local=new Stream([camera,microphone]),incoming=new Stream()
    r.incoming=incoming
    const live=()=>isCurrent(r)&&r.peer===peer
    if(typeof peer.createDataChannel==='function'){
      const channel=peer.createDataChannel('laughrina-recording-v1')
      r.consent=createPracticeRoastConsent(channel,(_state,message)=>{if(live())recordNote(message)})
    }
    const send=(type,data)=>request(route(r)+'/signals',{method:'POST',data:{type,data},key:r.hostKey})
    let posted=false
    const queued=[]
    for(const track of local.getTracks())peer.addTrack(track,local)
    peer.onicecandidate=e=>{
      if(!live()||!e.candidate)return
      const data=e.candidate.toJSON()
      if(!posted)queued.push(data)
      else send('ice',data).catch(()=>{if(live())note('Connection interrupted. Ask your guest to rejoin.')})
    }
    const show=()=>{if(live()&&peer.connectionState==='connected'&&incoming.getTracks().length)receive?.(incoming)}
    peer.ontrack=e=>{
      if(live()){
        incoming.addTrack(e.track);show();recordNote()
        e.track.addEventListener?.('ended',()=>{if(live()){r.consent?.clear('Guest media stopped.');recordNote()}})
      }
    }
    peer.onconnectionstatechange=()=>{
      if(!live())return
      if(peer.connectionState==='connected'){
        clearTimeout(r.connectTimer);show();recordNote();note('Guest connected. Headphones help prevent echo.')
      } else if(['failed','disconnected'].includes(peer.connectionState)) {
        r.consent?.clear('Guest media disconnected.');recordNote();receive?.(null);note('Guest media disconnected. Ask them to leave and rejoin.')
      }
    }
    try {
      await peer.setLocalDescription(await peer.createOffer())
      if(!live())return
      await send('offer',{type:peer.localDescription.type,sdp:peer.localDescription.sdp})
      if(!live())return
      posted=true
      for(const candidate of queued) { if(!live())return;await send('ice',candidate) }
      if(!live()||peer.connectionState==='connected')return
      note('Guest joined. Connecting both cameras…')
      r.connectTimer=setTimeout(()=>{
        if(live()&&peer.connectionState!=='connected')note('Guest joined but video could not connect. Try the same Wi-Fi or ask them to rejoin.')
      },20000)
    } catch(error) {
      if(live())releasePeer(r)
      throw error
    }
  }
  async function poll(r) {
    if(!isCurrent(r))return
    try {
      const answer=await request(route(r)+'/signals?since='+r.since,{key:r.hostKey})
      if(!isCurrent(r))return
      for(const signal of answer.signals){
        if(!isCurrent(r))return
        r.since=Math.max(r.since,signal.id)
        if(signal.type==='joined'&&answer.hasGuest){ releasePeer(r);await beginPeer(r) }
        else if(signal.type==='answer'&&r.peer?.signalingState==='have-local-offer'){
          const peer=r.peer
          await peer.setRemoteDescription(signal.data)
          if(isCurrent(r)&&peer===r.peer)
            for(const candidate of r.candidates.splice(0))await peer.addIceCandidate(candidate).catch(()=>{})
        } else if(signal.type==='ice'&&r.peer) {
          if(r.peer.remoteDescription)await r.peer.addIceCandidate(signal.data).catch(()=>{})
          else if(r.candidates.length<128)r.candidates.push(signal.data)
        } else if(signal.type==='hangup'){releasePeer(r);note('Guest left. The invitation is still open.')}
      }
      if(isCurrent(r)&&!answer.hasGuest&&r.peer){releasePeer(r);note('Guest left. The invitation is still open.')}
      else if(isCurrent(r)&&answer.hasGuest&&!r.peer)await beginPeer(r)
    } catch(error) {
      if(!isCurrent(r))return
      if(error.status===403||error.status===404){void close('That room closed. Create a fresh invitation.');return}
      note('Guest room connection interrupted. Rechecking…')
    }
    if(isCurrent(r))r.timer=setTimeout(()=>poll(r),1100)
  }
  async function open(camera,getMic) {
    if(pending||room)return
    if(!Peer||!Stream){note('This browser cannot host the call. Try Chrome or Edge.');return}
    if(!camera?.getVideoTracks().some(track=>track.readyState==='live')){note('Start your webcam before creating an invite.');return}
    pending=true
    const ticket=++generation
    note('Checking microphone access…')
    let mic
    try{
      mic=await getMic()
      for(const track of mic?.getAudioTracks()||[])track.enabled=!micMuted
      if(ticket!==generation){stopTracks(mic);return}
      if(!mic?.getAudioTracks().some(track=>track.readyState==='live'))throw Error('No live microphone.')
      const data=await request('/api/rooms',{method:'POST',data:{}})
      if(!/^[A-HJ-NP-Z2-9]{8}$/.test(data.code)||typeof data.hostKey!=='string'||!data.hostKey)throw Error('Invalid room.')
      if(ticket!==generation){
        stopTracks(mic)
        void request(route(data),{method:'DELETE',key:data.hostKey}).catch(()=>{})
        return
      }
      for(const track of mic.getAudioTracks())track.enabled=!micMuted
      room={code:data.code,hostKey:data.hostKey,camera,mic,since:0,candidates:[],peer:null}
      const created=room
      for(const track of mic.getAudioTracks())track.addEventListener?.('ended',()=>{
        if(isCurrent(created))void close('Microphone disconnected. Your guest room ended.')
      })
      pending=false
      note('Invite ready. Copy it and paste it into your guest’s Messenger chat.')
      void poll(created)
    }catch(error){
      stopTracks(mic)
      if(ticket!==generation)return
      pending=false
      note(error?.name==='NotAllowedError'?'Allow microphone access to start the call.':'Could not open the guest room. Check your microphone and connection, then try again.')
    }
  }
  return {open,close,isOpen:()=>!!room||pending,
    setMicMuted(value){
      micMuted=Boolean(value)
      for(const track of room?.mic.getAudioTracks()||[])track.enabled=!micMuted
    },
    askToRecord:()=>!!recordMedia()&&!!room.consent?.ask(),
    recordInputs:()=>room?.consent?.state()==='approved'?recordMedia():null,
    recordStarted:()=>!!recordMedia()&&!!room.consent?.start(),
    recordStopped:()=>room?.consent?.finish(),
  }
}
