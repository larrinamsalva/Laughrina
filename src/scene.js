import { software } from './software.js'
import { Scene, OrthographicCamera, HemisphereLight, DirectionalLight, WebGLRenderer } from 'three'
import { model } from './models.js'
import { hostRig } from './laughrina.js'
import { ui, db, listen, $ } from './ui.js'
let gpu,
  failed = false
export function mount(o) {
  const c = $('#scene')
  if (!c) return
  const s = new Scene()
  const rise = o.avatar ? [0, -0.24, 0.02, 0.34, -0.12, 0.23][o.avatar.build] : 0
  const lift = o.avatar && o.pose === 1 ? 0.29 : 0
  const tall = o.avatar && [1, 2, 3, 5, 6, 7].includes(o.avatar.hat) ? 0.215 : 0
  const extra = Math.max(0, rise + lift + tall)
  const y = o.closeUp ? 0.807 + rise + lift / 2 + tall / 2 : o.avatar ? extra / 2 - 0.062 : 0
  const r = o.closeUp ? 1.53 + lift / 2 + tall / 2 : o.avatar ? 2.61 + extra / 2 : 2.774
  const x = r * (o.editor ? 1 : 1.28)
  const camera = new OrthographicCamera(-x, x, y + r, y - r, 0.1, 80)
  camera.position.z = 14
  s.add(new HemisphereLight(0xfffaff, 0xc0bbff, 1.85))
  const key = new DirectionalLight(0xfff0cb, 2.22),
    rim = new DirectionalLight(0xb1dcff, 2.71)
  key.position.set(-4, 6, 5)
  rim.position.set(3, 4, -3)
  s.add(key, rim)
  const animate = model(o)
  if (!gpu && !failed && !db.settings.lite) {
    try {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('webgl2', { antialias: true, alpha: true, preserveDrawingBuffer: true })
      if (ctx) {
        gpu = new WebGLRenderer({ canvas, context: ctx, antialias: true, alpha: true })
        canvas.addEventListener('webglcontextlost', (e) => {
          e.preventDefault()
          failed = true
          gpu = null
          ui.render()
        })
      } else failed = true
    } catch {
      failed = true
      gpu = null
    }
  }
  let draw
  if (gpu && !db.settings.lite) {
    const w = window.innerWidth < 640 ? 576 : 832
    c.width = w
    c.height = o.editor ? w : Math.round(w / 1.28)
    gpu.setSize(c.width, c.height, false)
    const ctx = c.getContext('2d')
    draw = (s, cam) => {
      gpu.render(s, cam)
      ctx.clearRect(0, 0, c.width, c.height)
      ctx.drawImage(gpu.domElement, 0, 0)
    }
    c.dataset.engine = 'WebGL'
  } else {
    const w = db.settings.lite ? 424 : 680
    draw = o.editor ? software(c, w, w) : o.avatar && !db.settings.lite ? software(c, 640, 500) : software(c)
    c.dataset.engine = 'software'
  }
  let rot = o.angle ?? 0,
    last = 0,
    startX = null,
    elapsed = 0.32,
    frameId,
    visible = true
  if (o.mode === 'experiment' && o.part === 4) elapsed = 0
  if (o.snapshot) [elapsed, rot] = o.snapshot
  const render = () => {
    const quiet = o.snapshot?.[2] ?? db.settings.quiet
    if (o.mode === 'actor') c.dataset.snapshot = JSON.stringify([elapsed, rot, quiet])
    const a = animate(elapsed, rot, quiet)
    if (!a.parent) s.add(a)
    draw(s, camera)
  }
  render()
  if (o.editor) {
    ui.avatarPhoto = () => {
      const shot = document.createElement('canvas')
      const size = db.settings.lite ? 1080 : 1500
      // Render the exact current pose and framing at export resolution, even on low graphics.
      software(shot, size, size)(s, camera)
      return shot
    }
    ui.clean.push(() => {
      delete ui.avatarPhoto
    })
  }
  c.dataset.ready = 'yes'
  $('#stage .loading')?.remove()
  const observer = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting
  })
  observer.observe(c)
  function frame(now) {
    if (!c.isConnected) return
    if (
      !ui.paused &&
      !document.hidden &&
      visible &&
      !db.settings.quiet &&
      now - last > (c.dataset.engine === 'WebGL' ? 33 : 83)
    ) {
      elapsed += Math.min(0.135, (now - last) * 0.001)
      last = now
      render()
    }
    frameId = requestAnimationFrame(frame)
  }
  if (!o.snapshot) frameId = requestAnimationFrame(frame)
  ui.clean.push(() => {
    cancelAnimationFrame(frameId)
    observer.disconnect()
  })
  listen(c, 'pointerdown', (e) => {
    startX = e.clientX
    c.setPointerCapture(e.pointerId)
  })
  listen(c, 'pointermove', (e) => {
    if (startX !== null) {
      rot += (e.clientX - startX) * 0.017
      startX = e.clientX
      o.onTurn?.(rot)
      render()
    }
  })
  listen(c, 'lostpointercapture', () => (startX = null))
  listen(c, 'keydown', (e) => {
    if (e.key.startsWith('Arrow')) {
      e.preventDefault()
      rot += e.key === 'ArrowLeft' ? -0.25 : 0.25
      o.onTurn?.(rot)
      render()
    }
  })
}

// Render a small, still portrait only when it is visible in the local gallery.
export function thumbnails(list) {
  const modal = $('#modal')
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting || !target.isConnected) continue
        const index = Number(target.dataset.thumb)
        const avatar = list[index]?.look
        if (!avatar && index !== -1) continue
        const figure = avatar ? model({ mode: 'actor', pose: 3, avatar })(0.53, -0.08, true) : hostRig()(0.53)
        const shift = avatar ? [0, -0.24, 0.02, 0.34, -0.12, 0.23][avatar.build] : 0
        const portrait = new OrthographicCamera(-1.68, 1.68, 2.439 + shift, -0.921 + shift, 0.1, 80)
        software(target, 104, 104)(figure, portrait)
        observer.unobserve(target)
      }
    },
    { root: modal },
  )
  for (const canvas of modal.querySelectorAll('[data-thumb]')) observer.observe(canvas)
  modal.addEventListener('close', () => observer.disconnect(), { once: true })
}
