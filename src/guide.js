import { btn, icon, db, ui, save, toast, $, esc, dialog, closeDialog, redraw } from './ui.js'
import { playLaugh, stopLaugh, laughLevel } from './audio.js'
import { djBadge } from './dj.js'
import { openAvatar } from './avatar.js'
import { avatarTracks, isAvatarTrack, lines } from './lines.js'
let actor,
  model,
  clip,
  current = -1,
  playing = false,
  needsTap = false,
  suspended = false
export function voiceName() {
  return isAvatarTrack(current) ? 'Avatar voice' : 'Laughrina’s voice'
}
function voiceState() {
  if (needsTap) return { label: 'Tap for voice', title: 'Play voice guide', on: false }
  return db.settings.voice
    ? { label: 'Voice on', title: 'Turn off voice guide', on: true }
    : { label: 'Voice off', title: 'Turn on voice guide', on: false }
}
function voiceLabel() {
  const { label, title, on } = voiceState()
  for (const b of document.querySelectorAll('[data-voice]')) {
    b.setAttribute('aria-pressed', String(on))
    b.setAttribute('aria-label', title)
    b.innerHTML = icon(on ? 'Volume2' : 'VolumeX', 19) + label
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
function unavailable(audio, error) {
  if (clip !== audio) return
  stop()
  // A mobile autoplay block is temporary. Keep the saved preference intact.
  if (error?.name === 'NotAllowedError') {
    needsTap = true
    voiceLabel()
    return
  }
  db.settings.voice = false
  save()
  voiceLabel()
  toast('Voice is unavailable. You can keep playing with the sound off.')
}
function play() {
  needsTap = false
  stopLaugh()
  stop()
  if (current === -1 || !db.settings.voice) return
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
  audio.onerror = () => unavailable(audio)
  playing = true
  audio
    .play()
    .then(() => {
      if (audio === clip && playing) actor?.speaking(true)
    })
    .catch((error) => {
      if (playing && !suspended) unavailable(audio, error)
    })
}
function toggle() {
  db.settings.voice = needsTap || !db.settings.voice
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
    audio.play().catch((error) => unavailable(audio, error))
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
  const { label, title, on } = voiceState()
  return btn(
    label,
    toggle,
    on ? 'Volume2' : 'VolumeX',
    'compact voice',
    (menu ? '' : 'id="listen" ') +
      'data-voice aria-pressed="' +
      on +
      '" aria-label="' + title + '"',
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
let nextGiggle = 0
function laugh() {
  if (!db.settings.effects || !db.settings.sv) {
    stageAction('laugh')
    toast('To hear the laugh, turn up Sound effects in the speaker menu.')
    return
  }
  if (playing) stop()
  const name = homeHost() ? ['giggle', 'chuckle'][nextGiggle++ % 2] : 'laughrina'
  playLaugh(name, () => toast('The laugh didn’t play. Tap Make me laugh to try again.'))
  stageAction('laugh', laughLevel)
}
function dance() {
  stopLaugh()
  stageAction('dance')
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
 <div class="show-controls">${speakButton()}${btn('Dance!', dance, 'Music', 'compact dance')}${btn('Make me laugh', laugh, 'Smile', 'compact laugh', 'data-own-sound')}${btn('Change host', chooseHost, 'ArrowLeftRight', 'compact host-switch', 'aria-haspopup="dialog"')}</div>
 </div>
 <a id="original" href="./studio.html"><span class="micicon">${icon('MicVocal', 24)}</span><span><strong>Original Laughrina</strong></span></a>
 </div>`
}
export function introduction(i) {
  return `<aside class="guidance" aria-label="World introduction"><div id="hostSocket"><img alt="" src="./pip.svg"></div><p>${lines[i + 1]}</p>${speakButton()}</aside>`
}
export function syncGuide() {
  const key = ui.avatar ? avatarTracks.maker : ui.world < 0 && homeHost() ? avatarTracks.home : ui.world + 1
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
