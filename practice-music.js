// Use only explicitly chosen files. No upload, conversion, or browser-storage copies.
function practiceMusicFile(file){
  return Boolean(file?.size>0 && (/\.mp3$/i.test(file.name)||['audio/mpeg','audio/mp3'].includes(file.type)))
}
function bindPracticeMusic(){
  const get=id=>document.getElementById(id)
  const panel=get('musicPlayerPanel'),audio=get('practiceMusicAudio'),files=get('practiceMusicFiles')
  if(!panel||!audio||!files)return
  const choices=get('practiceMusicChoice'),vol=get('practiceMusicVolume'),hint=get('practiceMusicStatus')
  const save=get('practiceMusicDownload'),open=get('musicQuickPlay'),quickStop=get('musicQuickStop')
  const play=get('practiceMusicPlay'),stop=get('practiceMusicStop')
  let playlist=[],objectURL='',generation=0
  const note=message=>{hint.textContent=message}
  function selected(){return playlist[choices.selectedIndex]}
  function sync(){
    const ready=Boolean(selected())
    choices.disabled=play.disabled=save.disabled=!ready
    const stopped=audio.paused&&(!Number.isFinite(audio.currentTime)||audio.currentTime===0)
    stop.disabled=quickStop.disabled=!ready||stopped
  }
  function halt(show=true){
    generation++
    audio.pause()
    try{audio.currentTime=0}catch{ /* No duration yet. */ }
    if(show&&selected())note('Stopped. '+selected().name)
    sync()
  }
  function load(){
    halt(false)
    if(objectURL)URL.revokeObjectURL(objectURL)
    objectURL=''
    const track=selected()
    if(track){
      objectURL=URL.createObjectURL(track)
      audio.src=objectURL
      note('Ready: '+track.name)
    } else {
      audio.removeAttribute('src')
      note('Choose MP3 files from this device.')
    }
    audio.load()
    sync()
  }
  async function playTrack(){
    const track=selected()
    if(!track){
      panel.open=true
      files.focus()
      note('Choose MP3 files first.')
      return
    }
    const token=++generation
    try{
      await audio.play()
      if(token===generation)note('Playing '+track.name)
    }catch{
      if(token===generation)note('Could not play this MP3. Try another file.')
    }
    sync()
  }
  function addFiles(){
    const incoming=Array.from(files.files||[])
    const tracks=incoming.filter(practiceMusicFile)
    const previous=selected()
    const known=new Set(playlist.map(f=>JSON.stringify([f.name,f.size,f.lastModified])))
    let added=0
    for(const file of tracks){
      if(playlist.length===50)break
      const key=JSON.stringify([file.name,file.size,file.lastModified])
      if(!known.has(key)){playlist.push(file);known.add(key);added++}
    }
    files.value=''
    if(added){
      choices.replaceChildren(...playlist.map(file=>{
        const opt=document.createElement('option');opt.textContent=file.name;return opt
      }))
      choices.selectedIndex=previous?playlist.indexOf(previous):0
      if(!previous)load()
      else {note(added+' MP3 file(s) added.');sync()}
    }
    if(!tracks.length&&incoming.length)note('Choose an MP3 audio file.')
    else if(!added&&tracks.length)note('No new tracks added. The list holds up to 50 MP3s.')
  }
  files.onchange=addFiles
  choices.onchange=load
  open.onclick=play.onclick=playTrack
  quickStop.onclick=stop.onclick=()=>halt()
  vol.oninput=()=>{audio.volume=Number(vol.value)/100}
  vol.oninput()
  save.onclick=()=>{
    const track=selected()
    if(!track||!objectURL)return
    const a=document.createElement('a')
    a.href=objectURL;a.download=track.name
    document.body.append(a);a.click();a.remove()
  }
  for(const event of ['play','pause','timeupdate','loadstart'])audio.addEventListener(event,sync)
  audio.addEventListener('ended',()=>halt())
  audio.addEventListener('error',()=>{if(selected())note('Could not load this MP3.')})
  window.addEventListener('practice-away',()=>halt())
  window.addEventListener('studio-away',()=>halt())
  window.addEventListener('pagehide',()=>halt(false))
  sync()
}
if(typeof document!=='undefined')bindPracticeMusic()
