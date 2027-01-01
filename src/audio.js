let audio,
  musicGain,
  fxGain,
  noise,
  clock,
  step = 0,
  settings,
  paused
let lastTrack, laughter
const notes = [0, 4, 7, 12, 9, 7, 4, 2, 5, 9, 12, 16, 14, 12, 7, 4]
function note(freq, duration, delay, gain, type = 'sine', end = freq, level = 0.16) {
  const osc = audio.createOscillator(),
    env = audio.createGain(),
    t = audio.currentTime + delay
  osc.type = type
  osc.frequency.setValueAtTime(freq, t)
  osc.frequency.exponentialRampToValueAtTime(end, t + duration)
  env.gain.setValueAtTime(0.0001, t)
  env.gain.exponentialRampToValueAtTime(level, t + 0.016)
  env.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  osc.connect(env).connect(gain)
  osc.start(t)
  osc.stop(t + duration + 0.02)
}
export function unlock() {
  try {
    if (!audio) {
      const Context = window.AudioContext || window.webkitAudioContext
      if (!Context) return false
      audio = new Context()
      musicGain = audio.createGain()
      fxGain = audio.createGain()
      musicGain.connect(audio.destination)
      fxGain.connect(audio.destination)
      syncAudio(settings, paused)
    }
    // Returning from a call or lock screen can leave Safari interrupted.
    if (audio.state === 'suspended' || audio.state === 'interrupted') audio.resume().catch(() => {})
    return true
  } catch {
    return false
  }
}
export function syncAudio(s, pause = false) {
  settings = s
  paused = pause
  if (pause || !s.effects || !s.sv) stopLaugh()
  if (laughter && !laughter.source) laughter.clip.volume = s.sv / 100
  if (!audio) return
  musicGain.gain.setTargetAtTime(!pause && s.music ? s.mv / 100 : 0, audio.currentTime, 0.025)
  fxGain.gain.setTargetAtTime(!pause && s.effects ? s.sv / 100 : 0, audio.currentTime, 0.025)
  const garden = location.hash.includes('garden')
  const track = [garden, pause, s.music, s.nature].join('|')
  if (track === lastTrack) return
  lastTrack = track
  clearInterval(clock)
  if (s.music && !pause) {
    const tick = () => {
      note((garden ? 220 : 261.63) * 2 ** (notes[step % 16] / 12), garden ? 2.2 : 1.1, 0, musicGain, 'sine')
      if (step % 4 === 0) note(step % 16 < 8 ? 130.81 : 87.31, 1.9, 0, musicGain, 'triangle')
      step++
    }
    tick()
    clock = setInterval(tick, garden ? 790 : 410)
  }
  if (noise) {
    noise.stop()
    noise = null
  }
  if (s.nature && garden && !pause) {
    const b = audio.createBuffer(1, 3 * audio.sampleRate, audio.sampleRate),
      data = b.getChannelData(0)
    let last = 0
    for (let i = 0; i < data.length; i++) {
      last = last * 0.978 + (Math.random() - 0.5) * 0.065
      data[i] = last
    }
    noise = audio.createBufferSource()
    noise.buffer = b
    noise.loop = true
    noise.connect(fxGain)
    noise.start()
  }
}
// One home-stage laugh at a time, independent of spoken guidance.
export function stopLaugh() {
  if (!laughter) return
  const { clip, source, meter } = laughter
  laughter = null
  clip.onended = clip.onerror = null
  clip.pause()
  clip.remove()
  source?.disconnect()
  meter?.disconnect()
}
export function playLaugh(name, onError) {
  stopLaugh()
  if (paused || !settings?.effects || !settings.sv) return
  const clip = new Audio('./voice/' + name + '.mp3')
  const active = (laughter = { clip })
  clip.id = 'laugh-track'
  clip.hidden = true
  document.body.append(clip)
  // Sample only the laugh, before the effects slider. Music and button sounds never move the mouth.
  if (unlock() && audio.state === 'running' && audio.createMediaElementSource) {
    try {
      const meter = audio.createAnalyser()
      meter.fftSize = 2048
      active.samples = new Float32Array(meter.fftSize)
      active.source = audio.createMediaElementSource(clip)
      active.source.connect(meter).connect(fxGain)
      active.meter = meter
    } catch {
      // Older browsers may play media but lack a working analyser.
      active.source?.connect(fxGain)
    }
  }
  if (!active.source) clip.volume = settings.sv / 100
  clip.onended = () => {
    if (laughter === active) stopLaugh()
  }
  const fail = () => {
    if (laughter !== active) return
    stopLaugh()
    onError()
  }
  clip.onerror = fail
  clip.play().catch(fail)
}
export function laughLevel() {
  if (!laughter?.meter?.getFloatTimeDomainData || !laughter.clip.currentTime) return
  const { meter, samples } = laughter
  meter.getFloatTimeDomainData(samples)
  let power = 0
  for (const v of samples) power += v * v
  return Math.min(1, 4.5 * Math.sqrt(power / samples.length))
}
export function sound(n = 0) {
  if (!settings?.effects || paused || !unlock()) return
  if (n === 0) note(410, 0.11, 0, fxGain, 'sine', 635)
  if (n === 1) [523, 659, 784, 1046].forEach((f, i) => note(f, 0.34, i * 0.08, fxGain))
  if (n === 2) [0, 1, 2, 3].forEach((i) => note(170 + i * 200, 0.29, i * 0.1, fxGain, 'sine', 950 - i * 190, 0.35))
  if (n === 3) for (let i = 0; i < 8; i++) note(115 - i * 5, 0.12, i * 0.055, fxGain, 'triangle', 44, 0.45)
  if (n === 4) [430, 505, 430, 505, 290].forEach((f, i) => note(f, 0.21, i * 0.11, fxGain, 'sine', f * 0.52, 0.42))
  if (n === 5) [0, 1, 2, 3, 4].forEach((i) => note(900 + i * 70, 0.14, i * 0.088, fxGain, 'sine', 1800, 0.21))
  if (n === 6) note(480, 0.7, 0, fxGain, 'triangle', 80, 0.45)
  if (n === 7)
    [330, 330, 392, 392, 523].forEach((f, i) => note(f, 0.31, i * 0.09, fxGain, 'triangle', f * 1.02, 0.35))
}
