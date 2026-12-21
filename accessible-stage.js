// A caption-first performance stage. Speech is optional, explicit and on-device only.
function captionLines(value) {
  return String(value??'').slice(0,12000).split(/\r?\n/).map(s=>s.trim()).filter(Boolean)
}
function nextCaptionIndex(index,step,count) {
  return count ? Math.max(0,Math.min(count-1,index+step)) : 0
}
function localCaptionVoices(voices) {
  return Array.from(voices||[]).filter(v=>v.localService===true)
}
function captionFromJoke(joke) {
  return [joke?.text,joke?.tag].filter(Boolean).join('\n')
}
function captionFromSet(set) {
  return set.flatMap(j=>[j.observation,j.setup,j.punchline].filter(Boolean)).join('\n')
}
// Keep native speech requests small. A long line remains one visible caption.
function captionSpeechChunks(text,max=180) {
  const chunks=[]
  let pending=String(text).trim()
  while(pending.length>max){
    let end=pending.lastIndexOf(' ',max)
    if(end<max/3)end=max
    chunks.push(pending.slice(0,end));pending=pending.slice(end).trimStart()
  }
  if(pending)chunks.push(pending)
  return chunks
}
function validCaptionRoutines(value) {
  const bounded=(n,lo,hi)=>typeof n==='number'&&Number.isFinite(n)&&n>=lo&&n<=hi
  const str=(s,max)=>typeof s==='string'&&s.length<=max
  return Array.isArray(value)&&value.length<=100&&new Set(value.map(r=>r?.name)).size===value.length&&value.every(r=>
    r&&str(r.name,80)&&r.name.trim()&&str(r.script,12000)&&captionLines(r.script).length&&r.settings&&
    str(r.settings.voice,500)&&['spoken','silent'].includes(r.settings.mode)&&
    bounded(r.settings.rate,.5,1.5)&&bounded(r.settings.pitch,.5,1.5)&&bounded(r.settings.volume,0,100)&&
    bounded(r.settings.gap,0,5)&&['normal','larger','largest'].includes(r.settings.size)&&
    typeof r.settings.contrast==='boolean'&&typeof r.settings.still==='boolean')
}
function bindAccessibleStage(){
  const script=$('#captionScript'),line=$('#captionLine'),position=$('#captionPosition')
  const reaction=$('#captionReaction'),voice=$('#captionVoice'),speak=$('#captionSpeak')
  const stop=$('#captionStopVoice'),voiceStatus=$('#captionVoiceStatus')
  const previous=$('#captionPrev'),next=$('#captionNext'),restart=$('#captionRestart')
  const play=$('#captionPlayRoutine'),pause=$('#captionPauseRoutine'),replay=$('#captionReplayRoutine')
  const mode=$('#captionMode'),rate=$('#captionRate'),pitch=$('#captionPitch'),volume=$('#captionVolume'),gap=$('#captionGap')
  const routineName=$('#captionRoutineName'),saved=$('#captionSavedRoutine'),routineStatus=$('#captionRoutineStatus')
  const open=$('#captionOpenRoutine'),remove=$('#captionDeleteRoutine')
  const synthesis=window.speechSynthesis
  const raw=load('laughrina-caption-routines',[])
  let routines=validCaptionRoutines(raw)?raw:[],lines=[],index=0,voices=[],utterance=null,voiceGeneration=0
  let phase='idle',timer=null,automatic=false,preferredVoice=''
  const voiceKey=v=>String(v?.voiceURI||v?.name||'')+'|'+String(v?.lang||'')
  const localVoice=()=>voice.value===''?null:voices[Number(voice.value)]
  const number=(el,fallback,lo,hi)=>{
    const n=el.value===''?fallback:Number(el.value)
    return Number.isFinite(n)?Math.max(lo,Math.min(hi,n)):fallback
  }
  const currentSettings=()=>({
    voice:localVoice()?voiceKey(localVoice()):preferredVoice,mode:mode.value==='silent'?'silent':'spoken',
    rate:number(rate,.94,.5,1.5),pitch:number(pitch,1,.5,1.5),volume:number(volume,100,0,100),
    gap:number(gap,1.5,0,5),size:$('#captionSize').value||'normal',
    contrast:!!$('#captionContrast').checked,still:!!$('#captionStill').checked
  })
  const canSpeak=()=>Boolean(localVoice()?.localService===true&&synthesis&&typeof SpeechSynthesisUtterance!=='undefined')
  function sayEvent(value){window.dispatchEvent(new CustomEvent('caption-speaking',{detail:value}))}
  function refreshSettings(){
    const s=currentSettings()
    $('#captionRateValue').textContent=s.rate.toFixed(2)+'×'
    $('#captionPitchValue').textContent=s.pitch.toFixed(2)
    $('#captionVolumeValue').textContent=s.volume+'%'
    $('#captionGapValue').textContent=s.gap.toFixed(1)+' s'
  }
  function controls(){
    const busy=phase!=='idle'
    stop.disabled=!busy
    pause.disabled=!busy||(!automatic&&phase!=='paused')
    pause.textContent=phase==='paused'?'Resume':'Pause'
    replay.disabled=!captionLines(script.value).length
    speak.disabled=!lines.length||!canSpeak()||busy
    play.disabled=!captionLines(script.value).length||busy
    voice.disabled=!voices.length||busy
    mode.disabled=busy
    for(const control of [rate,pitch,volume,gap])control.disabled=busy
  }
  function cancelPending(){
    voiceGeneration++
    if(timer!==null){clearTimeout(timer);timer=null}
    if(utterance){utterance=null;try{synthesis?.cancel()}catch{}}
    sayEvent(false)
  }
  function stopSpeech(message='Playback stopped. Captions are still available.'){
    cancelPending();phase='idle';automatic=false;voiceStatus.textContent=message;controls()
  }
  function display(){
    line.textContent=lines[index]||'Your caption will appear here.'
    position.textContent=lines.length?(index+1)+' / '+lines.length:'0 / 0'
    previous.disabled=!lines.length||index===0
    next.disabled=!lines.length||index===lines.length-1
    restart.disabled=!lines.length
    controls()
  }
  function move(step){
    stopSpeech();index=nextCaptionIndex(index,step,lines.length);display()
  }
  function choosePreferred(){
    const ix=voices.findIndex(v=>voiceKey(v)===preferredVoice)
    if(ix>=0)voice.value=String(ix)
    else if(preferredVoice)voice.value=''
    else if(voices.length)voice.value='0'
  }
  function populateVoices(){
    if(localVoice())preferredVoice=voiceKey(localVoice())
    try{voices=localCaptionVoices(synthesis?.getVoices())}catch{voices=[]}
    voice.replaceChildren()
    const empty=document.createElement('option');empty.textContent=voices.length?'Choose an on-device voice':'No local voice available';empty.value='';voice.append(empty)
    for(const [i,v] of voices.entries()){
      const option=document.createElement('option');option.value=String(i);option.textContent=v.name+' ('+v.lang+')';voice.append(option)
    }
    choosePreferred()
    if(phase==='idle')voiceStatus.textContent=voices.length?'Choose a local voice or silent captions, then play.':'No on-device voice is available. Use silent captions.'
    display()
  }
  function prepare(){
    lines=captionLines(script.value);index=0;reaction.textContent='';display()
  }
  function playLine(){
    const id=voiceGeneration,s=currentSettings()
    if(phase!=='playing'||!lines[index])return stopSpeech('No caption to play.')
    const finish=()=>{
      if(id!==voiceGeneration||phase!=='playing')return
      sayEvent(false)
      if(!automatic||index>=lines.length-1){stopSpeech(automatic?'Routine finished. Ready to replay.':'Caption finished.');return}
      voiceStatus.textContent='Pause before next line…'
      timer=setTimeout(()=>{timer=null;if(id!==voiceGeneration||phase!=='playing')return;index++;display();playLine()},s.gap*1000)
    }
    if(automatic&&s.mode==='silent'){
      voiceStatus.textContent='Silent caption '+(index+1)+' of '+lines.length
      // Readable hold: at least 2 seconds, longer for longer lines.
      timer=setTimeout(()=>{timer=null;finish()},Math.max(2000,lines[index].length*70/s.rate))
      return
    }
    const local=localVoice()
    if(!canSpeak())return stopSpeech('No selected on-device voice. Select one or use Silent captions only.')
    const chunks=captionSpeechChunks(lines[index])
    let part=0
    const sayChunk=()=>{
      if(id!==voiceGeneration||phase!=='playing')return
      if(part>=chunks.length){finish();return}
      try{
        const spoken=new SpeechSynthesisUtterance(chunks[part++])
        spoken.voice=local;spoken.lang=local.lang;spoken.rate=s.rate;spoken.pitch=s.pitch;spoken.volume=s.volume/100
        utterance=spoken
        spoken.onstart=()=>{if(id===voiceGeneration&&utterance===spoken){voiceStatus.textContent='Speaking caption '+(index+1)+' of '+lines.length+'…';sayEvent(true)}}
        spoken.onend=()=>{if(id===voiceGeneration&&utterance===spoken){utterance=null;sayChunk()}}
        spoken.onerror=()=>{if(id===voiceGeneration&&utterance===spoken){utterance=null;stopSpeech('Voice unavailable. Captions still work.')}}
        voiceStatus.textContent='Starting local voice…'
        synthesis.speak(spoken)
      }catch{stopSpeech('Voice unavailable. Captions still work.')}
    }
    sayChunk()
  }
  function playRoutine(){
    stopSpeech();prepare()
    if(!lines.length)return stopSpeech('Write at least one line first.')
    if(mode.value!=='silent'&&!canSpeak())return stopSpeech('No selected on-device voice. Select one or use Silent captions only.')
    automatic=true;phase='playing';controls();playLine()
  }
  function pauseRoutine(){
    if(phase==='playing'&&automatic){
      cancelPending();phase='paused';voiceStatus.textContent='Paused. Resume will replay the current line.';controls()
    }else if(phase==='paused'){
      phase='playing';controls();playLine()
    }
  }
  function renderSaved(selected=''){
    saved.replaceChildren()
    const placeholder=document.createElement('option');placeholder.textContent=routines.length?'Choose a saved routine':'No saved routines yet';placeholder.value='';saved.append(placeholder)
    for(const r of routines){
      const opt=document.createElement('option');opt.value=r.name;opt.textContent=r.name;saved.append(opt)
    }
    saved.value=routines.some(r=>r.name===selected)?selected:''
    open.disabled=remove.disabled=!saved.value
  }
  function routineStatusMessage(message){routineStatus.textContent=message}
  function saveRoutine(){
    const name=routineName.value.trim()
    const item={name,script:script.value,settings:currentSettings()}
    if(!name||!captionLines(item.script).length)return routineStatusMessage('Add a routine name and at least one line.')
    const existing=routines.findIndex(r=>r.name===name)
    if(existing<0&&routines.length>=100)return routineStatusMessage('My performances is full (100 routines). Download or remove one first.')
    const nextRoutines=existing<0?[item,...routines]:routines.map((r,i)=>i===existing?item:r)
    if(!validCaptionRoutines(nextRoutines))return routineStatusMessage('Check the name, script and settings.')
    const save=()=>{
      if(!store('laughrina-caption-routines',nextRoutines))return routineStatusMessage('Could not save. Download your script before closing.')
      routines=nextRoutines;renderSaved(name);routineStatusMessage('Saved “'+name+'” on this device.')
    }
    if(existing>=0)confirmAction('Update this routine?', 'Replace the saved script and playback settings for “'+name+'”?',save,'Update')
    else save()
  }
  function restoreRoutine(item){
    stopSpeech()
    routineName.value=item.name;script.value=item.script
    const s=item.settings
    preferredVoice=s.voice;choosePreferred();mode.value=s.mode;rate.value=String(s.rate);pitch.value=String(s.pitch)
    volume.value=String(s.volume);gap.value=String(s.gap);$('#captionSize').value=s.size
    $('#captionContrast').checked=s.contrast;$('#captionStill').checked=s.still
    $('#captionDisplay').dataset.size=s.size
    $('#captionDisplay').classList.toggle('high-contrast',s.contrast)
    window.dispatchEvent(new Event('caption-stage-refresh'))
    prepare();refreshSettings();routineStatusMessage('Opened “'+item.name+'”. Press Play routine when ready.')
    if(s.mode==='spoken'&&!canSpeak())voiceStatus.textContent='Saved voice is unavailable. Choose a local voice or silent playback.'
  }
  $('#captionUseJoke').onclick=()=>{stopSpeech();script.value=captionFromJoke(currentJoke);script.focus();controls()}
  $('#captionUseSet').onclick=()=>{
    if(!workingSet.length){notifyStudio('Add jokes to a rehearsal set first.');return}
    stopSpeech();script.value=captionFromSet(workingSet);script.focus();controls()
  }
  script.oninput=()=>{stopSpeech('Script edited. Play or present to refresh the captions.');lines=[];index=0;display()}
  $('#captionPresent').onclick=()=>{stopSpeech('Caption-only presentation is ready.');prepare();line.focus({preventScroll:true})}
  previous.onclick=()=>move(-1);next.onclick=()=>move(1)
  restart.onclick=()=>{stopSpeech();index=0;display()}
  line.addEventListener('keydown',event=>{
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
      event.preventDefault();move(event.key==='ArrowLeft'?-1:1)
    }
  })
  for(const button of document.querySelectorAll('[data-reaction]')){
    button.onclick=()=>{reaction.textContent=button.dataset.reaction;window.dispatchEvent(new CustomEvent('caption-reaction',{detail:button.dataset.reaction}))}
  }
  $('#captionSize').onchange=event=>{$('#captionDisplay').dataset.size=event.target.value}
  $('#captionContrast').onchange=event=>{$('#captionDisplay').classList.toggle('high-contrast',event.target.checked)}
  $('#captionStill').onchange=()=>window.dispatchEvent(new Event('caption-stage-refresh'))
  voice.onchange=()=>{preferredVoice=localVoice()?voiceKey(localVoice()):'';controls()}
  for(const control of [rate,pitch,volume,gap])control.oninput=refreshSettings
  speak.onclick=()=>{
    if(!canSpeak()||!lines[index])return
    stopSpeech();phase='playing';automatic=false;controls();playLine()
  }
  play.onclick=replay.onclick=playRoutine;pause.onclick=pauseRoutine
  stop.onclick=()=>stopSpeech()
  $('#captionSaveRoutine').onclick=saveRoutine
  saved.onchange=()=>{open.disabled=remove.disabled=!saved.value}
  open.onclick=()=>{const item=routines.find(r=>r.name===saved.value);if(item)restoreRoutine(item)}
  remove.onclick=()=>{
    const name=saved.value
    if(!routines.some(r=>r.name===name))return
    confirmAction('Delete saved routine?','Remove “'+name+'” from My performances? Your current script stays in the editor.',()=>{
      const nextRoutines=routines.filter(r=>r.name!==name)
      if(store('laughrina-caption-routines',nextRoutines)){routines=nextRoutines;renderSaved();routineStatusMessage('Routine removed.')}
    })
  }
  $('#captionDownloadRoutine').onclick=()=>{
    if(!captionLines(script.value).length)return routineStatusMessage('Write at least one line to download.')
    const url=URL.createObjectURL(new Blob([script.value],{type:'text/plain;charset=utf-8'}))
    const anchor=document.createElement('a');anchor.href=url
    anchor.download=(routineName.value.trim().replace(/[^a-z0-9_-]+/gi,'-').slice(0,80)||'Comedy-routine')+'.txt'
    document.body.append(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),15000)
    routineStatusMessage('Script download requested. Use Studio backup to keep voice settings too.')
  }
  synthesis?.addEventListener?.('voiceschanged',populateVoices)
  for(const event of ['practice-away','studio-away','pagehide'])window.addEventListener(event,()=>stopSpeech())
  document.addEventListener?.('visibilitychange',()=>{if(document.hidden)stopSpeech('Playback stopped when the page was hidden.')})
  $('#accessibleStageOptions').addEventListener('toggle',event=>{
    if(!event.target.open)stopSpeech()
    window.dispatchEvent(new Event('caption-stage-refresh'))
  })
  populateVoices();refreshSettings();renderSaved()
}
if(typeof document!=='undefined')bindAccessibleStage()
