// Optional regeneration of the checked-in selection previews. Requires ImageMagick 7.
import { execFileSync } from 'node:child_process'
import { OrthographicCamera } from 'three'
import { software } from '../src/software.js'
import { makeAvatar } from '../src/avatar-model.js'
import { looks, standard } from '../src/avatar-catalog.js'
import { mkdirSync, existsSync } from 'node:fs'
mkdirSync('public/looks', { recursive: true })
const frames = {
  head: [0.71, 1.27, 0, 0],
  hair: [0.50, 1.90, -0.46, 0],
  eye: [0.68, 0.798, 0, 0],
  mouth: [0.288, 0.546, 0, 0],
  build: [0, 2.498, 0, 0],
  outfit: [-0.903, 1.147, -0.173, 0],
  shoe: [-1.7, 0.668, -0.49, 0.161],
  hat: [1.12, 1.64, -0.62, 0],
  glasses: [0.65, 1.056, 0, 0],
  earring: [0.53, 1.25, -0.16, 0],
  bow: [1.02, 1.30, -0.05, 0],
  facial: [0.528, 1.044, -0.07, 0],
  full: [0, 2.59, -0.27, 0],
  portrait: [0.705, 1.416, 0, 0],
}
const resize = process.argv.includes('--full')
const width = resize ? 930 : 370
let buffer
const ctx = { createImageData: () => ({ data: new Uint8ClampedArray(width * width * 4) }), putImageData() {} }
const render = software({ getContext: () => ctx }, width, width)
function photo(a, kind, n, path) {
  const [y, r, angle, x] = frames[kind]
  const cam = new OrthographicCamera(x - r, x + r, y + r, y - r, 0.1, 80)
  const t = makeAvatar(a, kind === 'full' ? 2 : 3, kind === 'full')(0.68, kind === 'hair' && n === 5 ? -1.05 : angle, false)
  if (kind === 'outfit') t.rotation.x = -0.09
  render(t, cam)
  execFileSync(
    'magick',
    [
      '-size',
      width + 'x' + width,
      '-depth',
      '8',
      'rgba:-',
      '-resize',
      resize ? '560x560' : '172x172',
      '-quality',
      '93',
      path,
    ],
    { input: buffer },
  )
}
ctx.putImageData = (f) => (buffer = f.data)
if (resize) {
  for (const [i, attrs] of [
    {},
    { eye: 1, hair: 5, hat: 1, skin: 7, outfit: 8, glasses: 1, shoe: 3 },
    { eye: 0, hair: 2, hat: 0, skin: 4, outfit: 7, glasses: 2, facial: 3, head: 2, shoe: 2 },
    { eye: 3, hair: 3, skin: 5, outfit: 3, hat: 8, shoe: 5, head: 3 },
    { hair: 6, skin: 8, mouth: 2, eye: 1, build: 3, hat: 4, outfit: 5 },
    { eye: 2, mouth: 4, hair: 0, skin: 2, hat: 0, glasses: 3 },
  ].entries())
    photo({ ...standard(), ...attrs }, 'full', i, '/tmp/gg-' + i + '.png')
} else
  for (const [key, options] of Object.entries(looks)) {
    if (process.argv.includes('--hats') && key !== 'hat') continue
    if (process.argv.includes('--hair') && key !== 'hair') continue
    options.forEach((_, n) => {
      const path = 'public/looks/' + key + n + '.webp'
      if (process.argv.includes('--missing') && existsSync(path)) return
      const a = standard()
      if (key === 'head') a.hair = 10
      if (key === 'build') a.hair = 2
      if (key === 'hat' || key === 'outfit') a.hair = 0
      if (key === 'shoe') a.shoes = 0
      if (key === 'facial') a.eye = 0
      if (key === 'earring') a.hair = 0
      if (key === 'bow') a.hair = 2
      a[key] = n
      photo(a, key, n, path)
    })
  }
