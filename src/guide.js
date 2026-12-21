import { btn, icon, db, ui, save, toast, $, esc, dialog, closeDialog, redraw } from './ui.js'
import { playLaugh, stopLaugh, laughLevel, danceCue } from './audio.js'
import { djBadge } from './dj.js'
import { openAvatar } from './avatar.js'
import { avatarTracks, isAvatarTrack, lines, worldTrack } from './lines.js'
let actor,
  model,
  clip,
  current = -1,
  playing = false,
  suspended = false
export function voiceName() {
  return isAvatarTrack(current) ? 'Avatar voice' : 'Laughrina’s voice'
}
function voiceLabel() {
  for (const b of document.querySelectorAll('[data-voice]')) {
    b.setAttribute('aria-pressed', String(db.settings.voice))
    b.setAttribute('aria-label', db.settings.voice ? 'Turn off voice guide' : 'Turn on voice guide')
    b.innerHTML =
      icon(db.settings.voice ? 'Volume2' : 'VolumeX', 19) + (db.settings.voice ? 'Voice on' : 'Voice off')
  }
}
function stop() {
  if (clip) {
    clip.onended = clip.onerror = null
    clip.pause()
    clip.remove()
    clip = null
  }
  playing = suspended = false
  actor?.speaking(false)
}
function unavailable(audio, manual = false) {
  if (clip !== audio) return
  stop()
  if (!manual) {
    db.settings.voice = false
    save()
    voiceLabel()
  }
  feedback('The voice didn’t play. Check your browser or device sound and try again.')
}
function play(manual = false) {
  stopLaugh()
  stop()
  if (current === -1 || (!manual && !db.settings.voice)) return
  // Refresh only the two replaced clips in returning visitors' browser caches.
  const version = isAvatarTrack(current) ? '?v=2' : ''
  const audio = (clip = new Audio('./voice/' + current + '.mp3' + version))
  audio.id = 'guide-track'
  audio.hidden = true
  document.body.append(audio)
  audio.volume = 0.85
  audio.onended = () => {
    if (audio === clip) stop()
  }
  audio.onerror = () => unavailable(audio, manual)
  playing = true
  audio
    .play()
    .then(() => {
      if (audio === clip && playing) {
        actor?.speaking(true)
        if (manual) feedback((homeHost()?.name || 'Laughrina') + ' is saying hello.')
      }
    })
    .catch(() => {
      if (playing && !suspended) unavailable(audio, manual)
    })
}
function toggle() {
  db.settings.voice = !db.settings.voice
  save()
  if (db.settings.voice) play()
  else stop()
  voiceLabel()
}
function pause(stopNow) {
  actor?.pause(stopNow)
  if (!clip || !playing || stopNow === suspended) return
  suspended = stopNow
  if (stopNow) clip.pause()
  else {
    const audio = clip
    audio.play().catch(() => unavailable(audio))
  }
}
window.addEventListener('pagehide', () => {
  stopLaugh()
  stop()
})
document.addEventListener('visibilitychange', () => pause(document.hidden || ui.paused))
ui.pauseHost = pause
ui.cheer = () => actor?.act('cheer')
export function speakButton(menu = false) {
  const on = db.settings.voice
  return btn(
    on ? 'Voice on' : 'Voice off',
    toggle,
    on ? 'Volume2' : 'VolumeX',
    'compact voice',
    (menu ? '' : 'id="listen" ') +
      'data-voice aria-pressed="' +
      on +
      '" aria-label="Turn ' +
      (on ? 'off' : 'on') +
      ' voice guide"',
  )
}
function homeHost() {
  return db.avatars.find((a) => a.name === db.homeAvatar)
}
function chooseHost() {
  const looks = db.avatars
  const choose = (name) => {
    stopLaugh()
    db.homeAvatar = name
    closeDialog()
    save()
    redraw()
  }
  const tile = (name, index) => {
    const selected = name === db.homeAvatar
    return btn(
      `<canvas width="104" height="104" data-thumb="${index}" aria-hidden="true"></canvas><bdi>${esc(name ?? 'Laughrina')}</bdi>${selected ? icon('Check', 18) : ''}`,
      () => choose(name),
      '',
      'host-option',
      `aria-pressed="${selected}" aria-label="${name === null ? 'Choose Laughrina' : 'Choose avatar ' + esc(name)}"`,
    )
  }
  dialog(
    'Change host',
    () =>
      `<p>${looks.length ? 'Who gets the spotlight on your home page?' : 'Make an avatar and save your look to take the stage!'}</p>
     <div class="host-list">${tile(null, -1)}${looks.map((a, i) => tile(a.name, i)).join('')}</div>
     ${btn(looks.length ? 'Open avatar maker' : 'Make my avatar', openAvatar, 'UserRound', 'gold')}`,
  )
  import('./laughrina.js')
    .then(({ thumbnails }) => {
      if ($('#modal[open] .host-list')) thumbnails(looks)
    })
    .catch(() => toast('Portraits are unavailable. Choose a name to switch hosts.'))
}
// A first tap can arrive before the 3D module finishes loading.
function stageAction(action, level) {
  if (actor) return actor.act(action, level)
  const slot = $('#hostSocket')
  model?.then(() => {
    if (slot?.isConnected) actor?.act(action, level)
  })
}
function feedback(message) {
  const status = $('#hostAction')
  if (status) status.textContent = message
  else toast(message)
}
function hello() {
  // Play a greeting on request without changing the automatic voice preference.
  stageAction('welcome')
  feedback('Playing the greeting…')
  play(true)
}
let nextGiggle = 0
function laugh() {
  if (playing) stop()
  if (!db.settings.effects || !db.settings.sv) {
    stageAction('laugh')
    feedback('Laughing silently. Turn up Sound effects in the speaker menu to hear it.')
    return
  }
  const name = homeHost() ? ['giggle', 'chuckle'][nextGiggle++ % 2] : 'laughrina'
  feedback('Laughing!')
  playLaugh(name, () => feedback('The laugh didn’t play. Check your device sound and tap again.'))
  stageAction('laugh', laughLevel)
}
function dance() {
  if (playing) stop()
  stopLaugh()
  stageAction('dance')
  danceCue()
  feedback(!db.settings.effects || !db.settings.sv
    ? 'Dancing silently. Sound effects are off or turned down.'
    : 'Dancing!')
}
export function welcome() {
  const guest = homeHost()
  const name = guest ? esc(guest.name) : 'Laughrina'
  return `<div class="showtime">
 <div class="spotlight"><div class="ringlight"></div><div id="hostSocket" role="group" aria-label="${guest ? 'Your avatar' : 'Laughrina'} on stage"><img src="./pip.svg" alt=""></div></div>
 <div class="welcome">
 <div class="billing"><p class="greet">${guest ? `It’s your show, <bdi>${name}</bdi>!` : 'Hi, I’m Laughrina!'}</p>${djBadge()}</div>
 <h1>Choose your <em>world!</em></h1>
 <p class="motto">Less fighting. More laughing. One giggle at a time.</p>
 <div class="show-controls">${btn('Say hello', hello, 'Volume2', 'compact voice', 'data-own-sound')}${btn('Dance!', dance, 'Music', 'compact dance', 'data-own-sound')}${btn('Make me laugh', laugh, 'Smile', 'compact laugh', 'data-own-sound')}${btn('Change host', chooseHost, 'ArrowLeftRight', 'compact host-switch', 'aria-haspopup="dialog"')}</div>
 <p class="muted" id="hostAction" role="status" aria-live="polite"></p>
 </div>
 <a id="original" href="./studio.html"><span class="micicon">${icon('MicVocal', 24)}</span><span><strong>Original Laughrina</strong></span></a>
 </div>`
}
export function introduction(i) {
  return `<aside class="guidance" aria-label="World introduction"><div id="hostSocket"><img alt="" src="./pip.svg"></div><p>${lines[worldTrack(i)]}</p>${speakButton()}</aside>`
}
export function syncGuide() {
  const key = ui.avatar ? avatarTracks.maker : ui.world < 0 && homeHost() ? avatarTracks.home : worldTrack(ui.world)
  if (key !== current) {
    current = key
    play()
  }
  voiceLabel()
  const attach = () => {
    if (!actor) return
    const guest = !ui.avatar && ui.world < 0 ? homeHost() : null
    actor.place($('#hostSocket'), ui.world >= 0, db.settings.lite, db.settings.quiet, ui.paused, guest?.look)
    if (playing && !suspended) actor.speaking(true)
  }
  if (!actor && $('#hostSocket')) {
    if (!model)
      model = import('./laughrina.js')
        .then((m) => {
          actor = m.createHost()
          attach()
        })
        .catch(() => {
          model = null
          toast('Animation is unavailable. Try Low graphics in Settings.')
        })
  } else attach()
}
