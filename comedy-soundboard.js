const FX_RATE = 22050
const FX_DURATIONS = {applause:2.1,crickets:2.4,boo:1.6,drum:1.6,fart:0.85,wah:1.65,rimshot:0.55}
function synthComedyEffect(effect) {
  const duration = FX_DURATIONS[effect]
  if (!duration) return null
  const data = new Float32Array(Math.round(FX_RATE*duration))
  let seed = 48271, low = 0
  const sine = (f,t) => Math.sin(2*Math.PI*f*t)
  const decay = (t,k) => Math.exp(-Math.max(0,t)*k)
  for (let i=0;i<data.length;i++) {
    const t=i/FX_RATE
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const noise=seed/2147483648-1
    low=low*.82+noise*.18
    let x=0
    if(effect==='applause'){
      const claps=[.063,.091,.117,.143,.179,.223,.263]
      for(let j=0;j<claps.length;j++){
        const u=(t+j*.019)%claps[j]
        x+=(noise*.75+low*.25)*decay(u,65)/claps.length
      }
      x*=Math.min(1,t*12)*Math.min(1,(duration-t)*4)*1.5
    } else if(effect==='crickets'){
      const u=t%.39
      const chirp=u<.13?Math.pow(Math.max(0,Math.sin(2*Math.PI*25*u)),2)*Math.sin(Math.PI*u/.13):0
      x=.42*chirp*(sine(3860,t)+.3*sine(4220,t))
    } else if(effect==='boo'){
      const f=114-24*t/duration
      x=(sine(f,t)+.38*sine(f*2,t)+.24*sine(f*3,t)+.15*sine(f*5,t))*.32
      x*=Math.min(1,t*7)*Math.min(1,(duration-t)*4)*(.86+.14*sine(5,t))
    } else if(effect==='drum'){
      const hit=t%.08
      x=(noise*.68+low*.32)*decay(hit,45)*(.45+.4*t/duration)
      if(t>1.28)x+=(noise*.18+sine(190,t)*.14)*decay(t-1.28,12)
    } else if(effect==='fart'){
      const phase=2*Math.PI*(91*t-28*t*t)
      x=(Math.sin(phase)+.43*Math.sin(2*phase)+.23*Math.sin(3*phase)+low*.4)*.45
      x*=Math.min(1,t*35)*Math.max(0,1-t/duration)*(.7+.3*sine(15,t))
    } else if(effect==='wah'){
      const note=Math.min(3,Math.floor(t/.4)),u=t-note*.4,f=[392,370,349,261][note]
      x=(sine(f,t)+.42*sine(2*f,t)+.24*sine(3*f,t))*.35
      x*=Math.min(1,u*25)*decay(u,note===3?5:9)
    } else if(effect==='rimshot'){
      x=(noise*.62+sine(175,t)*.36)*decay(t,20)
      if(t>.09)x+=(noise*.35+sine(3450,t)*.14)*decay(t-.09,13)
    }
    data[i]=Math.max(-.85,Math.min(.85,x*Math.min(1,(duration-t)*45)))
  }
  return data
}
async function comedyEffectSamples(effect,invoke) {
  if (typeof invoke==='function') {
    try {
      const pcm = await invoke('render_comedy_fx',{effect})
      const expected=Math.round(FX_RATE*FX_DURATIONS[effect])
      if(Array.isArray(pcm)&&pcm.length===expected&&pcm.every(v=>Number.isInteger(v)&&v>=-32768&&v<=32767))
        return {data:Float32Array.from(pcm,v=>v/32768),engine:'Rust audio'}
    }catch{}
  }
  return {data:synthComedyEffect(effect),engine:'Local audio'}
}
const CUSTOM_FX_LIMIT=30, CUSTOM_FX_BYTES=15*1024*1024, CUSTOM_FX_SECONDS=60
function customFxName(value){return String(value||'').trim().slice(0,80)||'Custom sound'}
function customFxFileError(file){
  if(!file||!file.size)return 'Choose a non-empty audio file.'
  if(file.size>CUSTOM_FX_BYTES)return 'The file is larger than 15 MB.'
  if(!String(file.type).startsWith('audio/')&&!/\.(mp3|wav|ogg|m4a|aac|webm|flac)$/i.test(file.name||''))return 'Choose an audio file.'
  return ''
}
function customFxDurationError(seconds){return !Number.isFinite(seconds)||seconds<=0||seconds>CUSTOM_FX_SECONDS?'Sound must be 60 seconds or shorter.':''}
let customFxDbPromise
function customFxDb(){
  if(!customFxDbPromise)customFxDbPromise=new Promise((resolve,reject)=>{
    const request=indexedDB.open('laughrina-custom-fx-v1',1)
    request.onupgradeneeded=()=>request.result.createObjectStore('sounds',{keyPath:'id'})
    request.onsuccess=()=>resolve(request.result)
    request.onerror=()=>reject(request.error)
    request.onblocked=()=>reject(Error('Sound storage blocked'))
  }).catch(error=>{customFxDbPromise=undefined;throw error})
  return customFxDbPromise
}
async function customFxTransaction(mode,operation){
  const db=await customFxDb()
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('sounds',mode),request=operation(tx.objectStore('sounds'))
    tx.oncomplete=()=>resolve(request.result)
    tx.onabort=tx.onerror=()=>reject(tx.error||request.error||Error('Sound storage failed'))
  })
}
function initCustomFxLibrary({play,stop,decode}){
  const files=$('#customFxFiles'),add=$('#customFxAdd'),list=$('#customFxList'),status=$('#customFxStatus')
  const sounds=new Map()
  let busy=true
  function setBusy(value){busy=value;add.disabled=value;files.disabled=value;for(const button of list.querySelectorAll('button,input'))button.disabled=value}
  function button(label,action){
    const el=document.createElement('button');el.type='button';el.className='secondary-button';el.textContent=label;el.onclick=action;return el
  }
  async function validate(file){
    const error=customFxFileError(file);if(error)throw Error(error)
    let buffer
    try{buffer=await decode(file)}catch{throw Error('This audio format could not be decoded on this device.')}
    const durationError=customFxDurationError(buffer.duration);if(durationError)throw Error(durationError)
    return buffer.duration
  }
  function render(){
    list.replaceChildren()
    if(!sounds.size){const empty=document.createElement('p');empty.className='empty-state';empty.textContent='No custom sounds yet.';list.append(empty)}
    for(const sound of sounds.values()){
      const card=document.createElement('article');card.className='custom-fx-card'
      const nameLabel=document.createElement('label');nameLabel.textContent='Sound name'
      const name=document.createElement('input');name.maxLength=80;name.value=sound.name;nameLabel.append(name)
      const actions=document.createElement('div');actions.className='button-row'
      const replacement=document.createElement('input');replacement.type='file';replacement.accept=files.accept;replacement.hidden=true
      const saveName=button('Save name',()=>change(async()=>{
        const updated={...sound,name:customFxName(name.value)};await customFxTransaction('readwrite',store=>store.put(updated));sounds.set(sound.id,updated);return 'Name saved.'
      }))
      replacement.onchange=()=>{const file=replacement.files[0];if(file)change(async()=>{
        const duration=await validate(file)
        const updated={...sound,blob:file,filename:file.name,duration};await customFxTransaction('readwrite',store=>store.put(updated));stop();sounds.set(sound.id,updated);return 'Sound replaced.'
      });replacement.value=''}
      actions.append(button('▶ Play',()=>play(sound)),saveName,button('Replace',()=>replacement.click()),button('Download',()=>{
        const url=URL.createObjectURL(sound.blob);const link=document.createElement('a');link.href=url;link.download=sound.filename||'custom-sound';link.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
      }),button('Delete',()=>{if(confirm('Delete this custom sound?'))change(async()=>{
        await customFxTransaction('readwrite',store=>store.delete(sound.id));stop();sounds.delete(sound.id);return 'Sound deleted.'
      })}))
      const duration=document.createElement('p');duration.className='muted';duration.textContent=Math.ceil(sound.duration)+' sec · '+sound.filename
      card.append(nameLabel,duration,actions,replacement);list.append(card)
    }
  }
  async function change(operation){
    if(busy)return
    setBusy(true)
    try{status.textContent=await operation();render()}catch(error){status.textContent=error.message||'Could not save your sounds.'}
    finally{setBusy(false)}
  }
  add.onclick=()=>{
    const chosen=[...files.files];if(!chosen.length){status.textContent='Choose audio files first.';return}
    change(async()=>{
      let saved=0;const errors=[]
      for(const file of chosen){
        if(sounds.size>=CUSTOM_FX_LIMIT){errors.push('Library limit reached.');break}
        try{
          const duration=await validate(file)
          const sound={id:crypto.randomUUID(),name:customFxName(file.name.replace(/\.[^.]+$/,'')),filename:file.name,blob:file,duration}
          await customFxTransaction('readwrite',store=>store.put(sound));sounds.set(sound.id,sound);saved++
        }catch(error){errors.push(file.name+': '+(error.message||'Could not save.'))}
      }
      files.value=''
      return saved+' sound(s) added.'+(errors.length?' '+errors.join(' '):'')
    })
  }
  setBusy(true)
  customFxTransaction('readonly',store=>store.getAll()).then(items=>{
    for(const item of items)sounds.set(item.id,item)
    render();status.textContent='Your sounds are ready.';setBusy(false)
  }).catch(()=>{status.textContent='Local sound storage is unavailable on this device.'})
}
function bindComedySoundboard(){
  const pads=[...document.querySelectorAll('[data-fx]')],volume=$('#fxVolume'),status=$('#fxStatus')
  let context=null,gain=null,source=null,generation=0,laugh=null
  const setPressed=button=>pads.forEach(p=>p.setAttribute('aria-pressed',String(p===button)))
  const stop=()=>{
    generation++
    if(source){try{source.stop()}catch{};source.disconnect();source=null}
    setPressed(null)
    status.textContent='Ready'
  }
  volume.oninput=()=>{if(gain)gain.gain.value=Number(volume.value)/100*.7}
  async function readyContext(){
    const AudioClass=window.AudioContext||window.webkitAudioContext
    if(!AudioClass)throw Error('Audio unavailable')
    if(!context){context=new AudioClass();gain=context.createGain();gain.connect(context.destination)}
    await context.resume()
    gain.gain.value=Number(volume.value)/100*.7
    return context
  }
  async function playCustom(sound){
    stop();const id=generation
    status.textContent='Playing '+sound.name+'…'
    try{
      const ctx=await readyContext()
      const buffer=await ctx.decodeAudioData(await sound.blob.arrayBuffer())
      if(id!==generation)return
      const playing=ctx.createBufferSource();source=playing;playing.buffer=buffer;playing.connect(gain)
      playing.onended=()=>{if(source===playing){playing.disconnect();source=null;status.textContent='Ready · Custom sound'}}
      playing.start();status.textContent=sound.name+' · Custom sound'
    }catch{if(id===generation){stop();status.textContent='Could not play this sound.'}}
  }
  $('#fxStop').onclick=stop
  const panel=$('#fxPanel')
  panel?.addEventListener('toggle',()=>{if(!panel.open)stop()})
  initCustomFxLibrary({play:playCustom,stop,decode:async file=>(await readyContext()).decodeAudioData(await file.arrayBuffer())})
  for(const pad of pads)pad.onclick=async()=>{
    stop()
    const id=generation
    const effect=pad.dataset.fx
    setPressed(pad)
    status.textContent='Playing '+pad.textContent.trim()+'…'
    try{
      const AudioClass=window.AudioContext||window.webkitAudioContext
      if(!AudioClass)throw Error('Audio unavailable')
      if(!context){context=new AudioClass();gain=context.createGain();gain.connect(context.destination)}
      await context.resume()
      if(id!==generation)return
      gain.gain.value=Number(volume.value)/100*.7
      let buffer
      let engine='Local laugh clip'
      if(effect==='laugh'){
        if(!laugh){const response=await fetch('./voice/laughrina.mp3');if(!response.ok)throw Error('Laugh unavailable')
          laugh=await context.decodeAudioData(await response.arrayBuffer())}
        buffer=laugh
      }else{
        const result=await comedyEffectSamples(effect,window.__TAURI__?.core?.invoke)
        if(!result.data)throw Error('Unknown effect')
        buffer=context.createBuffer(1,result.data.length,FX_RATE)
        buffer.copyToChannel(result.data,0)
        engine=result.engine
      }
      if(id!==generation)return
      const playing=context.createBufferSource()
      source=playing
      playing.buffer=buffer
      playing.connect(gain)
      playing.onended=()=>{if(source===playing){playing.disconnect();source=null;setPressed(null);status.textContent='Ready · '+engine}}
      playing.start()
      status.textContent=pad.textContent.trim()+' · '+engine
    }catch{if(id===generation){stop();status.textContent='Could not play the sound. Try again.'}}
  }
  window.addEventListener('practice-away',stop)
  window.addEventListener('studio-away',stop)
  window.addEventListener('pagehide',stop)
}
if(typeof document!=='undefined')bindComedySoundboard()
