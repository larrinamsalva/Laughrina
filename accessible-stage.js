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
function bindAccessibleStage(){
  const script=$('#captionScript'), line=$('#captionLine'), position=$('#captionPosition')
  const reaction=$('#captionReaction'), voice=$('#captionVoice'), speak=$('#captionSpeak')
  const stop=$('#captionStopVoice'), voiceStatus=$('#captionVoiceStatus')
  const previous=$('#captionPrev'), next=$('#captionNext'), restart=$('#captionRestart')
  const synthesis=window.speechSynthesis
  let lines=[],index=0,voices=[],utterance=null,voiceGeneration=0
  function sayEvent(value){window.dispatchEvent(new CustomEvent('caption-speaking',{detail:value}))}
  function stopSpeech(message='Caption-only mode is ready.') {
    voiceGeneration++
    if(utterance){utterance=null;try{synthesis?.cancel()}catch{}}
    stop.disabled=true
    voiceStatus.textContent=message
    sayEvent(false)
  }
  function display(){
    line.textContent=lines[index]||'Your caption will appear here.'
    position.textContent=lines.length?(index+1)+' / '+lines.length:'0 / 0'
    previous.disabled=!lines.length||index===0
    next.disabled=!lines.length||index===lines.length-1
    restart.disabled=!lines.length
    speak.disabled=!lines.length||!voices.length||typeof SpeechSynthesisUtterance==='undefined'
  }
  function move(step){
    stopSpeech()
    index=nextCaptionIndex(index,step,lines.length)
    display()
  }
  function populateVoices(){
    const selected=voice.value
    try{voices=localCaptionVoices(synthesis?.getVoices())}catch{voices=[]}
    voice.replaceChildren()
    if(!voices.length){
      const option=document.createElement('option');option.textContent='No local voice available';option.value='';voice.append(option)
    }else for(const [i,v] of voices.entries()){
      const option=document.createElement('option');option.value=String(i);option.textContent=v.name+' ('+v.lang+')';voice.append(option)
    }
    if(selected&&voices[Number(selected)])voice.value=selected
    voice.disabled=!voices.length
    if(!utterance)voiceStatus.textContent=voices.length?'Choose a local voice, then press Speak current caption.':'No on-device voice is available. Captions still work.'
    display()
  }
  $('#captionUseJoke').onclick=()=>{script.value=captionFromJoke(currentJoke);script.focus()}
  $('#captionUseSet').onclick=()=>{
    if(!workingSet.length){notifyStudio('Add jokes to a rehearsal set first.');return}
    script.value=captionFromSet(workingSet);script.focus()
  }
  $('#captionPresent').onclick=()=>{
    stopSpeech()
    lines=captionLines(script.value);index=0;reaction.textContent=''
    display()
    line.focus({preventScroll:true})
  }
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
  speak.onclick=()=>{
    const local=voices[Number(voice.value)]
    if(!local||local.localService!==true||!lines[index]||!synthesis)return
    stopSpeech()
    const id=voiceGeneration
    try{
      const spoken=new SpeechSynthesisUtterance(lines[index])
      spoken.voice=local;spoken.lang=local.lang;spoken.rate=.94
      utterance=spoken
      spoken.onstart=()=>{if(id===voiceGeneration){voiceStatus.textContent='Speaking current caption…';sayEvent(true)}}
      spoken.onend=()=>{if(id===voiceGeneration){utterance=null;stop.disabled=true;voiceStatus.textContent='Caption finished.';sayEvent(false)}}
      spoken.onerror=()=>{if(id===voiceGeneration){utterance=null;stop.disabled=true;voiceStatus.textContent='Voice unavailable. Captions still work.';sayEvent(false)}}
      stop.disabled=false
      voiceStatus.textContent='Starting local voice…'
      synthesis.speak(spoken)
    }catch{stopSpeech('Voice unavailable. Captions still work.')}
  }
  stop.onclick=()=>stopSpeech()
  synthesis?.addEventListener?.('voiceschanged',populateVoices)
  for(const event of ['practice-away','studio-away','pagehide'])window.addEventListener(event,()=>stopSpeech())
  $('#accessibleStageOptions').addEventListener('toggle',event=>{
    if(!event.target.open)stopSpeech()
    window.dispatchEvent(new Event('caption-stage-refresh'))
  })
  populateVoices()
}
if(typeof document!=='undefined')bindAccessibleStage()
