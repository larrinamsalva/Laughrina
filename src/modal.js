// Keep the family dialog inside the visible area while a phone keyboard is open.
const modal = document.querySelector('#modal')
const viewport = window.visualViewport
function fitDialog() {
  if (!modal.hasAttribute('open') || !viewport || viewport.scale !== 1) return
  modal.style.setProperty('--visible-height', viewport.height + 'px')
  modal.style.setProperty('--visible-top', viewport.offsetTop + 'px')
}
viewport?.addEventListener('resize', fitDialog)
viewport?.addEventListener('scroll', fitDialog)

// A missing dialog API must not stop the initial route from opening on older phones.
const nativeDialog = typeof modal.showModal === 'function' && typeof modal.close === 'function'
let shade, previous
export function showDialog() {
  if (!modal.hasAttribute('open')) {
    if (nativeDialog) modal.showModal()
    else {
      previous = document.activeElement
      shade = document.createElement('div')
      shade.className = 'dialog-shade'
      modal.before(shade)
      modal.setAttribute('role', 'dialog')
      modal.setAttribute('aria-modal', 'true')
      modal.setAttribute('open', '')
    }
  }
  fitDialog()
  modal.scrollTop = 0
  if (!nativeDialog) modal.querySelector('button').focus({ preventScroll: true })
}

export function closeDialog() {
  if (!modal.hasAttribute('open')) return
  if (nativeDialog) return modal.close()
  modal.removeAttribute('open')
  shade.remove()
  previous?.focus({ preventScroll: true })
  modal.dispatchEvent(new Event('close'))
}

if (!nativeDialog) {
  document.addEventListener('keydown', (event) => {
    if (!modal.hasAttribute('open')) return
    if (event.key === 'Escape') return closeDialog()
    if (event.key !== 'Tab') return
    const targets = [...modal.querySelectorAll('a[href], button, input, select, textarea')]
      .filter(el => !el.disabled && el.getClientRects().length)
    const first = targets[0], last = targets[targets.length - 1]
    if (document.activeElement === (event.shiftKey ? first : last)) {
      event.preventDefault()
      ;(event.shiftKey ? last : first).focus()
    }
  })
}
