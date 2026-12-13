// Do not load the comedy library or read a notebook on the family side.
const enter = document.querySelector('#enterStudio'),
  entry = document.querySelector('#entry'),
  studio = document.querySelector('#content')
let loaded = false
function openStudio() {
  entry.hidden = true
  studio.hidden = false
  window.scrollTo(0, 0)
  document.querySelector('.backbar a').focus({ preventScroll: true })
  window.dispatchEvent(new Event('studio-ready'))
}
enter.onclick = () => {
  if (loaded) return openStudio()
  import('./comedian.js').catch(() => {
    document.querySelector('#hostSocket').textContent = '🌻'
  })
  const script = document.createElement('script')
  enter.disabled = true
  document.querySelector('#entryStatus').textContent = 'Opening Studio…'
  const failed = () => {
    enter.disabled = false
    document.querySelector('#entryStatus').textContent = 'Studio did not load. Reload this page to try again.'
  }
  script.onload = () => {
    if (!document.querySelector('#timerPresets button')) return failed()
    loaded = true
    enter.disabled = false
    document.querySelector('#entryStatus').textContent = ''
    openStudio()
  }
  script.onerror = failed
  script.src = './studio.js'
  document.body.appendChild(script)
}
window.addEventListener('pagehide', () => {
  studio.hidden = true
  entry.hidden = false
  window.dispatchEvent(new Event('studio-away'))
})
