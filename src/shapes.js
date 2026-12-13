import {
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  CylinderGeometry,
  BoxGeometry,
  TorusGeometry,
  ConeGeometry,
  ExtrudeGeometry,
  Shape,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
const geo = {},
  materials = {}
function geometry(kind) {
  if (!geo[kind])
    geo[kind] = {
      ball: () => new SphereGeometry(1, 18, 12),
      box: () => new RoundedBoxGeometry(2, 2, 2, 2, 0.24),
      flat: () => new BoxGeometry(2, 2, 2),
      cone: () => new ConeGeometry(1, 2, 20),
      tube: () => new CylinderGeometry(1, 1, 2, 24),
      ring: () => new TorusGeometry(0.8, 0.2, 8, 24),
      prism: () => new CylinderGeometry(1, 1, 2, 3),
      heart: () => {
        const s = new Shape()
        s.moveTo(0, -1)
        s.bezierCurveTo(-2, 0, -0.85, 1.65, 0, 0.65)
        s.bezierCurveTo(0.85, 1.65, 2, 0, 0, -1)
        return new ExtrudeGeometry(s, {
          depth: 0.36,
          bevelSegments: 3,
          steps: 1,
          bevelSize: 0.15,
          bevelThickness: 0.15,
          curveSegments: 9,
        })
      },
    }[kind]()
  return geo[kind]
}
const put = (parent, o, x = 0, y = 0, z = 0, a = 1, b = a, c = a) => {
  parent.add(o)
  o.position.set(x, y, z)
  o.scale.set(a, b, c)
  return o
}
const group = (p, ...v) => put(p, new Group(), ...v)
function shape(k, p, color, ...v) {
  materials[color] ??= new MeshStandardMaterial({ color, roughness: 0.48, metalness: 0.04 })
  return put(p, new Mesh(geometry(k), materials[color]), ...v)
}
const ball = (...v) => shape('ball', ...v),
  box = (...v) => shape('box', ...v),
  tube = (...v) => shape('tube', ...v),
  ring = (...v) => shape('ring', ...v)

export { put, group, shape, ball, box, tube, ring, materials }
