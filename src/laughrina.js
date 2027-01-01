import { Box3, OrthographicCamera, Scene, DirectionalLight, HemisphereLight, WebGLRenderer } from 'three'
import { group, shape, tube, ball, box } from './shapes.js'
import { makeAvatar } from './avatar-model.js'
import { standard } from './avatar-catalog.js'
import { software } from './software.js'

const yellow = '#ffcb21',
  cream = '#fff7dc',
  pink = '#ff4388',
  aqua = '#2efbdb',
  charcoal = '#221739'
function bloom(parent, x, y, z, size) {
  const flower = group(parent, x, y, z, size)
  for (let i = 0; i < 12; i++) {
    const petal = group(flower)
    petal.rotation.z = (i * Math.PI) / 6
    ball(petal, i % 2 ? yellow : '#ff9b16', 0, 0.612, 0.03, 0.187, 0.414, 0.102)
    ball(petal, i % 2 ? '#ffe646' : yellow, 0, 0.58, 0.121, 0.12, 0.283, 0.075)
  }
  ball(flower, '#a94722', 0, 0, 0.125, 0.47, 0.47, 0.208)
  ball(flower, '#60233a', 0, 0, 0.232, 0.365, 0.365, 0.144)
  for (let i = 0; i < 8; i++)
    ball(flower, '#ffac28', 0.239 * Math.sin((i * Math.PI) / 4), 0.239 * Math.cos((i * Math.PI) / 4), 0.352, 0.035)
  return flower
}
function microphone(arm) {
  const mic = group(arm, 0, -0.82, 0.148)
  tube(mic, charcoal, 0, 0.026, 0, 0.083, 0.44, 0.083)
  tube(mic, pink, 0, 0.29, 0, 0.103, 0.117, 0.103)
  tube(mic, yellow, 0, 0.199, 0, 0.112, 0.026, 0.112)
  tube(mic, yellow, 0, -0.39, 0, 0.091, 0.024, 0.091)
  ball(mic, '#474268', 0, 0.525, 0, 0.214, 0.246, 0.214)
  for (let i = -2; i <= 2; i++)
    tube(
      mic,
      i === 0 ? yellow : '#a99eda',
      0,
      0.525 + i * 0.07,
      0,
      0.222 - 0.01 * i * i,
      0.015,
      0.222 - 0.01 * i * i,
    )
  for (let i = -2; i <= 2; i++) ball(mic, '#dedaff', 0.079 * i, 0.61, 0.199 - 0.021 * i * i, 0.014)
  return mic
}
function dressLaughrina(head, body, part) {
  const clip = bloom(head, 0.768, 0.694, 0.765, 0.371)
  clip.rotation.y = 0.2
  for (const side of [-1, 1]) {
    const hoop = shape('ring', head, yellow, side * 1.021, -0.363, 0.155, 0.135, 0.19, 0.115)
    hoop.rotation.y = side * 0.364
    ball(head, aqua, side * 1.014, -0.202, 0.141, 0.068)
    const bow = group(head, side * 0.8, 0.666, -0.078)
    ball(bow, pink, 0, 0, 0, 0.346, 0.143, 0.313).rotation.z = -side * 0.739
    for (let i = 0; i < 4; i++) {
      const lock = group(head, side * (0.931 + 0.017 * i), 0.439 - i * 0.147, 0.235 + i * 0.073)
      ball(
        lock,
        i === 3 ? '#bf4035' : '#a33725',
        0.033 * Math.sin(2.1 * i),
        0,
        0,
        0.119 - i * 0.013,
        0.173,
        0.134,
      ).rotation.z = side * (i % 2 ? 0.54 : -0.46)
    }
    const foot = part('leg' + side)
    box(foot, aqua, 0, -0.57, 0.286, 0.138, 0.036, 0.029)
  }
  bloom(body, -0.306, -0.598, 0.402, 0.129)
}

export function hostRig(look = null) {
  const animate = makeAvatar(
    look ?? {
      ...standard(),
      hair: 3,
      hairColor: 3,
      iris: 4,
      skin: 2,
      facial: 5,
      head: 3,
      eye: 2,
      outfit: 1,
      cloth: 0,
      shoe: 2,
      shoes: 1,
    },
    2,
  )
  const rig = animate(0),
    part = (name) => rig.getObjectByName(name)
  const head = part('avatar-head'),
    body = head.parent,
    eyes = []
  head.traverse((b) => {
    if (b.name === 'avatar-blink') eyes.push(b)
  })
  if (!look) dressLaughrina(head, body, part)
  const right = part('sleeve1'),
    left = part('sleeve-1'),
    mic = microphone(left)
  const mouth = part('smile')
  const limbs = [-1, 1].map((side) => ({
    side,
    brow: part('brow' + side),
    pupil: part('pupil' + side),
    leg: part('leg' + side),
  }))
  const platform = group(rig, 0, -2.25, 0)
  tube(platform, '#491e97', 0, -0.078, 0, 1.502, 0.1, 1.502)
  tube(platform, '#ff60b6', 0, -0.033, 0, 1.514, 0.035, 1.514)
  tube(platform, '#8555e7', 0, 0.036, 0, 1.443, 0.057, 1.443)
  tube(platform, '#c1a5ff', 0, 0.093, 0, 1.32, 0.014, 1.32)
  ball(platform, '#6843ae', 0, 0.109, 0, 0.847, 0.018, 0.47)
  for (let j = 0; j < 14; j++)
    ball(platform, j % 2 ? aqua : cream, Math.sin(j * 0.449) * 1.494, -0.045, Math.cos(j * 0.449) * 1.494, 0.043)
  return (t, action = 'welcome', talk = false, quiet = false, level) => {
    if (quiet) t = 0.47
    const dance = action === 'dance',
      laugh = action === 'laugh',
      cheer = action === 'cheer'
    const beat = Math.sin(t * 5.82),
      bounce = Math.abs(beat),
      synced = !quiet && level != null,
      giggle = synced ? 2 * level - 1 : Math.sin(t * 13.1),
      breathe = Math.sin(2 * t)
    animate(t, 0.095 + 0.082 * Math.sin(t * 2), quiet)
    const energy = quiet ? 0 : dance ? 1 : cheer ? 0.69 : 0
    rig.rotation.x = 0.11
    body.rotation.z = energy * 0.12 * beat + (laugh ? 0.044 * giggle : 0.023 * breathe)
    body.position.x = energy * beat * 0.245
    // makeAvatar sets the base height for this body shape before each frame.
    body.position.y +=
      (laugh ? 0.068 * (1 + giggle) : 0.015 * breathe) +
      energy * bounce * 0.087 +
      (cheer ? 0.22 * Math.max(0, beat) : 0)
    head.rotation.z = dance ? -0.21 * beat : laugh ? 0.133 + breathe * 0.087 : 0.078 + 0.037 * breathe
    head.rotation.x = laugh ? -0.205 + 0.058 * giggle : talk ? 0.06 * Math.sin(7 * t) : 0.022 * breathe
    head.rotation.y = dance ? beat * 0.41 : Math.sin(t * 1.49) * 0.103
    mouth.scale.x = laugh ? 1.18 : talk ? 0.928 + 0.189 * Math.cos(14 * t) : 1
    mouth.scale.y = laugh
      ? 1.35 + (synced ? 0.36 : 0.184) * giggle
      : talk
        ? 0.88 + 0.368 * Math.sin(19 * t)
        : cheer ? 1.22 : 1
    mouth.position.z = 0.861
    if (laugh) for (const e of eyes) e.scale.y = 0.075
    if (eyes[1] && !quiet && !talk && !dance && t % 6.02 > 4.89 && t % 6.02 < 5.25) eyes[1].scale.y = 0.062
    for (const { side: s, brow, pupil, leg } of limbs) {
      brow.position.y = 0.346 + (laugh ? 0.023 * giggle : talk ? 0.049 * breathe : s === 1 ? 0.047 : 0)
      brow.rotation.z = s * (laugh ? 0.181 : talk ? 0.151 * breathe : 0.031)
      if (pupil) pupil.position.x = -s * 0.019 + 0.018 * breathe
      leg.rotation.x = energy * (s * beat * 0.516)
      leg.rotation.z = s * (0.041 + energy * (0.134 + 0.081 * beat))
    }
    left.rotation.set(-0.237, -0.025, -1.024 + (dance ? 0.46 * beat : talk ? -0.388 : 0), 'XYZ')
    left.position.z = 0.298
    mic.rotation.set(0, 0, -left.rotation.z - 0.316)
    right.rotation.z = cheer
      ? 2.66 + 0.14 * beat
      : dance
        ? 1.637 + beat * 1.083
        : laugh
          ? 0.774 + 0.24 * giggle
          : 2.154 + 0.368 * Math.sin(t * 4.65)
    right.rotation.y = -0.405
    right.position.z = 0.209
    return rig
  }
}

// Keep a single host rig alive while game controls redraw. Only its viewport changes.
export function createHost() {
  const original = hostRig(),
    c = document.createElement('canvas'),
    scene = new Scene()
  let rig = original,
    guestRig,
    guestLook,
    guestTop
  const label = 'Laughrina, your animated host with a sunflower and a microphone'
  c.setAttribute('aria-label', label)
  c.setAttribute('role', 'img')
  const light = new DirectionalLight('#ffe5d0', 2.27),
    rim = new DirectionalLight('#bde6ff', 2.74)
  light.position.set(-4, 6, 5)
  rim.position.set(3, 4, -3)
  scene.add(rig(0.38), new HemisphereLight('#fffafa', '#dfcaff', 2), light, rim)
  let renderer,
    cam,
    paint,
    size,
    visible = true,
    paused = false,
    quiet = false,
    face = false,
    started = 0,
    action = 'welcome',
    talk = false,
    until = 0,
    frame = 0,
    stamp = 0,
    slot,
    resetAction,
    readLevel
  const observer = new IntersectionObserver((items) => {
    visible = items[items.length - 1].isIntersecting
    if (visible) loop()
  })
  function updateCanvas(lite) {
    const next = face ? (lite ? 108 : 168) : lite ? 270 : 480
    if (size === next) return
    size = next
    if (renderer === undefined && !lite && !face) {
      try {
        const canvas = document.createElement('canvas')
        const context = canvas.getContext('webgl2', { antialias: true, alpha: true })
        renderer = context ? new WebGLRenderer({ canvas, context, antialias: true, alpha: true }) : null
        if (renderer)
          canvas.addEventListener('webglcontextlost', (e) => {
            e.preventDefault()
            renderer = null
            size = 0
            updateCanvas(lite)
            render()
          })
      } catch {
        renderer = null
      }
    }
    const top = rig === original ? 2.547 : guestTop
    const r = face ? 1.465 : (top + 2.859) / 2,
      y = face ? 0.735 : top - r
    cam = new OrthographicCamera(-r, r, y + r, y - r, 0.1, 80)
    cam.position.z = 14
    if (renderer && !lite && !face) {
      c.width = c.height = size
      renderer.setSize(size, size, false)
      const ctx = c.getContext('2d')
      paint = () => {
        renderer.render(scene, cam)
        ctx.clearRect(0, 0, size, size)
        ctx.drawImage(renderer.domElement, 0, 0)
      }
      c.dataset.engine = 'WebGL'
    } else {
      const draw = software(c, size, size)
      paint = () => draw(scene, cam)
      c.dataset.engine = 'software'
    }
  }
  function render(now = performance.now()) {
    const level = action === 'laugh' && !quiet ? readLevel?.() : undefined
    if (now > until && level == null) action = 'welcome'
    rig(0.36 + (now - started) * 0.001, action, talk, quiet, level)
    paint()
    c.dataset.action = action
    c.dataset.ready = 'yes'
  }
  function loop(now = performance.now()) {
    if (frame || paused || !visible || document.hidden || !c.isConnected) return
    // Even the software renderer should catch the short bursts in a giggle.
    if (now - stamp > (face ? 124 : renderer ? 33 : action === 'laugh' ? 49 : 83)) {
      render(now)
      stamp = now
    }
    if (quiet || (face && !talk && now > until)) return
    frame = requestAnimationFrame((t) => {
      frame = 0
      loop(t)
    })
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) loop()
  })
  return {
    place(target, small, lite, still, stop, look = null) {
      paused = stop
      quiet = still
      if (!target) {
        c.remove()
        observer.disconnect()
        slot = null
        return
      }
      if (look && look !== guestLook) {
        guestLook = look
        guestRig = hostRig(look)
        // Leave room for the bounce and head tilt, even with a tall hat or high ponytail.
        const bounds = new Box3().setFromObject(guestRig(0.38), true)
        guestTop = Math.max(2.547, bounds.max.y + 0.38)
      }
      const next = look ? guestRig : original
      const changed = next !== rig || small !== face || !slot
      if (next !== rig) {
        scene.remove(rig(0))
        rig = next
        scene.add(rig(0.38))
        c.setAttribute('aria-label', look ? 'Your animated avatar on stage with a microphone' : label)
        size = 0
      }
      face = small
      if (slot !== target) {
        observer.disconnect()
        slot = target
        visible = true
        slot.replaceChildren(c)
        observer.observe(c)
      }
      if (changed) {
        started = performance.now()
        until = started + 1700
        action = 'welcome'
      }
      const prior = size
      updateCanvas(lite)
      if (changed || prior !== size || !c.dataset.ready || quiet) render()
      loop()
    },
    act(which, level) {
      if (!slot || paused) return
      started = performance.now()
      const duration = which === 'dance' ? 6300 : 2180
      until = started + duration
      action = which
      readLevel = level
      render()
      loop()
      clearTimeout(resetAction)
      resetAction = setTimeout(() => {
        if (slot && !paused && quiet) {
          action = 'welcome'
          render()
        }
      }, duration)
    },
    speaking(v) {
      if (v && action === 'laugh') action = 'welcome'
      talk = v
      if (slot) {
        render()
        loop()
      }
    },
    pause(v) {
      paused = v
      if (!v) loop()
    },
  }
}

// Render a small, still portrait only when it is visible in the local gallery.
export function thumbnails(list, modal = document.getElementById('modal')) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting || !target.isConnected) continue
        const index = Number(target.dataset.thumb)
        const avatar = list[index]?.look
        if (!avatar && index !== -1) continue
        const figure = avatar ? makeAvatar(avatar, 3, true)(0.53, -0.08, true) : hostRig()(0.53)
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
