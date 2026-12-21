// Camera and microphone recordings stay local. The existing JSON writing backup is unchanged.
const RECORDING_MAX_MS = 10 * 60 * 1000
const RECORDING_MAX_BYTES = 50 * 1024 * 1024
function recordingMime(Recorder, video = false, withAudio = true) {
  return (video
    ? (withAudio ? ['video/webm;codecs=vp8,opus', 'video/webm;codecs=vp9,opus', 'video/mp4', 'video/webm']
      : ['video/webm;codecs=vp8', 'video/webm;codecs=vp9', 'video/mp4', 'video/webm'])
    : ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm'])
    .find(type => Recorder.isTypeSupported?.(type)) || ''
}
function recordingFilename(record) {
  const clean = String(record.name || 'Comedy take').replace(/[^\p{L}\p{N} _-]/gu,' ').trim().slice(0,70) || 'Comedy take'
  const ext = record.blob.type.includes('mp4') ? (record.kind === 'video' || record.blob.type.startsWith('video/') ? 'mp4' : 'm4a') : record.blob.type.includes('ogg') ? 'ogg'
    : record.blob.type.includes('wav') ? 'wav' : record.blob.type.includes('webm') ? 'webm' : (record.kind === 'video' ? 'video' : 'audio')
  return 'Laughrina-' + clean + '-' + new Date(record.created).toISOString().replace(/[:.]/g,'-') + '.' + ext
}
function socialRecordingFilename(record) {
  return recordingFilename({...record,kind:'video',blob:{type:'video/mp4'}}).replace(/\.mp4$/, '-share.mp4')
}
function recordingTime(ms) {
  const seconds = Math.max(0, Math.floor(ms / 1000))
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
}
function practiceRecordingLimit(minutes) {
  const value = Math.trunc(Number(minutes))
  return Number.isFinite(value) ? Math.max(0, Math.min(RECORDING_MAX_MS / 60000, value)) : 0
}
function recordingName(value) { return String(value || '').trim().slice(0,80) || 'Comedy take' }
let recordingDbPromise
function recordingDb() {
  if (!recordingDbPromise) recordingDbPromise = new Promise((resolve,reject) => {
    const request = indexedDB.open('laughrina-recordings-v1', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('takes', { keyPath:'id' })
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
    request.onblocked = () => reject(Error('Recording storage blocked'))
  }).catch(error => { recordingDbPromise = undefined; throw error })
  return recordingDbPromise
}
async function recordingTransaction(mode, operation) {
  const db = await recordingDb()
  return new Promise((resolve,reject) => {
    const tx = db.transaction('takes', mode)
    const request = operation(tx.objectStore('takes'))
    tx.oncomplete = () => resolve(request.result)
    tx.onabort = tx.onerror = () => reject(tx.error || request.error || Error('Recording storage failed'))
  })
}
function practiceMediaFailure(error, input) {
  if (error?.name === 'NotAllowedError' || error?.name === 'SecurityError') {
    return input + ' access is blocked. Allow access in your browser or Windows privacy settings, then try again.'
  }
  if (error?.name === 'NotFoundError' || error?.name === 'OverconstrainedError') {
    return input + ' not found. Reconnect it or choose System default for the microphone, then try again.'
  }
  if (error?.name === 'NotReadableError' || error?.name === 'AbortError') {
    return input + ' could not open. Close other apps using it, then try again.'
  }
  return input + ' could not start. Check the device connection, then try again.'
}
function practiceVolume(value, max) {
  return Math.max(0, Math.min(max, Number.isFinite(Number(value)) ? Number(value) : 100)) / 100
}
// Canvas coordinates are identical in live preview and in the recorded video.
const PRACTICE_PORTRAIT = { x:248, y:99, width:216, height:384 }
const PRACTICE_ROAST_SEATS = [
  {x:224,y:106,width:216,height:377},
  {x:553,y:106,width:216,height:377},
]
const PRACTICE_ROAST_SOLO = {x:318,y:106,width:324,height:377}
const PRACTICE_STAGE_LABELS = {club:'Comedy Club Stage',roast:'Self Roast Battle',
  'guest-roast':'Public Roast Battle','solo-roast':'Public Roast Battle · Solo'}
function practiceZoom(value){
  return Math.max(1,Math.min(2.5,Number.isFinite(value)?value:1))
}
function practiceSetMicrophone(stream,muted){
  for(const track of stream?.getAudioTracks?.()||[])track.enabled=!muted
}
function practicePlainCameraRect(width,height,zoom=1){
  if(!(width>0&&height>0))return null
  const scale=Math.min(960/width,540/height),w=width*scale,h=height*scale
  const z=practiceZoom(zoom),sw=width/z,sh=height/z
  return [(width-sw)/2,(height-sh)/2,sw,sh,(960-w)/2,(540-h)/2,w,h]
}
function practiceStageCameraRect(width, height, frame = PRACTICE_PORTRAIT, xOffset = 0, zoom=1) {
  if (!(width > 0 && height > 0)) return null
  const scale = Math.max(frame.width / width, frame.height / height)
  const z=practiceZoom(zoom)
  const w = frame.width / scale / z, h = frame.height / scale / z
  return [xOffset+(width-w)/2, (height-h)/2, w, h, frame.x, frame.y, frame.width, frame.height]
}
function practiceStageCameraRects(width,height,scene,zoom=1) {
  if (!(width > 0 && height > 0)) return []
  if (scene === 'plain') return [practicePlainCameraRect(width,height,zoom)]
  if (scene === 'solo-roast') return [practiceStageCameraRect(width,height,PRACTICE_ROAST_SOLO,0,zoom)]
  if (scene !== 'roast') return [practiceStageCameraRect(width,height,PRACTICE_PORTRAIT,0,zoom)]
  // One camera: each box sees only its own half, in the same left-to-right order.
  return PRACTICE_ROAST_SEATS.map((frame,i)=>practiceStageCameraRect(width/2,height,frame,width*i/2,zoom))
}
function drawPracticeClub(ctx) {
  const rect = (x,y,w,h,color) => {ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  const path = (points, fill, stroke, lineWidth = 1) => {
    ctx.beginPath(); ctx.moveTo(...points[0])
    for (const point of points.slice(1)) ctx.lineTo(...point)
    if (fill) {ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
    if (stroke) {ctx.strokeStyle=stroke;ctx.lineWidth=lineWidth;ctx.stroke()}
  }
  const spot = ctx.createRadialGradient(465,170,12,465,185,558)
  spot.addColorStop(0,'#6d3b4b');spot.addColorStop(1,'#160e20')
  rect(0,0,960,540,spot)
  for (let y=126;y<449;y+=36) for (let x=145+(y%72?16:0);x<834;x+=62) {
    rect(x,y,60,33,'#572b3c')
    rect(x+1,y+1,58,1,'#704052')
  }
  for (const side of [0,1]) {
    ctx.save()
    if (side) {ctx.translate(960,0);ctx.scale(-1,1)}
    for (let x=0;x<180;x+=24) {
      const fold=ctx.createLinearGradient(x,0,x+27,0)
      fold.addColorStop(0,'#360d27');fold.addColorStop(.5,'#a22858');fold.addColorStop(1,'#4a1435')
      path([[x,0],[x+28,0],[x+12,410],[x-9,461]],fold)
    }
    ctx.restore()
  }
  const wood = ctx.createLinearGradient(0,445,0,540)
  wood.addColorStop(0,'#643145');wood.addColorStop(.62,'#3b2032');wood.addColorStop(1,'#231526')
  rect(0,444,960,96,wood)
  for (const y of [462,486,516]) path([[0,y],[960,y]],null,'#9a5865',1)
  rect(0,435,960,4,'#b7785e')
  for(const x of [194,225,865]) {
    const glow=ctx.createRadialGradient(x,485,2,x,485,34)
    glow.addColorStop(0,'#e89354');glow.addColorStop(1,'#d8704500');rect(x-34,451,68,68,glow)
    rect(x-6,481,12,5,'#ffce96')
  }
  ctx.fillStyle='#130e17';ctx.beginPath();ctx.ellipse(207,467,35,9,0,0,Math.PI*2);ctx.fill()
  path([[207,466],[207,300],[242,269]],null,'#170f1e',10)
  path([[206,462],[206,300],[240,270]],null,'#aa899d',3)
  ctx.save();ctx.translate(244,266);ctx.rotate(-.52)
  rect(-14,-6,33,12,'#241725')
  ctx.fillStyle='#e6c9bb';ctx.beginPath();ctx.ellipse(20,0,11,9,0,0,Math.PI*2);ctx.fill()
  for(let x=15;x<26;x+=3) path([[x,-5],[x,5]],null,'#876976',1)
  ctx.restore()
}
// Foreground silhouettes are part of the shared backdrop, below the mic and portrait.
const PRACTICE_AUDIENCE_TOP = 494
function drawPracticeAudience(ctx) {
  ctx.save()
  ctx.beginPath();ctx.rect(0,PRACTICE_AUDIENCE_TOP,960,540-PRACTICE_AUDIENCE_TOP);ctx.clip()
  const floorShadow=ctx.createLinearGradient(0,510,0,540)
  floorShadow.addColorStop(0,'#150b1700');floorShadow.addColorStop(1,'#140a17c9')
  ctx.fillStyle=floorShadow;ctx.fillRect(0,510,960,30)
  const row=[
    [18,533,1.13,'curls','#302338','#462d31'], [126,537,.89,'bob','#2b1c28','#532e2b'],
    [247,530,.99,'crop','#39222d','#3e292c'], [377,536,.82,'curls','#312436','#38252c'],
    [500,530,.91,'bob','#352131','#4b302d'], [622,537,1.05,'crop','#30252b','#3c292a'],
    [750,531,1.05,'bun','#392436','#502e30'], [890,534,1.12,'curls','#2d2237','#472729'],
    [73,550,1.16,'crop','#271d34','#50302d'], [312,553,1.31,'bob','#32202c','#492c2b'],
    [562,550,1.26,'curls','#2f1e30','#3f262a'], [830,551,1.28,'crop','#281b2d','#4b2c30'],
  ]
  const ellipse=(x,y,w,h)=>{ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill()}
  for (const [x,y,scale,style,coat,hair] of row) {
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale)
    const cloth=ctx.createLinearGradient(0,0,0,25)
    cloth.addColorStop(0,coat);cloth.addColorStop(1,'#100b13')
    ctx.beginPath();ctx.moveTo(-51,39)
    ctx.bezierCurveTo(-48,23,-37,10,-18,8)
    ctx.quadraticCurveTo(-11,5,-10,0);ctx.lineTo(10,0)
    ctx.quadraticCurveTo(11,5,18,8)
    ctx.bezierCurveTo(37,10,48,23,51,39)
    ctx.closePath();ctx.fillStyle=cloth;ctx.fill()
    ctx.fillStyle='#37242b';ctx.fillRect(-9,-7,18,16)
    if (style==='crop') {ellipse(-18,-10,3.4,6);ellipse(18,-10,3.4,6)}
    const litHair=ctx.createLinearGradient(-16,-33,13,2)
    litHair.addColorStop(0,hair);litHair.addColorStop(.37,'#2b1922');litHair.addColorStop(1,'#150e17')
    ctx.fillStyle=litHair
    if (style==='bob') {
      ctx.beginPath();ctx.moveTo(-21,-2)
      ctx.bezierCurveTo(-26,-34,-14,-36,-1,-35)
      ctx.bezierCurveTo(19,-37,24,-22,21,0)
      ctx.quadraticCurveTo(0,11,-21,-2);ctx.closePath();ctx.fill()
    } else if (style==='curls') {
      ellipse(0,-14,19,18)
      for (const [cx,cy,r] of [[-13,-25,8],[-5,-30,8],[5,-29,9],[13,-24,8],[16,-15,6],[-17,-16,5]]) ellipse(cx,cy,r,r)
    } else {
      ellipse(0,-16,18,18)
      if (style==='bun') ellipse(8,-32,8,8)
    }
    ctx.restore()
  }
  ctx.restore()
}
function drawPracticeFrame(ctx,frame,colors) {
  const {x,y,width,height}=frame
  ctx.save()
  ctx.shadowColor='#130b14db';ctx.shadowBlur=17;ctx.shadowOffsetY=8
  ctx.fillStyle='#1a121f';ctx.fillRect(x-7,y-7,width+14,height+14)
  ctx.restore()
  const trim=ctx.createLinearGradient(x,y,x+width,y+height)
  trim.addColorStop(0,colors[0]);trim.addColorStop(.45,colors[1]);trim.addColorStop(1,colors[2])
  ctx.strokeStyle=trim;ctx.lineWidth=2;ctx.strokeRect(x-3,y-3,width+6,height+6)
  ctx.fillStyle='#161021';ctx.fillRect(x,y,width,height)
}
function drawPracticeMarquee(ctx,label,x,y,width) {
  ctx.fillStyle='#1b121de5';ctx.fillRect(x,y,width,36)
  ctx.strokeStyle='#b5855f';ctx.lineWidth=1;ctx.strokeRect(x+1,y+1,width-2,34)
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 19px sans-serif'
  ctx.fillStyle='#ffdeb1';ctx.fillText(label,x+width/2,y+19,width-20)
}
function drawPracticeGuestMic(ctx) {
  // Match the club's left boom mic with a second stand outside the right box.
  ctx.save()
  ctx.lineCap='round';ctx.lineJoin='round'
  ctx.fillStyle='#180e18af';ctx.beginPath();ctx.ellipse(812,466,28,6,0,0,Math.PI*2);ctx.fill()
  const metal=ctx.createLinearGradient(795,450,827,472)
  metal.addColorStop(0,'#2f232e');metal.addColorStop(.54,'#695364');metal.addColorStop(1,'#1a141d')
  ctx.fillStyle=metal;ctx.beginPath();ctx.ellipse(812,460,23,6,0,0,Math.PI*2);ctx.fill()
  const stem=()=>{
    ctx.beginPath();ctx.moveTo(812,461);ctx.lineTo(812,302);ctx.lineTo(784,278);ctx.stroke()
  }
  ctx.strokeStyle='#1d1521';ctx.lineWidth=6;stem()
  ctx.strokeStyle='#886b7a';ctx.lineWidth=1.5;stem()
  ctx.translate(783,278);ctx.rotate(.55)
  ctx.fillStyle='#1c1721';ctx.fillRect(-7,-4,19,8)
  const head=ctx.createLinearGradient(-13,-5,-6,5)
  head.addColorStop(0,'#d7bcc7');head.addColorStop(1,'#615160')
  ctx.fillStyle=head;ctx.beginPath();ctx.ellipse(-8,0,7,6,0,0,Math.PI*2);ctx.fill()
  ctx.restore()
}
function drawPracticeClubScene(ctx, image, scene = 'club') {
  if(scene==='plain'){ctx.fillStyle='#17131d';ctx.fillRect(0,0,960,540);return}
  if (!image?.complete || !image.naturalWidth) drawPracticeClub(ctx)
  else ctx.drawImage(image,0,0,960,540)
  drawPracticeAudience(ctx)
  if(scene==='solo-roast'){
    drawPracticeFrame(ctx,PRACTICE_ROAST_SOLO,['#ffd7b1','#ad5b46','#efa477'])
    drawPracticeMarquee(ctx,'LAUGHRINA  •  SOLO ROAST',307,36,346)
    return
  }
  if (scene !== 'roast' && scene !== 'guest-roast') {
    drawPracticeFrame(ctx,PRACTICE_PORTRAIT,['#f0c990','#9b6848','#e7ad71'])
    drawPracticeMarquee(ctx,'LAUGHRINA  •  OPEN MIC',206,43,300)
    return
  }
  drawPracticeGuestMic(ctx)
  drawPracticeMarquee(ctx,scene==='guest-roast'?'LAUGHRINA  •  PUBLIC ROAST BATTLE':'LAUGHRINA  •  ROAST BATTLE',274,31,445)
  PRACTICE_ROAST_SEATS.forEach((frame,i)=>{
    drawPracticeFrame(ctx,frame,i===0 ? ['#ffd7b1','#ad5b46','#efa477'] : ['#d6eeff','#626eaa','#a8c6fa'])
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 12px sans-serif'
    ctx.fillStyle=i===0?'#ffe0bf':'#e1ecff'
    ctx.fillText(scene==='guest-roast'?(i===0?'HOST':'INVITED GUEST'):(i===0?'LEFT PERFORMER':'RIGHT PERFORMER'),frame.x+frame.width/2,87)
  })
  ctx.save()
  ctx.translate(496,278)
  ctx.rotate(Math.PI/4)
  ctx.fillStyle='#2a161eea';ctx.fillRect(-23,-23,46,46)
  ctx.strokeStyle='#bf794e';ctx.strokeRect(-22,-22,44,44)
  ctx.restore()
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 21px sans-serif'
  ctx.fillStyle='#ffddb9';ctx.fillText('VS',496,279)
}
function bindPracticeVolume({input,output,down,up,max,apply,enabled=true}) {
  if (!input || !output) return
  const update = () => {
    const amount = Math.round(practiceVolume(input.value,max)*100)
    input.value = String(amount)
    output.textContent = enabled ? amount + '%' : 'System'
    if (down) down.disabled = !enabled || amount === 0
    if (up) up.disabled = !enabled || amount >= max
    if (enabled) apply(amount/100)
  }
  function change(delta) {
    if (!enabled) return
    input.value = String(Math.round(practiceVolume(input.value,max)*100)+delta)
    update()
  }
  input.oninput=update
  if (down) down.onclick=()=>change(-10)
  if (up) up.onclick=()=>change(10)
  update()
}
function initPracticeRecorder() {
  const start = $('#recordStart'), stop = $('#recordStop'), name = $('#recordName')
  const exportStatus = $('#socialExportStatus'), exportCancel = $('#socialExportCancel')
  const exportFile = $('#socialExportFile'), latestList = $('#latestRecording'), latestPanel = $('#latestTakePanel')
  let latestTake = null
  const players = () => [...list.querySelectorAll('audio,video'),...(latestList?.querySelectorAll?.('audio,video') || [])]
  let activeExport = null
  const status = $('#recordStatus'), elapsed = $('#recordElapsed'), list = $('#recordingsList')
  const mode = $('#recordMode'), preview = $('#recordPreview'), placeholder = $('#cameraPlaceholder')
  const cameraStart = $('#cameraStart'), cameraStop = $('#cameraStop'), cameraStatus = $('#cameraStatus')
  const micChoice = $('#recordMic'), gain = $('#recordGain'), gainValue = $('#recordGainValue')
  const playback = $('#recordPlayback'), playbackValue = $('#recordPlaybackValue')
  const scene = $('#recordScene'), stageCanvas = $('#recordStagePreview'), sceneHint = $('#recordSceneHint')
  const stageArt = $('#recordStageArtwork')
  const zoomIn=$('#cameraZoomIn'),zoomOut=$('#cameraZoomOut'),zoomValue=$('#cameraZoomValue')
  const micToggle=$('#recordMicToggle')
  let cameraZoom=1,hostMicMuted=false

  const guestPanel=$('#roastGuestPanel'), guestStatus=$('#roastCallStatus'), guestCreate=$('#roastCreate')
  const guestEnd=$('#roastEnd'), guestShare=$('#roastShare'), guestLink=$('#roastLink')
  const guestHear=$('#roastHearGuest'), guestCopy=$('#roastCopy'), guestVideo=$('#roastGuestVideo')
  const soloButton=$('#roastSoloMode'),guestButton=$('#roastGuestMode')
  const soloHint=$('#roastSoloHint'),guestControls=$('#roastGuestControls')
  let publicSolo=false
  const publicStage=()=>scene?.value==='guest-roast'
  const guestStage=()=>publicStage()&&!publicSolo
  const activeStage=()=>publicStage()&&publicSolo?'solo-roast':scene?.value
  const guestAsk=$('#roastAskRecording'),guestPermission=$('#roastRecordPermission')
  let guestState={pending:false,active:false},guestRecordingState={ready:false,state:'idle'}
  const guestCall=guestPanel && typeof createPracticeRoastCall==='function' ? createPracticeRoastCall({
    update(state){
      guestState=state
      guestStatus.textContent=state.message
      guestShare.hidden=!state.link
      guestLink.value=state.link
      cameraControls()
    },
    recordUpdate(state){
      guestRecordingState=state
      const labels={idle:'Recording off. Ask your guest before starting.',pending:'Waiting for your guest’s answer.',
        approved:'Guest agreed to one take. Start recording when you’re ready.',recording:'● Your guest has been notified that recording is on.'}
      if(guestPermission)guestPermission.textContent=state.message||labels[state.state]
      if(session?.guestRecording && !['recording','approved'].includes(state.state)){
        stopRecording(state.message||'Guest recording permission ended')
      }
      cameraControls()
    },
    receive(stream){
      if(guestVideo.srcObject===stream)return
      guestVideo.srcObject=stream
      guestHear.hidden=true
      if(stream)guestVideo.play().catch(()=>{ if(guestVideo.srcObject===stream)guestHear.hidden=false })
    },
  }) : null
  if(guestCall){
    if(guestAsk)guestAsk.onclick=()=>{
      if(!guestCall.askToRecord()&&guestPermission)guestPermission.textContent='Wait for both cameras and microphones to connect.'
    }
    guestCreate.onclick=()=>guestCall.open(previewStream,()=>navigator.mediaDevices.getUserMedia({
      video:false,audio:{echoCancellation:true,noiseSuppression:true,
        ...(micChoice?.value?{deviceId:{exact:micChoice.value}}:{})},
    }))
    guestEnd.onclick=()=>void guestCall.close()
    guestHear.onclick=()=>guestVideo.play().then(()=>{guestHear.hidden=true}).catch(()=>{
      guestStatus.textContent='Allow audio playback in this browser tab and try Hear guest again.'
    })
    guestCopy.onclick=async()=>{
      if(!guestLink.value)return
      try {
        await navigator.clipboard.writeText('Join me for a Laughrina Roast Battle: '+guestLink.value)
        guestStatus.textContent='Invite copied. Paste it into your guest’s Messenger chat.'
      } catch {
        guestLink.focus();guestLink.select()
        guestStatus.textContent='Copy the selected invite, then paste it into Messenger.'
      }
    }
  }
  function setPublicSolo(selected){
    if(!publicStage()||session||guestCall?.isOpen())return
    publicSolo=selected
    if(selected)mode.value='video'
    scene.onchange?.()
  }
  if(soloButton)soloButton.onclick=()=>setPublicSolo(true)
  if(guestButton)guestButton.onclick=()=>setPublicSolo(false)
  const stageContext = stageCanvas?.getContext?.('2d',{alpha:false})
  const stageSupported = Boolean(stageContext && stageCanvas.captureStream && globalThis.MediaStream && window.requestAnimationFrame)
  let stageFrame, stageBackdrop, backdropScene
  if (scene && !stageSupported) {
    scene.disabled = true
    if (sceneHint) sceneHint.textContent = 'Stage video is unavailable here. Camera-only video is still available.'
  }
  const standalone = $('#cameraStandalone'), standaloneLink = $('#cameraStandaloneLink')
  const limitDown = $('#recordLimitDown'), limitUp = $('#recordLimitUp')
  const limitValue = $('#recordLimitValue'), remaining = $('#recordRemaining')
  let limitMinutes = 0
  const AudioEngine = globalThis.AudioContext || globalThis.webkitAudioContext
  const embedded = Boolean(window.top && window.top !== window)
  const policy = document.permissionsPolicy || document.featurePolicy
  const blocked = feature => policy?.allowsFeature?.(feature) === false
  if (embedded && standaloneLink && window.location?.href) standaloneLink.href = window.location.href
  function showStandalone() { if (embedded && standalone) standalone.hidden = false }
  async function refreshMicrophones() {
    if (!micChoice || !navigator.mediaDevices?.enumerateDevices) return
    try {
      const inputs = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput' && d.deviceId && d.deviceId !== 'default' && d.deviceId !== 'communications')
      const selected = micChoice.value
      const option = (label, value) => {
        const node = document.createElement('option')
        node.textContent = label; node.value = value
        return node
      }
      micChoice.replaceChildren(option('System default', ''), ...inputs.map((d,i) => option(d.label || 'Microphone ' + (i+1), d.deviceId)))
      micChoice.value = inputs.some(d => d.deviceId === selected) ? selected : ''
    } catch { /* The system default still works without device discovery. */ }
  }
  const records = new Map(), urls = new Set()
  let session = null, previewStream = null, previewGeneration = 0, previewPending = false
  function syncCameraZoom(){
    if(zoomValue)zoomValue.textContent=cameraZoom+'×'
    const unsupported=!stageSupported||session?.plainFallback
    if(zoomIn)zoomIn.disabled=Boolean(unsupported||cameraZoom>=2.5)
    if(zoomOut)zoomOut.disabled=Boolean(unsupported||cameraZoom<=1)
  }
  function changeCameraZoom(step){
    if(!stageSupported||session?.plainFallback)return
    cameraZoom=practiceZoom(cameraZoom+step)
    if(!session&&previewStream&&activeStage()==='plain')showCamera(previewStream)
    syncCameraZoom()
  }
  if(zoomIn)zoomIn.onclick=()=>changeCameraZoom(.25)
  if(zoomOut)zoomOut.onclick=()=>changeCameraZoom(-.25)
  function syncMic(){
    if(!micToggle)return
    micToggle.textContent=hostMicMuted?'Mic On':'Mic Off'
    micToggle.setAttribute?.('data-muted',String(hostMicMuted))
    micToggle.setAttribute?.('aria-label',hostMicMuted?'Mic On: unmute your microphone':'Mic Off: mute your microphone')
    if(session?.recorder&&session.microphone){
      const base=cameraStatus.textContent.replace(/ · your mic muted$/,'')
      cameraStatus.textContent=base+(hostMicMuted?' · your mic muted':'')
    }
  }
  if(micToggle)micToggle.onclick=()=>{
    hostMicMuted=!hostMicMuted
    practiceSetMicrophone(session?.capture,hostMicMuted)
    guestCall?.setMicMuted?.(hostMicMuted)
    syncMic()
  }
  syncMic()

  function timerControls() {
    if (limitValue) limitValue.textContent = limitMinutes ? limitMinutes + ' min' : 'Off'
    if (limitDown) limitDown.disabled = Boolean(session) || limitMinutes === 0
    if (limitUp) limitUp.disabled = Boolean(session) || limitMinutes >= RECORDING_MAX_MS / 60000
  }
  function changeRecordingLimit(step) {
    if (session) return
    limitMinutes = practiceRecordingLimit(limitMinutes + step)
    timerControls()
  }
  if (limitDown) limitDown.onclick = () => changeRecordingLimit(-1)
  if (limitUp) limitUp.onclick = () => changeRecordingLimit(1)
  let choseRecordingMode = false, hiddenTimer
  mode.onchange = () => { choseRecordingMode = true }
  const devicesAvailable = () => Boolean(navigator.mediaDevices?.getUserMedia)
  const cameraConstraints = { width:{ideal:1280}, height:{ideal:720}, facingMode:{ideal:'user'} }
  bindPracticeVolume({input:gain,output:gainValue,down:$('#recordGainDown'),up:$('#recordGainUp'),
    max:150,enabled:Boolean(AudioEngine),apply: volume => {
      if (session?.gainNode) session.gainNode.gain.value = volume
    }})
  bindPracticeVolume({input:playback,output:playbackValue,down:$('#recordPlaybackDown'),up:$('#recordPlaybackUp'),
    max:100,apply: volume => {
      for (const player of players()) player.volume = volume
    }})
  navigator.mediaDevices?.addEventListener?.('devicechange', refreshMicrophones)
  void refreshMicrophones()
  function tracksOff(stream) { stream?.getTracks().forEach(track => track.stop()) }
  function showCamera(stream, plain = false) {
    if (stageFrame != null) window.cancelAnimationFrame(stageFrame)
    stageFrame = null
    const layout=activeStage()
    const selectedStage=stageSupported && (Object.hasOwn(PRACTICE_STAGE_LABELS,layout)
      || (layout==='plain'&&(cameraZoom>1||session?.video))) ? layout : null
    const stageOn = Boolean(stream && !plain && selectedStage)
    if (preview.srcObject !== stream) preview.srcObject = stream
    preview.hidden = !stream || stageOn
    if (stageCanvas) {
      stageCanvas.hidden=!stageOn
      stageCanvas.setAttribute?.('data-camera-only',String(selectedStage==='plain'))
    }
    placeholder.hidden = Boolean(stream)
    if (stream) preview.play?.()?.catch?.(() => {})
    if (!stageOn) return
    stageCanvas.setAttribute?.('aria-label',selectedStage==='plain'?'Live webcam preview with zoom':selectedStage==='roast'
      ? 'Live Roast Battle stage: left and right sides of the same webcam in separate video boxes'
      : selectedStage==='guest-roast' ? 'Live Public Roast Battle with host and invited guest video boxes'
        : selectedStage==='solo-roast' ? 'Solo Roast Battle stage with one webcam box and an audience'
        : 'Live comedy stage with your webcam picture and a microphone stand')
    const redrawBackdrop = () => drawPracticeClubScene(stageBackdrop.getContext('2d'), stageArt, backdropScene)
    if (!stageBackdrop) {
      stageBackdrop = document.createElement('canvas')
      stageBackdrop.width = stageCanvas.width; stageBackdrop.height = stageCanvas.height
      stageArt?.addEventListener?.('load', redrawBackdrop, {once:true})
    }
    if (backdropScene!==selectedStage) { backdropScene=selectedStage;redrawBackdrop() }
    let lastFrame = -Infinity
    const draw = (now) => {
      if (now-lastFrame >= 40) {
        lastFrame = now
        stageContext.drawImage(stageBackdrop,0,0)
        if(selectedStage==='guest-roast'){
          for(const [i,video] of [preview,guestVideo].entries()){
            if(video?.readyState>=2 && video.srcObject){
              const size=practiceStageCameraRect(video.videoWidth,video.videoHeight,PRACTICE_ROAST_SEATS[i],0,i===0?cameraZoom:1)
              if(size)stageContext.drawImage(video,...size)
            } else if (i===1) {
              stageContext.fillStyle='#e1ecff';stageContext.textAlign='center';stageContext.textBaseline='middle'
              stageContext.font='bold 15px sans-serif';stageContext.fillText('Waiting for guest',661,294)
            }
          }
        } else if (preview.readyState >= 2) {
          for (const size of practiceStageCameraRects(preview.videoWidth,preview.videoHeight,selectedStage,cameraZoom)) {
            stageContext.drawImage(preview,...size)
          }
        }
      }
      stageFrame = window.requestAnimationFrame(draw)
    }
    draw(0)
  }
  if (scene) scene.onchange = () => {
    if(!guestStage()&&guestCall?.isOpen())void guestCall.close()
    if (stageSupported && sceneHint) sceneHint.textContent=guestStage()? 'Ask your guest before each take. When they agree, Start recording saves both cameras and voices to your device.' : scene.value==='roast'
      ? 'Share one webcam and microphone. Stand side by side, one person on each half of the camera view.'
      : publicStage() ? 'Solo records your own webcam and microphone without opening a guest room.'
      : scene.value==='club' ? 'The stage’s tall video box keeps the middle of your camera picture. Step back to fit more of yourself in view.'
        : 'Camera only uses the whole webcam view without a stage.'
    if (previewStream && !session) showCamera(previewStream)
    cameraControls()
  }
  function cameraControls() {
    syncCameraZoom()
    if (scene) scene.disabled = !stageSupported || Boolean(session)
    if (!session) {
      start.disabled=(guestStage()&&(!guestRecordingState.ready||guestRecordingState.state!=='approved'||!AudioEngine))
        ||!devicesAvailable()||typeof MediaRecorder==='undefined'
      mode.disabled=guestStage()
      if(guestStage())mode.value='video'
    }
    if(guestCall) {
      guestPanel.hidden=!publicStage()
      if(soloButton){
        soloButton.setAttribute('aria-pressed',String(publicSolo))
        soloButton.disabled=Boolean(session)||guestState.pending||guestState.active
      }
      if(guestButton){
        guestButton.setAttribute('aria-pressed',String(!publicSolo))
        guestButton.disabled=Boolean(session)
      }
      if(soloHint)soloHint.hidden=!publicSolo
      if(guestControls)guestControls.hidden=publicSolo
      guestCreate.disabled=!guestStage()||!previewStream||guestState.pending||guestState.active
      guestEnd.disabled=!guestState.active&&!guestState.pending
      if(guestAsk)guestAsk.disabled=!guestStage()||!guestRecordingState.ready||guestRecordingState.state!=='idle'
        ||Boolean(session)||!AudioEngine||typeof MediaRecorder==='undefined'
      if(micChoice&&!session)micChoice.disabled=guestState.pending||guestState.active
    }
    cameraStart.disabled = !devicesAvailable() || Boolean(session || previewStream || previewPending)
    cameraStop.disabled = Boolean(session) || !(previewStream || previewPending)
  }
  function stopPreview(message = 'Camera off. Microphone off.') {
    if(guestCall?.isOpen())void guestCall.close('Guest room ended. Camera is off.',true)
    previewGeneration++
    previewPending = false
    tracksOff(previewStream)
    previewStream = null
    showCamera(null)
    cameraStatus.textContent = message
    cameraControls()
  }
  cameraStart.onclick = async () => {
    if (session || previewStream || previewPending || !devicesAvailable()) return
    if (blocked('camera')) {
      showStandalone()
      cameraStatus.textContent = embedded ? 'This preview blocks the webcam. Open Studio in its own tab.' : 'This page blocks camera access. Check camera permissions or open the direct Studio link.'
      return
    }
    const generation = ++previewGeneration
    previewPending = true
    cameraControls()
    cameraStatus.textContent = 'Waiting for webcam permission…'
    try {
      const stream = await navigator.mediaDevices.getUserMedia({audio:false, video:cameraConstraints})
      if (generation !== previewGeneration || session) { tracksOff(stream); return }
      previewPending = false
      previewStream = stream
      if (!choseRecordingMode && mode.value === 'audio') mode.value = 'video'
      showCamera(stream)
      cameraStatus.textContent = 'Webcam on · microphone off · not recording'
      for (const track of stream.getTracks()) track.addEventListener?.('ended', () => {
        if (previewStream === stream) stopPreview('Webcam disconnected.')
      })
      cameraControls()
    } catch (error) {
      if (generation === previewGeneration) {
        showStandalone()
        stopPreview(practiceMediaFailure(error, 'Camera'))
      }
    }
  }
  cameraStop.onclick = () => stopPreview()
  function exportMessage(message) {
    if (!exportStatus) return
    exportStatus.hidden = false
    exportStatus.textContent = message
  }
  function cancelSocialExport() {
    if (!activeExport) return
    activeExport.abort()
    exportMessage('Canceling export. Your original is unchanged.')
  }
  if (exportCancel) exportCancel.onclick = cancelSocialExport
  if (exportFile) exportFile.onchange = () => {
    const file = exportFile.files?.[0]
    exportFile.value = ''
    if (file) void downloadSocialVideo({name:file.name.replace(/\.[^.]+$/,''),created:Date.now(),blob:file,kind:'video'})
  }
  function triggerFileDownload(blob, filename) {
    const url = URL.createObjectURL(blob)
    try {
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = filename
      document.body.append(anchor)
      try { anchor.click() } finally { anchor.remove() }
    } finally {
      // Give the browser time to begin reading the file before releasing its URL.
      setTimeout(() => URL.revokeObjectURL(url), 15000)
    }
  }
  function downloadOriginal(record) {
    try {
      triggerFileDownload(record.blob, recordingFilename(record))
      if (record === latestTake) record.downloadRequested = true
      return true
    } catch { return false }
  }
  async function downloadSocialVideo(record) {
    if (activeExport || session) {
      exportMessage('Finish the current recording or export first.')
      return
    }
    const controller = new AbortController()
    activeExport = controller
    if (exportCancel) exportCancel.hidden = false
    exportMessage('Preparing MP4 on this device…')
    try {
      const { makeSocialVideo } = await import('./social-video.js')
      let lastProgress = -10
      const blob = await makeSocialVideo(record.blob, {signal:controller.signal, onProgress:value => {
        const progress=Math.floor(value*10)*10
        if (!controller.signal.aborted && progress !== lastProgress) {
          lastProgress=progress
          exportMessage('Preparing MP4 on this device… ' + progress + '%')
        }
      }})
      if (controller.signal.aborted) return
      triggerFileDownload(blob, socialRecordingFilename(record))
      exportMessage('MP4 download started. Your original is unchanged. Nothing was uploaded.')
    } catch (error) {
      exportMessage(controller.signal.aborted ? 'MP4 export canceled. Your original is unchanged.'
        : error?.name === 'SocialFormatError' ? error.message
        : 'Could not make an MP4 in this browser. Try current Edge or Chrome, or download the original.')
    } finally {
      if (controller.signal.aborted) exportMessage('MP4 export canceled. Your original is unchanged.')
      activeExport = null
      if (exportCancel) exportCancel.hidden = true
    }
  }
  function render() {
    for (const url of urls) URL.revokeObjectURL(url)
    urls.clear()
    list.replaceChildren()
    latestList?.replaceChildren?.()
    if (latestPanel) latestPanel.hidden = !latestTake
    if (!records.size) {
      const empty = document.createElement('p')
      empty.className = 'empty-state'
      empty.textContent = 'No older takes saved in this browser.'
      list.append(empty)
    }
    if (latestTake && latestList) latestList.append(recordingCard(latestTake, true))
    for (const record of [...records.values()].sort((a,b) => b.created-a.created)) list.append(recordingCard(record,false))
  }
  function recordingCard(record, latest) {
    const card = document.createElement('article')
    card.className = 'recording-card'
    const label = document.createElement('strong')
    label.textContent = record.name
    const info = document.createElement('p')
    info.textContent = new Date(record.created).toLocaleString() + ' · ' + recordingTime(record.duration)
      + (latest ? ' · Replay until the next take' : ' · Saved in this browser')
    const isVideo = record.kind === 'video' || record.blob.type.startsWith('video/')
    const audio = document.createElement(isVideo ? 'video' : 'audio')
    if (isVideo) audio.playsInline = true
    const url = URL.createObjectURL(record.blob)
    urls.add(url)
    audio.controls = true
    audio.volume = practiceVolume(playback?.value ?? 100, 100)
    audio.preload = 'none'
    audio.src = url
    audio.addEventListener('play', () => {
      for (const other of players()) if (other !== audio) other.pause()
    })
    const actions = document.createElement('div')
    actions.className = 'mini-actions'
    const download = document.createElement('button')
    download.textContent = latest ? 'Download again' : isVideo ? 'Download video' : 'Download audio'
    download.onclick = () => {
      status.textContent = downloadOriginal(record)
        ? 'Download requested. Check your browser’s Downloads.'
        : 'Could not start the download. This take is still here.'
    }
    actions.append(download)
    if (isVideo) {
      const social = document.createElement('button')
      social.textContent = 'Download MP4 for sharing'
      social.onclick = () => downloadSocialVideo(record)
      actions.append(social)
    }
    if (!latest) {
      const remove = document.createElement('button')
      remove.textContent = 'Delete'
      remove.onclick = () => confirmAction('Delete this recording?', record.name + ' will be removed from Laughrina. Downloaded files will not be deleted.', async () => {
        try {
          await recordingTransaction('readwrite', store => store.delete(record.id))
          records.delete(record.id)
          render()
          notifyStudio('Recording deleted from Laughrina.')
        } catch { notifyStudio('Could not delete recording. Try again.') }
      })
      actions.append(remove)
    }
    card.append(label,info,audio,actions)
    return card
  }
  function resetControls(message) {
    start.disabled = !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined'
    stop.disabled = true
    name.disabled = false
    if (micChoice) micChoice.disabled = false
    mode.disabled = false
    status.textContent = message
    if (remaining) remaining.hidden = true
    timerControls()
    cameraControls()
  }
  function release(s, restorePreview = false) {
    clearInterval(s.timer)
    if(s.guestRecording){
      guestCall?.recordStopped()
      tracksOff(s.stageStream);tracksOff(s.processedAudio)
      try{s.context?.close()?.catch?.(()=>{})}catch{ /* Already closed. */ }
      s.context=null
      cameraStatus.textContent=guestCall?.isOpen()?'Guest room open · not recording':'Guest room ended'
      return
    }
    const previous = s.reusedCamera
    const keep = restorePreview && previous?.getVideoTracks?.().some(track => track.readyState !== 'ended')
    const retained = new Set(keep ? previous.getTracks() : [])
    const media = [...new Set([s.stream,s.capture,previous,s.processedAudio,s.stageStream])]
    for (const track of new Set(media.flatMap(source => source?.getTracks() || []))) {
      if (!retained.has(track)) track.stop()
    }
    try { s.context?.close()?.catch?.(() => {}) } catch { /* Already closed. */ }
    s.context = null
    if (keep) {
      previewStream = previous
      showCamera(previous)
      cameraStatus.textContent = 'Webcam on · microphone off · not recording'
    } else {
      if (preview.srcObject === s.stream || preview.srcObject === previous) showCamera(null)
      cameraStatus.textContent = 'Camera off. Microphone off.'
    }
  }
  function stopRecording(reason = '') {
    const s = session
    if (!s || s.stopping) return
    s.stopping = true
    s.reason = reason
    stop.disabled = true
    status.textContent = 'Stopping recording…'
    if (s.recorder && s.recorder.state !== 'inactive') {
      try {
        s.recorder.stop()
        if(s.guestRecording)guestCall?.recordStopped()
      } catch {
        release(s); session = null; resetControls('Unable to finish the recording.')
      }
    } else if (!s.recorder) {
      release(s); session = null; resetControls('Recording permission request canceled.')
    }
  }
  async function finish(s) {
    if (s.finished || session !== s) return
    s.finished = true
    release(s)
    if (session !== s) return
    const duration = Date.now()-s.started
    elapsed.textContent = recordingTime(duration)
    const blob = new Blob(s.chunks, { type:s.recorder.mimeType || s.chunks[0]?.type || '' })
    if (!blob.size) {
      session = null; resetControls((s.reason ? s.reason + ' · ' : '') + 'No media was captured. Try a short new take.'); return
    }
    const record = { id:crypto.randomUUID?.() || Date.now()+'-'+Math.random(), name:s.name,
      created:s.started, duration, blob, kind:s.video ? 'video' : 'audio' }
    latestTake = record
    session = null
    render()
    const requested = downloadOriginal(record)
    resetControls((s.reason ? s.reason + ' · ' : '') + (requested
      ? 'Download requested. Check your browser’s Downloads.'
      : 'Download did not start. Use Download again before closing.'))
  }
  start.onclick = async () => {
    if (session || !devicesAvailable() || typeof MediaRecorder === 'undefined') return
    const guestRecording=guestStage()
    const pair=guestRecording ? guestCall?.recordInputs() : null
    if(guestRecording&&(!pair||!AudioEngine||!previewStream||guestVideo?.readyState<2)){
      status.textContent='Wait until you can see your guest and they have approved this take.'
      return
    }
    if (activeExport) {status.textContent = 'Finish or cancel the MP4 export before recording.';return}
    if (latestTake && !latestTake.downloadRequested) {status.textContent = 'Download your last take before recording another.';return}
    for (const audio of players()) audio.pause()
    const video = guestRecording || mode.value === 'video' || mode.value === 'silent'
    const microphone = guestRecording || mode.value !== 'silent'
    if ((video && blocked('camera')) || (microphone && blocked('microphone'))) {
      showStandalone()
      status.textContent = embedded ? 'This preview blocks a recording input. Open Studio in its own tab.' : 'This page blocks a recording input. Check camera and microphone permissions.'
      return
    }
    // If preview already owns the webcam, request just the mic without reopening the camera.
    const reusedCamera = video && globalThis.MediaStream
      && previewStream?.getVideoTracks?.().some(track => track.readyState !== 'ended') ? previewStream : null
    if (!guestRecording) { if(reusedCamera)previewStream=null;else stopPreview() }
    const s = { chunks:[], bytes:0, name:recordingName(name.value), stopping:false, video, microphone,reusedCamera,guestRecording,
      autoStopMs:limitMinutes * 60000 }
    session = s
    timerControls()
    start.disabled = true; stop.disabled = false; name.disabled = true; mode.disabled = true
    if (micChoice) micChoice.disabled = true
    cameraControls()
    elapsed.textContent = '0:00'
    status.textContent = guestRecording ? 'Mixing both microphones…' : reusedCamera && !microphone ? 'Starting video recording…'
      : 'Waiting for ' + (reusedCamera ? 'microphone' : video ? (microphone ? 'camera and microphone' : 'camera') : 'microphone') + ' permission…'
    try {
      // Wake Web Audio within the recording click. Never route the mic to the speakers.
      if (microphone && AudioEngine && gain) {
        try {
          s.context = new AudioEngine()
          if(guestRecording)await s.context.resume()
          else s.context.resume()?.catch?.(() => {})
        } catch (error) { if(guestRecording)throw error /* Solo can use the system microphone level. */ }
      }
      const audio = microphone && micChoice?.value ? {deviceId:{exact:micChoice.value}} : microphone
      const capture = guestRecording || (reusedCamera && !microphone) ? null
        : await navigator.mediaDevices.getUserMedia({ audio, video:video && !reusedCamera ? cameraConstraints : false })
      if (session !== s || s.stopping) { tracksOff(capture); return }
      s.capture = capture
      practiceSetMicrophone(capture,hostMicMuted)
      const stream = reusedCamera
        ? (capture ? new MediaStream([...reusedCamera.getVideoTracks(),...capture.getAudioTracks()]) : reusedCamera)
        : capture
      s.stream = stream
      if (video && stream.getVideoTracks && !stream.getVideoTracks().some(track => track.readyState !== 'ended'))
        throw new DOMException('The webcam stopped before recording started.','NotReadableError')
      if (video && !guestRecording) showCamera(reusedCamera || stream)
      const mimeType = recordingMime(MediaRecorder, video, microphone)
      const options = {...(mimeType ? {mimeType} : {}), ...(video ? {videoBitsPerSecond:1500000} : {})}
      let input = stream
      if(guestRecording){
        // Mix the two existing call microphones; don't reopen devices, and never feed back into the speakers.
        if(s.context?.state!=='running'||guestCall.recordInputs()?.remote!==pair.remote)throw Error('Guest permission or audio changed.')
        const output=s.context.createMediaStreamDestination()
        s.processedAudio=output.stream
        const hostAudio=s.context.createMediaStreamSource(new MediaStream([pair.local]))
        const guestAudio=s.context.createMediaStreamSource(new MediaStream([pair.remote]))
        const hostGain=s.context.createGain(), guestGain=s.context.createGain()
        hostGain.gain.value=practiceVolume(gain?.value,150)*.70
        guestGain.gain.value=.70
        hostAudio.connect(hostGain);guestAudio.connect(guestGain)
        hostGain.connect(output);guestGain.connect(output)
        s.gainNode={gain:{set value(value){hostGain.gain.value=value*.70}}}
        input=new MediaStream([...stream.getVideoTracks(),...output.stream.getAudioTracks()])
      } else if (microphone && s.context?.state === 'running' && stream.getAudioTracks?.().length && globalThis.MediaStream) {
        try {
          const output = s.context.createMediaStreamDestination()
          s.processedAudio = output.stream
          const source = s.context.createMediaStreamSource(stream)
          const level = s.context.createGain()
          level.gain.value = practiceVolume(gain.value, 150)
          source.connect(level); level.connect(output)
          input = new MediaStream([...stream.getVideoTracks(), ...output.stream.getAudioTracks()])
          s.gainNode = level
        } catch { /* Keep recording at the system level if mixing is unavailable. */ }
      }
      const layout=activeStage()
      if (video && stageSupported && (layout==='plain'||Object.hasOwn(PRACTICE_STAGE_LABELS,layout))) {
        try {
          s.stageStream = stageCanvas.captureStream(24)
          const canvasTrack = s.stageStream.getVideoTracks()[0]
          if (!canvasTrack) throw Error('No stage video track')
          input = new MediaStream([canvasTrack,...input.getAudioTracks()])
          s.stageOn = PRACTICE_STAGE_LABELS[layout]||''
        } catch {
          tracksOff(s.stageStream)
          s.stageStream = null
          if(guestRecording)throw Error('Guest stage video unavailable.')
          showCamera(reusedCamera || stream, true)
          s.plainFallback = true
          s.stageFallback = layout!=='plain'||cameraZoom>1
          syncCameraZoom()
        }
      }
      try { s.recorder = new MediaRecorder(input, options) } catch (error) {
        if (error?.name !== 'NotSupportedError' || !Object.keys(options).length) throw error
        s.recorder = new MediaRecorder(input)
      }
      if (microphone) void refreshMicrophones()
      for (const track of stream.getTracks()) track.addEventListener?.('ended', () => {
        if (session === s) stopRecording('Input disconnected')
      })
      s.recorder.ondataavailable = e => {
        if (e.data.size) { s.chunks.push(e.data); s.bytes += e.data.size }
        if (s.bytes >= RECORDING_MAX_BYTES) stopRecording('Size limit reached')
      }
      s.recorder.onstop = () => finish(s)
      s.recorder.onerror = () => stopRecording('Recorder stopped after an error')
      s.started = Date.now()
      if(guestRecording&&(!s.stageStream||!guestCall.recordStarted()))throw Error('The guest did not approve this take.')
      s.recorder.start(1000)
      const inputs = guestRecording ? 'both cameras and microphones on' : video ? (microphone ? 'webcam and microphone on' : 'webcam on · microphone off') : 'microphone on'
      status.textContent = '● Recording — ' + inputs + (microphone && !s.gainNode ? ' · system mic volume' : '')
        + (s.stageOn ? ' · '+s.stageOn : s.stageFallback ? ' · Stage unavailable, recording camera only' : '')
      cameraStatus.textContent = inputs+(hostMicMuted && microphone?' · your mic muted':'')
      const tick = () => {
        const ms = Date.now()-s.started
        elapsed.textContent = recordingTime(ms)
        if (remaining && s.autoStopMs) {
          remaining.hidden = false
          remaining.textContent = recordingTime(Math.ceil(Math.max(0,s.autoStopMs-ms)/1000)*1000) + ' left'
        }
        if (s.autoStopMs && ms >= s.autoStopMs) stopRecording('Timer finished')
        else if (ms >= RECORDING_MAX_MS) stopRecording('10-minute limit reached')
      }
      tick()
      s.timer = setInterval(tick,250)
      if (document.hidden) onRecorderVisibility()
    } catch (error) {
      if (session === s) {
        release(s,true)
        session = null
        if(guestRecording){resetControls('Public Roast Battle could not record both people. Check your call, then ask again.');return}
        showStandalone()
        resetControls(practiceMediaFailure(error, reusedCamera && !s.capture && microphone ? 'Microphone'
          : video ? (microphone ? 'Camera or microphone' : 'Camera') : 'Microphone'))
      }
    }
  }
  stop.onclick = () => stopRecording()
  function leave(reason) {
    if (session) {
      const wasGuest=session.guestRecording
      stopRecording(reason)
      if(wasGuest)stopPreview()
    }else stopPreview()
    for (const media of players()) media.pause()
  }
  window.addEventListener('practice-away', () => leave('Left Practice Stage'))
  window.addEventListener('studio-away', () => leave('Left studio'))
  function onRecorderVisibility() {
    clearTimeout(hiddenTimer)
    hiddenTimer = undefined
    // Browser or Windows permission prompts can briefly hide the tab.
    // The host must be able to switch to Messenger without ending the invite.
    if (!document.hidden || (guestCall?.isOpen()&&!session?.guestRecording) || previewPending || (session && !session.recorder)) return
    hiddenTimer = setTimeout(() => {
      if(!document.hidden||previewPending)return
      if(session?.guestRecording)stopRecording('Studio tab hidden')
      else if(!guestCall?.isOpen()&&(!session||session.recorder))leave('Page hidden')
    },1800)
  }
  document.addEventListener?.('visibilitychange', onRecorderVisibility)
  window.addEventListener('beforeunload', e => {
    if (activeExport || session || (latestTake && !latestTake.downloadRequested)) { e.preventDefault(); e.returnValue = '' }
  })
  window.addEventListener('pagehide', () => { cancelSocialExport(); if (session) release(session); stopPreview() })
  resetControls(!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined'
    ? 'Media recording is unavailable on this device.' : 'Camera and microphone off')
  if (!devicesAvailable() || blocked('camera') || blocked('microphone')) showStandalone()
  if (!devicesAvailable()) cameraStatus.textContent = embedded
    ? 'Camera access is unavailable in this preview. Open Studio in its own tab.'
    : 'Camera access is unavailable here. Open Studio in a current browser using HTTPS.'
  render()
  recordingTransaction('readonly', store=>store.getAll()).then(saved => {
    for (const record of saved) if (record.blob instanceof Blob && !records.has(record.id)) records.set(record.id,record)
    render()
  }).catch(() => { if (!session && !latestTake) status.textContent = 'Older browser recordings are unavailable. New takes still download.' })
}
if (typeof document !== 'undefined') initPracticeRecorder()
