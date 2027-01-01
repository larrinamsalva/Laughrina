import { Matrix4, Matrix3 } from 'three'
// In low graphics mode, project the same meshes to a small depth buffer on the CPU.
export function software(canvas, width = 384, height = 300) {
  const ctx = canvas.getContext('2d')
  const W = (canvas.width = width),
    H = (canvas.height = height)
  const frame = ctx.createImageData(W, H),
    dep = new Float32Array(W * H)
  const pos = new Matrix4(),
    norm = new Matrix3(),
    vec = new Float32Array(32000)
  return (scene, camera) => {
    frame.data.fill(0)
    dep.fill(1e5)
    scene.updateMatrixWorld()
    scene.traverse((obj) => {
      if (!obj.isMesh) return
      const { attributes, index } = obj.geometry,
        p = attributes.position.array,
        n = attributes.normal.array
      const m = pos.multiplyMatrices(camera.projectionMatrix, obj.matrixWorld).elements,
        mn = norm.getNormalMatrix(obj.matrixWorld).elements
      for (let i = 0, j = 0; i < p.length; i += 3, j += 4) {
        let x = p[i],
          y = p[i + 1],
          z = p[i + 2]
        vec[j] = ((1 + m[0] * x + m[4] * y + m[8] * z + m[12]) * W) / 2
        vec[j + 1] = ((1 - m[1] * x - m[5] * y - m[9] * z - m[13]) * H) / 2
        vec[j + 2] = -m[2] * x - m[6] * y - m[10] * z - m[14]
        x = n[i]
        y = n[i + 1]
        z = n[i + 2]
        const a = mn[0] * x + mn[3] * y + mn[6] * z,
          b = mn[1] * x + mn[4] * y + mn[7] * z,
          c = mn[2] * x + mn[5] * y + mn[8] * z
        vec[j + 3] = 0.71 + (0.4 * (-0.42 * a + 0.68 * b + 0.51 * c)) / Math.sqrt(a * a + b * b + c * c || 1)
      }
      const col = obj.material.color.clone().convertLinearToSRGB(),
        r = col.r * 255,
        g = col.g * 255,
        b = col.b * 255
      const ix = index?.array,
        count = ix ? ix.length : p.length / 3
      for (let k = 0; k < count; k += 3) {
        const i0 = (ix ? ix[k] : k) * 4,
          i1 = (ix ? ix[k + 1] : k + 1) * 4,
          i2 = (ix ? ix[k + 2] : k + 2) * 4
        const x = vec[i0],
          y = vec[i0 + 1],
          u = vec[i1] - x,
          v = vec[i1 + 1] - y,
          s = vec[i2] - x,
          t = vec[i2 + 1] - y
        const area = u * t - v * s
        if (area >= -0.002) continue
        const x0 = Math.max(0, Math.ceil(x + Math.min(0, u, s))),
          x1 = Math.min(W - 1, x + Math.max(0, u, s)),
          y0 = Math.max(0, Math.ceil(y + Math.min(0, v, t))),
          y1 = Math.min(H - 1, y + Math.max(0, v, t))
        for (let yy = y0; yy <= y1; yy++)
          for (let xx = x0; xx <= x1; xx++) {
            const h = ((xx - x) * t - (yy - y) * s) / area,
              l = ((yy - y) * u - (xx - x) * v) / area,
              a = 1 - h - l
            if (a < -0.0001 || h < -0.0001 || l < -0.0001) continue
            const z = -(vec[i0 + 2] * a + vec[i1 + 2] * h + vec[i2 + 2] * l),
              idx = yy * W + xx
            if (dep[idx] < z) continue
            dep[idx] = z
            const f = vec[i0 + 3] * a + vec[i1 + 3] * h + vec[i2 + 3] * l
            frame.data[idx * 4] = r * f
            frame.data[idx * 4 + 1] = g * f
            frame.data[idx * 4 + 2] = b * f
            frame.data[idx * 4 + 3] = 255
          }
      }
    })
    ctx.putImageData(frame, 0, 0)
  }
}
