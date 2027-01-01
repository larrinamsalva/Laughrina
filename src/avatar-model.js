import {
  Group,
  Mesh,
  MeshStandardMaterial,
  BufferGeometry,
  Float32BufferAttribute,
  SphereGeometry,
  CylinderGeometry,
  TorusGeometry,
  TubeGeometry,
  CatmullRomCurve3,
  Vector3,
  Color,
} from 'three'
import { group, ball, box, shape, tube, materials, put } from './shapes.js'
import { palettes, colors } from './avatar-catalog.js'

const W = '#fffdf8',
  ink = '#21172e',
  gold = '#ffbd37',
  ruby = '#ed3060',
  navy = '#262658',
  jeans = '#324f9b',
  side = [-1, 1]
const cache = new Map()
function mesh(parent, c, id, make, ...pos) {
  if (!cache.has(id)) cache.set(id, make())
  materials[c] ??= new MeshStandardMaterial({ color: c, roughness: 0.52 })
  return put(parent, new Mesh(cache.get(id), materials[c]), ...pos)
}
function arc(p, c, r, ...points) {
  return mesh(
    p,
    c,
    'arc' + r + '-' + points.join(';'),
    () => new TubeGeometry(new CatmullRomCurve3(points.map((a) => new Vector3(...a))), 10, r, 7, false),
  )
}
function oval(p, c, x, y, z, rx, ry, rz) {
  return mesh(p, c, 'orb', () => new SphereGeometry(1, 32, 22), x, y, z, rx, ry, rz)
}
function loop(p, c, x, y, z, w, h, t = 0.072) {
  return mesh(p, c, 'ring' + t, () => new TorusGeometry(1, t, 8, 32), x, y, z, w, h, (w + h) / 2)
}
function flare(p, c, x, y, z, top, bottom, half, depth = 1) {
  return mesh(
    p,
    c,
    'bell' + top + '-' + bottom,
    () => new CylinderGeometry(top, bottom, 2, 28),
    x,
    y,
    z,
    1,
    half,
    depth,
  )
}
function tint(c, v) {
  const col = new Color(c)
  return '#' + col.lerp(new Color(v > 0 ? '#fff' : '#080319'), Math.abs(v)).getHexString()
}
function star(p, c, x, y, z, r) {
  const a = group(p, x, y, z, r)
  ball(a, c, 0, 0, 0, 0.54, 0.54, 0.15)
  for (let i = 0; i < 5; i++) {
    const point = group(a)
    point.rotation.z = (i * 2 * Math.PI) / 5
    shape('cone', point, c, 0, 0.635, 0, 0.36, 0.47, 0.138)
  }
}
function smile(p, style) {
  const dark = '#541e30',
    pink = '#f56580'
  const m = group(p, 0, -0.353, 0.844)
  m.name = 'smile'
  m.rotation.x = 0.356
  if (style === 1) {
    arc(
      m,
      dark,
      0.022,
      [-0.249, 0.054, -0.026],
      [-0.108, -0.027, 0],
      [0, -0.043, 0.005],
      [0.108, -0.027, 0],
      [0.249, 0.054, -0.026],
    )
    return
  }
  const wide = style === 5
  // Curved enamel and lips wrap around the front of the head.
  function surface(c, key, from, to, top, bottom, offset) {
    mesh(m, c, 'mouth' + style + key, () => {
      const g = new BufferGeometry(),
        v = [],
        indices = []
      for (let i = 0; i <= 22; i++) {
        const t = from + ((to - from) * i) / 22,
          x = t * 0.317,
          z = offset - 0.069 * t * t
        v.push(x, top(t), z, x, bottom(t), z)
        const k = i * 2
        if (i < 22) indices.push(k, k + 1, k + 2, k + 2, k + 1, k + 3)
      }
      g.setAttribute('position', new Float32BufferAttribute(v, 3))
      g.setIndex(indices)
      g.computeVertexNormals()
      return g
    })
  }
  const high = (t) => 0.071 + 0.046 * t * t,
    low = (t) => 0.115 - (wide ? 0.357 : 0.267) * Math.sqrt(Math.max(0, 1 - t * t))
  surface(dark, 'lip', -1, 1, high, low, 0.014)
  surface(
    pink,
    'tongue',
    -0.56,
    0.56,
    (t) => low(t) + 0.073 * (1 - (t * t) / 0.314),
    (t) => low(t) + 0.006,
    0.022,
  )
  const teeth = (a, b) =>
    surface(
      W,
      'enamel' + a,
      a,
      b,
      (t) => high(t) - 0.002,
      (t) => high(t) - 0.078 * (1 - t * t * 0.38),
      0.029,
    )
  if (style === 2) {
    teeth(-0.91, -0.097)
    teeth(0.097, 0.91)
  } else if (style === 3) {
    for (const d of side) box(m, W, d * 0.068, 0.018, 0.024, 0.059, 0.062, 0.024)
  } else teeth(-0.926, 0.926)
  if (style === 4) {
    arc(m, '#969ebd', 0.009, [-0.28, 0.073, -0.011], [0, 0.033, 0.048], [0.28, 0.073, -0.011])
    for (let i = -2; i <= 2; i++)
      box(m, '#ae95ff', i * 0.098, 0.035 + i * i * 0.006, 0.056 - i * i * 0.006, 0.026, 0.023, 0.012)
  }
}
function eyes(h, a, hair, iris) {
  const style = a.eye,
    eyebrow = tint(hair, -0.32)
  for (const d of side) {
    const e = group(h, d * 0.355, -0.018, 0.807)
    e.rotation.y = d * 0.348
    const sclera = group(e)
    const sy = [1, 0.74, 0.97, 1.13, 0.62, 0.78][style]
    if (style === 5) {
      arc(e, ink, 0.029, [-0.178, -0.002, 0], [0, 0.09, 0.056], [0.178, -0.002, 0])
    } else {
      const blink = group(sclera)
      blink.name = 'avatar-blink'
      const eye = group(blink, 0, 0, 0, style === 3 ? 1.06 : 1, sy, 1)
      oval(eye, ink, 0, 0.014, -0.006, 0.218, 0.255, 0.104)
      oval(eye, W, 0, 0, 0.005, 0.211, 0.241, 0.108)
      const pupil = group(eye, -d * 0.019, -0.002, 0.098)
      pupil.name='pupil'+d
      oval(pupil, tint(iris, -0.52), 0, 0, 0, 0.153, 0.198, 0.045)
      oval(pupil, iris, 0, -0.014, 0.017, 0.144, 0.178, 0.041)
      oval(pupil, '#191428', 0, 0.012, 0.046, 0.104, 0.144, 0.029)
      ball(pupil, W, -0.05, 0.087, 0.075, 0.045, 0.052, 0.014)
      ball(pupil, '#e9faff', 0.063, -0.063, 0.074, 0.02, 0.021, 0.01)
      if (style === 2)
        for (let k = 0; k < 3; k++) {
          const x = 0.133 + 0.027 * k,
            y = 0.193 - 0.037 * k
          arc(
            eye,
            ink,
            0.016,
            [x * d, y, 0.019],
            [(x + 0.036) * d, y + 0.019, 0.026],
            [(x + 0.068) * d, y + 0.068 - 0.014 * k, 0.024],
          )
        }
    }
    const brow = group(h, d * 0.36, 0.319, 0.753)
    brow.name='brow'+d
    brow.rotation.y = d * 0.33
    brow.rotation.x = -0.32
    arc(brow, eyebrow, 0.032, [-0.149 * d, 0, 0.046], [0.019 * d, 0.061, 0.046], [0.19 * d, 0.015, 0.01])
  }
}
function specs(h, k, c) {
  if (!k) return
  const frame = group(h, 0, -0.017, 1.018)
  arc(frame, c, 0.026, [-0.085, 0, 0], [0, 0.024, 0], [0.085, 0, 0])
  for (const d of side) {
    const a = group(frame, 0.37 * d, 0, -0.025)
    a.rotation.y = d * 0.141
    if (k === 1 || k === 4) {
      loop(a, c, 0, 0, 0, 0.294, 0.28, 0.095)
      if (k === 4) {
        ball(a, '#292241', 0, 0, 0, 0.289, 0.275, 0.026)
        arc(a, '#8789cb', 0.015, [-0.12, 0.06, 0.032], [-0.08, 0.12, 0.036], [0.01, 0.174, 0.031])
      }
    } else if (k === 5) {
      const lens = shape('heart', a, c, 0, 0.01, -0.04, 0.27, 0.276, 0.092)
      lens.rotation.z = -0.1 * d
      shape('heart', a, '#341954', 0, 0.014, 0.013, 0.231, 0.223, 0.05)
    } else {
      const tip = k === 3 ? 0.108 : 0
      arc(
        a,
        c,
        0.028,
        [-0.286 * d, 0.16, 0],
        [-0.272 * d, -0.15, 0],
        [-0.18 * d, -0.226, 0],
        [0.162 * d, -0.226, 0],
        [0.264 * d, -0.15, 0],
        [(0.308 + tip) * d, 0.195 + tip, 0],
        [0.212 * d, 0.227, 0],
        [-0.22 * d, 0.227, 0],
        [-0.286 * d, 0.16, 0],
      )
    }
    arc(h, c, 0.025, [0.66 * d, 0.055, 0.963], [0.915 * d, 0.073, 0.411], [0.97 * d, 0.065, 0.054])
  }
}
function head(p, a, skin, hair, iris, frames) {
  const [width, height, taper, flat] = [
    [1, 1, 0.012, 0],
    [0.932, 1.082, 0.028, 0],
    [1.018, 1, 0.01, 0.21],
    [1, 0.98, 0.182, 0.045],
    [1.105, 0.956, 0.009, 0],
    [0.95, 1.014, 0.167, 0.074],
  ][a.head]
  const h = group(p, 0, 0.716, 0, width, height, 1)
  h.name = 'avatar-head'
  mesh(
    h,
    skin,
    'face' + a.head,
    () => {
      const g = new SphereGeometry(1, 40, 28),
        s = g.attributes.position
      for (let i = 0; i < s.count; i++) {
        const y = s.getY(i)
        s.setX(i, s.getX(i) * (0.973 + taper * y + flat * y * y * 2.7))
      }
      g.computeVertexNormals()
      return g
    },
    0,
    0,
    0,
    1,
    0.96,
    0.89,
  )
  for (const d of side) {
    const ear = group(h, 0.96 * d, -0.123, 0)
    ball(ear, skin, 0, 0, 0, 0.164, 0.213, 0.131)
    ball(ear, tint(skin, -0.22), 0.045 * d, 0, 0.093, 0.082, 0.127, 0.04)
    if ([2, 7, 8].includes(a.outfit)) ball(ear, gold, d * 0.025, -0.151, 0.109, 0.067)
    const cheek = group(h, 0.558 * d, -0.253, 0.688)
    cheek.rotation.y = 0.61 * d
    cheek.rotation.x = 0.25
    ball(
      cheek,
      '#' + new Color(skin).lerp(new Color('#fa5568'), 0.26).getHexString(),
      0,
      0,
      0,
      0.119,
      0.061,
      0.012,
    )
    if (a.facial === 5)
      for (let i = 0; i < 4; i++)
        ball(cheek, tint(skin, -0.49), i * 0.067 - 0.147, 0.028 * Math.cos(i * 3), 0.028, 0.017)
  }
  eyes(h, a, hair, iris)
  ball(h, skin, 0, -0.18, 0.901, 0.094, 0.076, 0.096)
  smile(h, a.mouth)
  if (a.facial > 0 && a.facial < 5) {
    if (a.facial <= 3)
      for (const d of side) ball(h, hair, d * 0.17, -0.261, 0.898, 0.19, 0.044, 0.038).rotation.z = -d * 0.046
    if (a.facial >= 2) {
      const n = a.facial === 3 ? 10 : 3
      for (let i = -n; i <= n; i++) {
        const t = i * 0.122
        ball(
          h,
          hair,
          0.742 * Math.sin(t),
          -0.714 + 0.41 * (1 - Math.cos(t)),
          0.58 - 0.319 * (1 - Math.cos(t)),
          0.148,
          a.facial === 4 ? 0.104 : 0.219,
          0.16,
        )
      }
    }
  }
  specs(h, a.glasses, frames)
  styleHair(h, a.hair, hair, a.hat)
  headwear(h, a.hat, palettes.paint[a.hatColor].color, a.hair)
}

function styleHair(h, style, c, hat) {
  if (style === 10) return
  const accent = tint(c, 0.076),
    shade = tint(c, -0.216)
  const cropped = style === 9
  const a = group(h, 0, 0, 0)
  // A varying hairline leaves the forehead clear while covering the back of the head.
  mesh(
    a,
    c,
    'cap' + cropped,
    () => {
      const faces = [],
        points = []
      for (let j = 0; j <= 15; j++)
        for (let i = 0; i <= 40; i++) {
          const t = (i * Math.PI) / 20,
            f = Math.cos(t)
          const edge =
            f > 0.51 ? 1.013 - 0.066 * f + (cropped ? -0.15 : 0) : Math.min(2.51, 1.025 + (0.51 - f) * 2.34)
          const r = (edge * j) / 15
          const inset = j === 15 ? 0.772 : j === 14 ? 0.957 : 1
          points.push(inset * Math.sin(r) * Math.sin(t), inset * Math.cos(r), inset * Math.sin(r) * f)
          if (j < 15 && i < 40) {
            const n = j * 41 + i
            faces.push(n, n + 41, n + 1, n + 1, n + 41, n + 42)
          }
        }
      const g = new BufferGeometry()
      g.setAttribute('position', new Float32BufferAttribute(points, 3))
      g.setIndex(faces)
      g.computeVertexNormals()
      return g
    },
    0,
    0.03,
    -0.044,
    cropped ? 1.014 : 1.056,
    cropped ? 0.98 : 1.028,
    cropped ? 0.957 : 1.012,
  )
  if (cropped) return
  const tall = !hat || [7, 8].includes(hat)
  if (!tall) {
    a.scale.set(0.954, 0.929, 0.966)
    a.position.y = -0.037
  }
  if (tall && [0, 1, 3, 5, 7, 8].includes(style)) {
    for (let i = 0; i < 4; i++) {
      const x = -0.477 + i * 0.093
      ball(a, i === 2 ? accent : c, x, 0.673 + i * 0.073, 0.598 - i * 0.077, 0.551, 0.242, 0.246).rotation.z =
        0.452
    }
    ball(a, c, 0.653, 0.518, 0.45, 0.232, 0.51, 0.318).rotation.z = 0.56
  }
  if (style === 1 || style === 4 || style === 11) {
    const long = style !== 4
    oval(a, shade, 0, long ? -0.296 : -0.106, -0.637, 1.055, long ? 1.155 : 0.916, 0.561)
    for (const d of side) {
      for (let i = 0; i < 4; i++) {
        const lock = group(a, d * (0.905 - i * 0.058), -0.241, -0.053 - i * 0.259)
        ball(
          lock,
          i === 1 ? accent : c,
          0.012 * d,
          long ? -0.088 : 0,
          0,
          0.298,
          long ? 1.062 : 0.754,
          0.378,
        ).rotation.z = 0.129 * d
        if (long) ball(lock, c, 0.042 * d, -0.827, -0.014, 0.269, 0.456, 0.338).rotation.z = -0.426 * d
      }
      if (style === 11) {
        for (let i = 0; i < 3; i++)
          for (let j = 0; j < 7; j++) {
            const x = 0.754 + 0.126 * i + Math.sin(j * 0.96 + i) * 0.046
            ball(a, c, x * d, 0.476 - j * 0.265, 0.48 - i * 0.187, 0.113, 0.203, 0.135)
            if (j === 5) tube(a, gold, d * x, 0.483 - j * 0.265, 0.48 - i * 0.187, 0.12, 0.047, 0.137)
          }
      } else {
        ball(a, c, 0.891 * d, 0.093, 0.347, 0.163, 0.564, 0.255).rotation.z = 0.129 * d
        ball(a, c, 0.958 * d, -0.454, 0.307, 0.179, 0.397, 0.231).rotation.z = 0.181 * d
        if (long) ball(a, c, 0.927 * d, -0.831, 0.273, 0.181, 0.359, 0.204).rotation.z = -0.345 * d
      }
    }
    if (style === 4 && tall) {
      for (let j = 0; j < 6; j++)
        ball(a, j === 1 ? accent : c, (j - 2.5) * 0.239, 0.784, 0.693, 0.202, 0.324, 0.189).rotation.z = 0.174
    }
  }
  if (style === 2 || style === 6) {
    const big = style === 6,
      rows = big ? 4 : 3
    for (let k = 0; k < rows; k++)
      for (let i = 0; i < 11; i++) {
        const t = (i * Math.PI * 2) / 11 + 0.33 * k
        const scale = big ? 0.327 : 0.241,
          r = (0.979 - 0.147 * k) * (big ? 1 : 0.906)
        if (!tall && (k > 0 || (Math.cos(t) > 0.476 && hat !== 4))) continue
        const x = Math.sin(t) * r,
          y = 0.287 + 0.226 * k + Math.cos(t) * 0.408 - 0.023 * (i % 3) - (tall ? 0 : 0.085)
        ball(a, i % 5 === 0 ? accent : c, x, y, Math.cos(t) * r * 0.88 - 0.102, scale, scale, scale)
      }
    if (tall) ball(a, c, 0, 0.932, -0.133, 0.663, big ? 0.51 : 0.297, 0.617)
    if (big)
      ball(a, c, 0, tall ? 0.22 : -0.125, -0.505, tall ? 1.124 : 1.025, tall ? 0.913 : 0.724, tall ? 0.811 : 0.686)
  }
  if (style === 3)
    for (const d of side) {
      const bun = group(a, d * (tall ? 0.814 : 1.006), tall ? 0.826 : 0.33, -0.33, tall ? 1 : 0.76)
      ball(bun, c, 0, 0, 0, 0.43, 0.442, 0.42)
      for (let j = 0; j < 3; j++)
        ball(bun, j === 1 ? accent : c, (j - 1) * 0.147, 0.047, 0.17, 0.193, 0.37, 0.231).rotation.z = 0.18 * d
    }
  if (style === 5) {
    const pony = group(a, 0, tall ? 0.73 : 0.062, -0.909)
    ball(pony, gold, 0, 0, 0, 0.352)
    for (let i = -1; i <= 1; i++)
      ball(pony, i === 0 ? accent : c, i * 0.156, -0.538, -0.304, 0.28, 0.866, 0.292).rotation.x = 0.166
  }
  if (style === 7)
    for (const d of side) {
      for (let k = 0; k < 7; k++) {
        const x = d * (0.892 + 0.043 * Math.sin(k * 3.5)),
          y = -0.306 - k * 0.171
        ball(a, c, x, y, 0.217, 0.181, 0.221, 0.167).rotation.z = k % 2 ? 0.62 : -0.62
      }
      tube(a, ruby, d * 0.924, -1.293, 0.217, 0.16, 0.063, 0.163)
      ball(a, c, 0.934 * d, -1.451, 0.214, 0.123, 0.164, 0.11)
    }
  if (style === 8 && tall)
    for (let i = -3; i < 4; i++) {
      const sp = group(a, i * 0.248, 0.926 - i * i * 0.028, 0)
      sp.rotation.z = -i * 0.18
      shape('cone', sp, i === -2 ? accent : c, 0, 0, 0, 0.25, 0.422, 0.35)
    }
}
function headwear(h, k, c, hair) {
  if (!k) return
  const p = group(h, 0, [2, 6].includes(hair) ? 0.056 : 0, 0)
  const trim = tint(c, -0.33)
  if (k === 1 || k === 2) {
    oval(p, c, 0, 0.632, -0.057, 1.18, 0.694, 1.128)
    if (k === 1) {
      oval(p, trim, 0, 0.595, 0.787, 1.042, 0.092, 0.705)
      oval(p, c, 0, 0.627, 0.795, 1.038, 0.084, 0.701)
      ball(p, trim, 0, 1.328, 0, 0.114, 0.065, 0.114)
      star(p, W, 0, 0.921, 1.014, 0.181)
    } else {
      tube(p, trim, 0, 0.612, -0.036, 1.18, 0.116, 1.154)
      ball(p, W, 0, 1.344, 0, 0.198)
      box(p, W, 0, 0.604, 1.114, 0.131, 0.104, 0.028)
    }
  }
  if (k === 3 || k === 5 || k === 6) {
    const b = group(p, 0, 0.683, -0.04)
    oval(b, c, 0, 0, 0, k === 5 ? 1.48 : 1.326, 0.092, 1.262)
    if (k === 3) {
      flare(b, c, 0, 0.291, 0, 0.881, 1.077, 0.329)
      for (const d of side) ball(b, c, d * 0.391, 0.593, 0, 0.468, 0.115, 0.822)
    } else if (k === 5) oval(b, c, 0, 0.062, 0, 1.058, 0.607, 1.027)
    else {
      flare(b, c, 0, 0.392, 0, 0.993, 0.919, 0.425)
      tube(b, c, 0, 0.828, 0, 0.995, 0.042, 0.995)
    }
    tube(b, k === 3 ? '#603721' : trim, 0, 0.141, 0, k === 6 ? 0.973 : 1.077, 0.09, k === 6 ? 0.973 : 1.051)
    if (k === 5) {
      shape('heart', b, ruby, 0.418, 0.184, 0.999, 0.146)
      shape('heart', b, ruby, 0.601, 0.174, 0.882, 0.144)
    } else star(b, gold, 0, 0.157, k === 6 ? 0.984 : 1.055, 0.124)
  }
  if (k === 4) {
    const crown = group(p, 0, 0.661, -0.026)
    tube(crown, c, 0, 0.072, 0, 0.854, 0.118, 0.85)
    for (let i = 0; i < 9; i++) {
      const t = (i * 2 * Math.PI) / 9,
        s = group(crown, 0.72 * Math.sin(t), 0.21, 0.72 * Math.cos(t))
      shape('cone', s, c, 0, 0, 0, 0.283, 0.252, 0.283)
      ball(s, gold, 0, 0.238, 0, 0.061)
    }
    ball(crown, ruby, 0, 0.106, 0.863, 0.105, 0.137, 0.084)
  }
  if (k === 7) {
    if (hair === 6) p.scale.set(1.135, 1.175, 1)
    loop(p, c, 0, 0.136, 0, 1.044, 1.034, 0.068)
    for (const d of side) {
      const ear = group(p, d * 0.68, 1.053, 0)
      ear.rotation.z = -0.33 * d
      shape('cone', ear, c, 0, 0, 0, 0.391, 0.409, 0.273)
      shape('cone', ear, '#ff94b3', 0, -0.052, 0.099, 0.245, 0.255, 0.202)
    }
  }
  if (k === 8) {
    const bow = group(p, 0.617, 0.791, hair === 6 ? 0.985 : 0.697)
    bow.rotation.z = -0.498
    for (const d of side) ball(bow, c, 0.257 * d, 0, 0, 0.218, 0.266, 0.153).rotation.z = -d * 0.264
    ball(bow, trim, 0, 0, 0.121, 0.147)
  }
}

function clothes(root, a, c, skin, shoeColor) {
  const k = a.outfit,
    trim = tint(c, -0.31),
    dress = k === 2 || k === 8,
    jacket = [1, 5, 7].includes(k)
  const base = group(root, 0, -0.795, 0)
  const pants = k === 3 ? c : k === 9 ? W : k === 11 ? trim : k === 5 || k === 7 ? '#28263a' : jeans
  const armColor = k === 3 || k === 9 ? W : c
  const shirt = jacket || k === 3 || k === 9 ? W : c
  const zip = k === 11 || k === 9
  // Rounded shoulders, sleeves, hem and waist are separate layers on the same rig.
  ball(base, pants, 0, -0.426, 0, 0.47, 0.248, 0.31)
  tube(base, skin, 0, 0.544, 0, 0.206, 0.205, 0.186)
  oval(base, shirt, 0, -0.028, 0, 0.553, 0.582, 0.364)
  flare(base, shirt, 0, -0.119, 0, 0.523, 0.543, 0.271, 0.66)
  ball(base, trim, 0, 0.45, 0.044, 0.295, 0.066, 0.25)
  if (k === 0) {
    ball(base, trim, 0, 0.382, -0.156, 0.631, 0.221, 0.415)
    for (const d of side) {
      arc(base, W, 0.021, [d * 0.143, 0.45, 0.303], [d * 0.129, 0.342, 0.346], [d * 0.151, 0.229, 0.36])
      ball(base, gold, d * 0.151, 0.215, 0.362, 0.032)
    }
    star(base, gold, 0, -0.019, 0.386, 0.182)
    box(base, trim, 0, -0.29, 0.348, 0.26, 0.092, 0.018)
  }
  if (jacket) {
    for (const d of side) {
      const lapel = group(base, d * 0.31, 0.029, 0.197)
      lapel.rotation.z = 0.057 * d
      box(lapel, c, 0, 0, 0, 0.208, 0.407, 0.144)
      box(lapel, k === 1 ? tint(c, 0.144) : trim, -d * 0.104, 0.167, 0.141, 0.063, 0.255, 0.04).rotation.z =
        -0.4 * d
      if (k !== 5) {
        box(lapel, trim, 0.036 * d, -0.151, 0.157, 0.109, 0.082, 0.028)
        ball(lapel, gold, 0.036 * d, -0.125, 0.197, 0.024)
      }
    }
    if (k === 5) {
      for (const d of side) ball(base, ruby, 0.102 * d, 0.295, 0.392, 0.103, 0.084, 0.054)
      ball(base, ink, 0, 0.292, 0.429, 0.058)
      for (let i = 0; i < 3; i++) ball(base, ink, 0, 0.098 - 0.16 * i, 0.375, 0.029)
    } else if (k === 7) for (let i = 0; i < 3; i++) ball(base, '#e9f5ff', 0.418, 0.221 - i * 0.086, 0.355, 0.032)
    else shape('heart', base, ruby, 0, 0.092, 0.37, 0.089)
  }
  if (dress) {
    flare(base, c, 0, -0.453, 0, 0.435, 0.802, 0.432, 0.733)
    flare(base, trim, 0, -0.86, 0, 0.787, 0.814, 0.047, 0.732)
    tube(base, k === 2 ? gold : W, 0, -0.111, 0, 0.562, 0.061, 0.382)
    if (k === 2) {
      for (const d of side) ball(base, '#ffe482', d * 0.151, -0.109, 0.4, 0.15, 0.109, 0.059)
      ball(base, gold, 0, -0.094, 0.424, 0.071)
      for (let j = -2; j <= 2; j++) star(base, W, j * 0.263, -0.641, 0.522 - 0.046 * j * j, 0.072)
    } else
      for (let j = 0; j < 9; j++) {
        const x = j % 2 ? -0.402 + (0.228 * (j - 1)) / 2 : -0.48 + (0.229 * j) / 2,
          y = j % 2 ? -0.4 : -0.707
        const radius = j % 2 ? 0.596 : 0.726
        const f = group(base, x, y, 0.732 * Math.sqrt(radius * radius - x * x) + 0.018)
        f.rotation.y = 0.79 * Math.asin(x / radius)
        f.rotation.x = -0.294
        for (let i = 0; i < 5; i++) ball(f, W, 0.059 * Math.sin(i * 1.257), 0.059 * Math.cos(i * 1.257), 0, 0.049)
        ball(f, gold, 0, 0, 0.053, 0.037)
      }
  }
  if (k === 3) {
    for (const d of side) {
      box(base, c, d * 0.263, 0.223, 0.276, 0.066, 0.266, 0.057).rotation.z = -d * 0.241
      ball(base, gold, d * 0.212, 0.119, 0.391, 0.041)
    }
    box(base, c, 0, -0.161, 0.303, 0.33, 0.296, 0.073)
    box(base, trim, 0, -0.112, 0.396, 0.176, 0.119, 0.022)
    tube(base, c, 0, -0.38, 0, 0.541, 0.104, 0.358)
  }
  if (k === 4) {
    star(base, W, 0, 0.062, 0.392, 0.236)
    for (const d of side) box(base, W, d * 0.286, -0.237, 0.361, 0.122, 0.034, 0.02)
  }
  if (k === 6 || k === 10) {
    const band = k === 6 ? [ruby, '#ff8938', '#ffdf4c', '#41cb85', '#4cb9ff', '#ae76ff'] : [trim, W, trim]
    band.forEach((color, i) => {
      tube(base, color, 0, 0.115 - i * 0.083, 0, 0.562, 0.043, 0.384)
    })
  }
  if (zip) {
    box(base, trim, 0, -0.025, 0.371, 0.022, 0.393, 0.026)
    box(base, gold, 0, 0.267, 0.394, 0.048, 0.072, 0.025)
    if (k === 9) {
      tube(base, c, 0, -0.364, 0, 0.571, 0.064, 0.364)
      box(base, navy, 0.242, 0.08, 0.347, 0.165, 0.137, 0.044)
      for (let i = -1; i <= 1; i++)
        ball(base, [ruby, gold, '#39e7ae'][i + 1], 0.242 + i * 0.088, 0.103, 0.398, 0.035)
    } else for (const d of side) box(base, W, d * 0.244, 0.122, 0.344, 0.221, 0.04, 0.025).rotation.z = 0.266 * d
  }
  for (const d of side) {
    const arm = group(base, 0.508 * d, 0.304, 0)
    arm.name = 'sleeve' + d
    const short = [2, 3, 4, 6, 8].includes(k)
    ball(arm, short ? skin : armColor, 0, -0.37, 0, 0.162, 0.403, 0.175)
    if (!short) tube(arm, k === 9 ? c : trim, 0, -0.623, 0, 0.159, 0.083, 0.164)
    ball(arm, armColor, 0, -0.116, 0, dress ? 0.237 : 0.19, 0.245, 0.212)
    if (k === 4 || k === 9 || k === 11) tube(arm, k === 9 ? c : W, 0, -0.241, 0, 0.174, 0.036, 0.189)
    ball(arm, skin, 0, -0.798, 0, 0.164, 0.185, 0.177)
    ball(arm, skin, -0.101 * d, -0.74, 0.088, 0.079, 0.108, 0.084)
    if (k === 7) tube(arm, '#ffe382', 0, -0.7, 0, 0.166, 0.041, 0.172)
    const leg = group(base, d * 0.252, -0.426, 0)
    leg.name = 'leg' + d
    const lc = dress ? skin : pants
    ball(leg, lc, 0, -0.322, 0, 0.215, 0.462, 0.266)
    flare(leg, lc, 0, -0.457, 0, 0.205, 0.161, 0.257, 1.17)
    if (k === 11 || k === 9) box(leg, k === 9 ? c : W, d * 0.129, -0.435, 0.156, 0.041, 0.229, 0.039)
    if (!dress) tube(leg, tint(lc, -0.18), 0, -0.682, 0, 0.194, 0.049, 0.221)
    shoe(leg, a.shoe, shoeColor, d, skin)
  }
}
function shoe(parent, k, c, d, skin) {
  const g = group(parent, 0, -0.823, 0.04)
  g.rotation.y = d * 0.09
  const sole = k === 2 ? '#492533' : k === 3 ? ink : W
  const low = k === 3 || k === 4,
    skate = k === 5
  if (skate) g.position.y += 0.094
  if ([1, 2, 5].includes(k)) {
    const h = k === 2 ? 0.223 : 0.122
    tube(g, c, 0, h, -0.014, 0.212, h, 0.245)
    tube(g, k === 2 ? '#f9d59a' : W, 0, h * 2, -0.014, 0.221, 0.043, 0.251)
  }
  oval(g, k === 4 ? skin : c, 0, -0.011, 0.091, 0.251, low ? 0.121 : 0.169, 0.397)
  oval(g, sole, 0, -0.129, 0.094, 0.263, 0.061, 0.412)
  if (k === 0 || k === 1 || k === 5) {
    ball(g, W, 0, -0.04, 0.365, 0.221, 0.114, 0.157)
    for (let i = 0; i < 2; i++)
      box(g, W, 0, 0.144 - i * 0.021, 0.206 + i * 0.085, 0.118, 0.021, 0.025).rotation.y = i ? 0.1 : -0.1
  } else if (k === 2) {
    box(g, gold, 0, 0.21, 0.228, 0.079, 0.047, 0.023)
  } else if (k === 4) {
    for (let i = 0; i < 2; i++) ball(g, c, 0, 0.018, 0.119 + 0.184 * i, 0.258, 0.119, 0.064)
  } else {
    ball(g, skin, 0, 0.06, 0.019, 0.172, 0.078, 0.166)
    shape('heart', g, gold, 0, 0.085, 0.373, 0.061)
  }
  if (skate)
    for (const s of side)
      for (const z of [-0.11, 0.34]) {
        const t = tube(g, navy, s * 0.182, -0.199, z, 0.094, 0.051, 0.094)
        t.rotation.z = Math.PI / 2
        ball(g, ruby, s * 0.221, -0.199, z, 0.056)
      }
}
export function makeAvatar(a, pose = 2, studio = false) {
  const shade = (k) => palettes[colors[k]][a[k]].color
  const root = new Group(),
    turn = group(root),
    body = group(turn)
  const [width, height] = [
    [1, 1],
    [0.9, 0.88],
    [1.23, 1.01],
    [0.964, 1.17],
    [1.19, 0.94],
    [1.14, 1.115],
  ][a.build]
  const pivot = group(body, 0, 0.24 * (height - 1), 0, width, height, 1)
  clothes(pivot, a, shade('cloth'), shade('skin'), shade('shoes'))
  head(body, a, shade('skin'), shade('hairColor'), shade('iris'), shade('frames'))
  const lift = (height - 1) * 1.993
  const parts = []
  body.traverse((n) => {
    if (n.name) parts.push(n)
  })
  if (studio) {
    tube(turn, '#6543bc', 0, -2.308, 0, 1.505, 0.093, 1.505)
    tube(turn, '#d1bdfc', 0, -2.213, 0, 1.511, 0.026, 1.511)
    tube(turn, '#9e84ec', 0, -2.184, 0, 1.364, 0.014, 1.364)
    ball(turn, '#8066cd', 0, -2.161, 0, 0.824, 0.014, 0.507)
  }
  return (time = 0, rotation = 0, quiet = false) => {
    const t = quiet || pose === 3 ? 0.56 : time,
      beat = Math.sin(t * 4.1),
      wave = Math.sin(t * 5),
      jump = Math.max(0, Math.sin(t * 3.6))
    root.rotation.x = studio ? 0.109 : 0.075
    turn.rotation.y = rotation
    body.position.y = lift + (pose === 1 ? jump * 0.287 : pose === 0 ? 0.056 * Math.abs(beat) : 0)
    body.rotation.z = pose === 0 ? beat * 0.098 : 0
    for (const bone of parts) {
      const k = bone.name,
        d = k.endsWith('-1') ? -1 : 1
      if (k === 'avatar-blink')
        bone.scale.y = Math.max(0.065, Math.min(1, Math.abs(((t + 0.83) % 3.79) - 1.92) * 11))
      if (k === 'avatar-head') {
        bone.rotation.z = pose === 0 ? beat * 0.158 : pose === 2 ? 0.053 : -0.022
        bone.rotation.y = quiet || pose === 3 ? 0 : Math.sin(t * 1.5) * 0.089
      }
      if (k.startsWith('sleeve')) {
        bone.rotation.z =
          d *
          (pose === 2 && d === 1
            ? 1.99 + wave * 0.222
            : pose === 0
              ? 1.15 + beat * d * 0.691
              : pose === 1
                ? 1.18 + jump * 0.779
                : 0.279)
        bone.rotation.x = pose === 2 && d === 1 ? -0.18 : -0.061
        bone.rotation.y = -d * (pose === 2 && d === 1 ? 0.64 : 0.176)
        bone.position.z = pose === 2 && d === 1 ? 0.16 : 0.064
      }
      if (k.startsWith('leg')) bone.rotation.x = pose === 0 ? beat * d * 0.42 : pose === 1 ? jump * d * 0.243 : 0
    }
    return root
  }
}
