import { createHost } from './laughrina.js'
let host
function mount() {
  const target = document.getElementById('hostSocket')
  if (!target || document.querySelector('#content').hidden) return
  host ??= createHost()
  const prefersStill = matchMedia('(prefers-reduced-motion: reduce)').matches
  host.place(target, false, false, prefersStill, false)
}
window.addEventListener('studio-ready', mount)
window.addEventListener('studio-away', () => host?.pause(true))
document.addEventListener('click', (event) => {
  const target = event.target.closest('button')
  if (!target) return
  if (target.matches('#nextButton,#roastButton,.mode-button,.mood-chip')) host?.act('laugh')
  if (target.matches('#favoriteButton,#saveIdea,#saveSet')) host?.act('cheer')
})
mount()
