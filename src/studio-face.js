import { createHost, thumbnails } from './laughrina.js'
import { storageKey, validated } from './data.js'

const byId = (id) => document.getElementById(id)
const chooser = byId('studioLooks')
let host, family, current, lastProfile, captionHost

// Only look at Home after entry. Never write Studio choices into the family save.
function readProfile() {
  const empty = { avatars: [], homeAvatar: null, djName: '', settings: {} }
  try {
    const stored = localStorage.getItem(storageKey)
    if (!stored) return empty
    const { avatars, homeAvatar, djName, settings } = validated(JSON.parse(stored))
    return { avatars, homeAvatar, djName, settings: { lite: settings.lite, quiet: settings.quiet } }
  } catch {
    return empty
  }
}

function showPerformer() {
  const { avatars, homeAvatar, djName, settings } = family
  const chosen = window.getStudioPerformer()
  current = chosen && !avatars.some((entry) => entry.name === chosen) ? null : chosen
  const name = current === null ? homeAvatar : current
  const guest = avatars.find((entry) => entry.name && entry.name === name)
  const still = settings.quiet || matchMedia('(prefers-reduced-motion: reduce)').matches
  host.place(byId('hostSocket'), false, settings.lite, still, false, guest?.look)
  byId('studioArtist').textContent = (current === null && djName) || guest?.name || 'Laughrina'
  refreshCaptionHost()
}

function refreshCaptionHost() {
  const active=byId('accessibleStageOptions')?.open && byId('practice')?.classList.contains('active') && !byId('content').hidden
  if(!active||!family){captionHost?.pause(true);return}
  captionHost ??= createHost()
  const { avatars, homeAvatar, settings }=family
  const name=current===null?homeAvatar:current
  const guest=avatars.find(entry=>entry.name&&entry.name===name)
  const still=settings.quiet||byId('captionStill').checked||matchMedia('(prefers-reduced-motion: reduce)').matches
  captionHost.place(byId('captionHost'),true,settings.lite,still,false,guest?.look)
}
for(const event of ['caption-stage-refresh','practice-enter'])window.addEventListener(event,refreshCaptionHost)
window.addEventListener('practice-away',()=>captionHost?.pause(true))
window.addEventListener('caption-speaking',event=>captionHost?.speaking(Boolean(event.detail)))
window.addEventListener('caption-reaction',event=>{
  if(event.detail.includes('Laughter'))captionHost?.act('laugh')
  else if(event.detail)captionHost?.act('cheer')
})

function choose() {
  const list = byId('studioChoices')
  list.replaceChildren()
  const tile = (name, label, index) => {
    const button = document.createElement('button')
    button.setAttribute('aria-pressed', String(current === name))
    button.setAttribute('aria-label', label)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 104
    canvas.dataset.thumb = index
    canvas.setAttribute('aria-hidden', 'true')
    const text = document.createElement('bdi')
    text.textContent = label
    button.append(canvas, text)
    button.onclick = () => {
      window.setStudioPerformer(name)
      chooser.close()
      showPerformer()
    }
    list.append(button)
  }
  const looks = family.avatars
  chooser.querySelector('p').textContent = looks.length
    ? 'Pick a look just for the Studio, or follow your home page.'
    : 'Make your first avatar in the avatar maker. Save a look, then come back to this tab.'
  tile(null, 'Same as home', looks.findIndex((a) => a.name === family.homeAvatar))
  tile('', 'Laughrina', -1)
  looks.forEach((a, i) => {
    if (a.name) tile(a.name, a.name, i)
  })
  if (!chooser.open) chooser.showModal()
  list.scrollTop = 0
  thumbnails(looks, chooser)
}

function mount() {
  if (byId('content').hidden) return
  host ??= createHost()
  family = readProfile()
  lastProfile = JSON.stringify(family)
  showPerformer()
  byId('changeAvatar').hidden = false
}

byId('changeAvatar').onclick = choose
byId('cancelAvatar').onclick = () => chooser.close()
window.addEventListener('studio-ready', mount)
window.addEventListener('studio-workspace', event => {
  if (event.detail === 'writing') host?.pause(true)
  else if (host && family) showPerformer()
})
window.addEventListener('studio-away', () => {
  chooser.close()
  host?.pause(true)
  captionHost?.pause(true)
})
window.addEventListener('storage', (event) => {
  if (!host || byId('content').hidden || (event.key !== storageKey && event.key !== null)) return
  const next = readProfile()
  const signature = JSON.stringify(next)
  if (lastProfile === signature) return
  family = next
  lastProfile = signature
  showPerformer()
  if (chooser.open) choose()
})
document.addEventListener('click', (event) => {
  const target = event.target.closest('button')
  if (!target) return
  if (target.matches('#nextButton,#roastButton,#modePrevious,#modeNext,.mood-chip')) host?.act('laugh')
  if (target.matches('#favoriteButton,#saveIdea,#saveSet')) host?.act('cheer')
})
mount()
