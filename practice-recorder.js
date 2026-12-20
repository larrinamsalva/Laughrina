// Microphone recordings stay local. The existing JSON writing backup is unchanged.
const RECORDING_MAX_MS = 10 * 60 * 1000
const RECORDING_MAX_BYTES = 50 * 1024 * 1024
function recordingMime(Recorder) {
  return ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm']
    .find(type => Recorder.isTypeSupported?.(type)) || ''
}
function recordingFilename(record) {
  const clean = String(record.name || 'Comedy take').replace(/[^\p{L}\p{N} _-]/gu,' ').trim().slice(0,70) || 'Comedy take'
  const ext = record.blob.type.includes('mp4') ? 'm4a' : record.blob.type.includes('ogg') ? 'ogg'
    : record.blob.type.includes('wav') ? 'wav' : record.blob.type.includes('webm') ? 'webm' : 'audio'
  return 'Laughrina-' + clean + '-' + new Date(record.created).toISOString().replace(/[:.]/g,'-') + '.' + ext
}
function recordingTime(ms) {
  const seconds = Math.max(0, Math.floor(ms / 1000))
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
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
function initPracticeRecorder() {
  const start = $('#recordStart'), stop = $('#recordStop'), name = $('#recordName')
  const status = $('#recordStatus'), elapsed = $('#recordElapsed'), list = $('#recordingsList')
  const records = new Map(), urls = new Set()
  let session = null
  function render() {
    for (const url of urls) URL.revokeObjectURL(url)
    urls.clear()
    list.replaceChildren()
    if (!records.size) {
      const empty = document.createElement('p')
      empty.className = 'empty-state'
      empty.textContent = 'Your recorded takes will appear here.'
      list.append(empty)
    }
    for (const record of [...records.values()].sort((a,b) => b.created-a.created)) {
      const card = document.createElement('article')
      card.className = 'recording-card'
      const label = document.createElement('strong')
      label.textContent = record.name
      const info = document.createElement('p')
      info.textContent = new Date(record.created).toLocaleString() + ' · ' + recordingTime(record.duration)
        + (record.temporary ? ' · Not saved — download now' : ' · Saved locally')
      const audio = document.createElement('audio')
      const url = URL.createObjectURL(record.blob)
      urls.add(url)
      audio.controls = true
      audio.preload = 'none'
      audio.src = url
      audio.addEventListener('play', () => {
        for (const other of list.querySelectorAll('audio')) if (other !== audio) other.pause()
      })
      const actions = document.createElement('div')
      actions.className = 'mini-actions'
      const download = document.createElement('button')
      download.textContent = 'Download audio'
      download.onclick = () => {
        const a = document.createElement('a')
        a.href = url
        a.download = recordingFilename(record)
        document.body.append(a); a.click(); a.remove()
      }
      const remove = document.createElement('button')
      remove.textContent = 'Delete'
      remove.onclick = () => confirmAction('Delete this recording?', record.name + ' will be removed from this device.', async () => {
        try {
          if (!record.temporary) await recordingTransaction('readwrite', store => store.delete(record.id))
          records.delete(record.id)
          render()
          notifyStudio('Recording deleted.')
        } catch { notifyStudio('Could not delete recording. Try again.') }
      })
      actions.append(download,remove)
      card.append(label,info,audio,actions)
      list.append(card)
    }
  }
  function resetControls(message) {
    start.disabled = !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined'
    stop.disabled = true
    name.disabled = false
    status.textContent = message
  }
  function release(s) {
    clearInterval(s.timer)
    s.stream?.getTracks().forEach(track => track.stop())
  }
  function stopRecording(reason = '') {
    const s = session
    if (!s || s.stopping) return
    s.stopping = true
    s.reason = reason
    stop.disabled = true
    status.textContent = 'Stopping microphone…'
    if (s.recorder && s.recorder.state !== 'inactive') {
      try { s.recorder.stop() } catch {
        release(s); session = null; resetControls('Unable to finish the recording.')
      }
    } else if (!s.recorder) {
      release(s); session = null; resetControls('Microphone request canceled.')
    }
  }
  async function finish(s) {
    release(s)
    if (session !== s) return
    const duration = Date.now()-s.started
    elapsed.textContent = recordingTime(duration)
    const blob = new Blob(s.chunks, { type:s.recorder.mimeType || s.chunks[0]?.type || '' })
    if (!blob.size) {
      session = null; resetControls('No audio was captured. Try again.'); return
    }
    const record = { id:crypto.randomUUID?.() || Date.now()+'-'+Math.random(), name:s.name,
      created:s.started, duration, blob }
    status.textContent = 'Saving audio on this device…'
    try {
      await recordingTransaction('readwrite', store => store.put(record))
    } catch {
      record.temporary = true
    }
    records.set(record.id,record)
    session = null
    render()
    resetControls(record.temporary ? 'Storage unavailable. Download this take before closing.'
      : (s.reason ? s.reason + ' · ' : '') + 'Saved locally. Microphone off.')
  }
  start.onclick = async () => {
    if (session) return
    for (const audio of list.querySelectorAll('audio')) audio.pause()
    const s = { chunks:[], bytes:0, name:recordingName(name.value), stopping:false }
    session = s
    start.disabled = true; stop.disabled = false; name.disabled = true
    elapsed.textContent = '0:00'
    status.textContent = 'Waiting for microphone permission…'
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio:true, video:false })
      if (session !== s || s.stopping) { stream.getTracks().forEach(t => t.stop()); return }
      s.stream = stream
      const mimeType = recordingMime(MediaRecorder)
      s.recorder = mimeType ? new MediaRecorder(stream,{mimeType}) : new MediaRecorder(stream)
      s.recorder.ondataavailable = e => {
        if (e.data.size) { s.chunks.push(e.data); s.bytes += e.data.size }
        if (s.bytes >= RECORDING_MAX_BYTES) stopRecording('Size limit reached')
      }
      s.recorder.onstop = () => finish(s)
      s.recorder.onerror = () => stopRecording('Recorder stopped after an error')
      s.started = Date.now()
      s.recorder.start(1000)
      status.textContent = '● Recording — microphone on'
      s.timer = setInterval(() => {
        const ms = Date.now()-s.started
        elapsed.textContent = recordingTime(ms)
        if (ms >= RECORDING_MAX_MS) stopRecording('10-minute limit reached')
      },250)
    } catch {
      release(s)
      if (session === s) { session = null; resetControls('Could not start microphone. Check device and permission.') }
    }
  }
  stop.onclick = () => stopRecording()
  window.addEventListener('practice-away', () => stopRecording('Left Practice Stage'))
  window.addEventListener('studio-away', () => stopRecording('Left studio'))
  window.addEventListener('beforeunload', e => {
    if (session || [...records.values()].some(r=>r.temporary)) { e.preventDefault(); e.returnValue = '' }
  })
  window.addEventListener('pagehide', () => { if (session) release(session) })
  resetControls(!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined'
    ? 'Microphone recording is unavailable on this device.' : 'Microphone off')
  render()
  recordingTransaction('readonly', store=>store.getAll()).then(saved => {
    for (const record of saved) if (record.blob instanceof Blob && !records.has(record.id)) records.set(record.id,record)
    render()
  }).catch(() => { if (!session) status.textContent = 'Local storage unavailable. You can record and download during this visit.' })
}
if (typeof document !== 'undefined') initPracticeRecorder()
