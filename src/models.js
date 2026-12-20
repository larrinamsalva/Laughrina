import { makeAvatar } from './avatar-model.js'
import { Group, Vector3, Mesh, MeshStandardMaterial, TorusGeometry } from 'three'
import { group, shape, ball, box, tube, ring } from './shapes.js'
import { paints } from './data.js'
const dark = '#231939',
  white = '#fff8ee',
  gold = '#ffb831',
  red = '#ff4270',
  mint = '#00cd92',
  blue = '#5686ff',
  wood = '#96452b'
const pair = [-1, 1]
function face(p, x, y, z, size = 1, eyes = true) {
  const g = group(p, x, y, z, size)
  if (eyes)
    for (const d of pair) {
      const e = group(g, 0.39 * d, 0.13, 0)
      e.name = 'blink'
      ball(e, white, 0, 0, 0, 0.228, 0.288, 0.119)
      ball(e, dark, -0.014 * d, -0.018, 0.069, 0.175, 0.219, 0.104)
      ball(e, white, -0.06, 0.063, 0.169, 0.058)
      ball(g, '#ff8471', d * 0.62, -0.14, -0.023, 0.135, 0.067, 0.05)
    }
  ball(g, '#471e42', 0, -0.22, 0, 0.253, 0.188, 0.07)
  ball(g, '#ff6287', 0, -0.314, 0.058, 0.154, 0.083, 0.026)
  box(g, white, 0, -0.102, 0.07, 0.176, 0.052, 0.022)
  return g
}
function flower(p, x, y, z, c, s = 0.25) {
  const g = group(p, x, y, z, s)
  tube(g, '#229847', 0, -0.74, 0, 0.08, 0.81, 0.08)
  ball(g, mint, 0.25, -0.92, 0, 0.34, 0.14, 0.15).rotation.z = 0.52
  for (let i = 0; i < 6; i++) ball(g, c, 0.48 * Math.sin(i * 1.047), 0.48 * Math.cos(i * 1.047), 0.055, 0.335)
  ball(g, gold, 0, 0, 0.26, 0.36)
  return g
}
function gear(p, x, y, z, color, r) {
  const g = group(p, x, y, z, r)
  ring(g, color, 0, 0, 0, 1, 1, 0.95)
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5
    shape('flat', g, color, 1.04 * Math.sin(a), 1.04 * Math.cos(a), 0, 0.14, 0.16, 0.18).rotation.z = -a
  }
  box(g, color, 0, 0, 0, 0.73, 0.105, 0.125)
  box(g, color, 0, 0, 0, 0.105, 0.73, 0.125)
  ball(g, dark, 0, 0, 0.125, 0.22, 0.22, 0.1)
  return g
}
function wheel(p, x, y, z, r) {
  tube(p, dark, x, y, z, r, 0.19, r).rotation.x = Math.PI / 2
  ring(p, gold, x, y, z + 0.2, r * 0.7, r * 0.7, r * 0.7)
  ball(p, blue, x, y, z + 0.22, r * 0.37, r * 0.37, 0.11)
}
function actor(root, m, color) {
  let fw = 0.86,
    fy = 0.3,
    fz = 0.84,
    w = 0.95
  const body = group(root, 0, 0, 0)
  if (m === 0) {
    ball(body, color, 0, 0.06, 0, 1, 1.71, 0.86)
    for (let i = 0; i < 24; i++) {
      const y = ((i % 8) - 3.5) * 0.34,
        a = i * 8.51,
        s = Math.sqrt(1 - (y / 1.7) ** 2)
      ball(body, color, s * Math.sin(a), y, s * 0.84 * Math.cos(a), 0.083)
    }
    ring(body, '#5a259d', 0, 0.64, 0, 1.32, 1.52, 0.73)
    for (const d of pair) {
      box(body, '#421980', d * 1.01, 0.49, 0, 0.24, 0.43, 0.47)
      box(body, '#9b50fe', d * 1.15, 0.49, 0, 0.18, 0.32, 0.4)
      box(body, '#261c44', d * 0.395, 0.57, 0.8, 0.386, 0.26, 0.14).rotation.z = 0.07 * d
      box(body, '#55e5ff', d * 0.395 - 0.07, 0.615, 0.947, 0.052, 0.181, 0.012).rotation.z = -0.48
    }
    box(body, dark, 0, 0.61, 0.93, 0.13, 0.035, 0.026)
    ring(body, gold, 0, -0.48, 0, 1.06, 0.89, 0.42).rotation.x = 1.32
    ball(body, gold, 0, -0.79, 0.84, 0.21, 0.21, 0.07)
    ring(body,'#fff0ad',0,-.79,.91,.16)
    box(body,'#42276c',0,-.79,.954,.041,.1,.015).rotation.z=.4
    for(const d of pair){
      ring(body,'#f2c94f',d*1.15,.49,.32,.19,.3,.12)
      box(body,'#fff0cc',d*1.12,.78,.07,.11,.045,.14)
    }
    fy = 0.18
    fz = 0.893
  } else if (m === 1) {
    box(body, color, 0, 0.03, 0, 0.89, 1.43, 0.71)
    for (let i = 0; i < 9; i++)
      ball(body, [mint, red, gold][i % 3], 0.63 * Math.sin(i * 2.39), 1.39, 0.45 * Math.cos(i * 2.39), 0.26)
    box(body, dark, 0, 0.38, 0, 0.92, 0.43, 0.73)
    box(body, red, -1.13, 0.65, -0.35, 0.52, 0.097, 0.11).rotation.z = -0.4
    box(body, red, 0, -0.9, 0, 0.94, 0.14, 0.75)
    box(body,'#ffe1a4',0,-.91,.77,.22,.17,.054)
    for(let i=0;i<5;i++) ball(body,'#f3d18a',-.55+i*.24,-.47,.72,.045,.06,.024)
    fy = 0.25
    fz = 0.76
  } else if (m === 2 || m === 4) {
    shape('prism', body, color, 0, 0, 0, 1.7, 0.73, 1.62).rotation.x = -Math.PI / 2
    for (const [x, y] of [
      [-0.86, 0.56],
      [0.9, 0.56],
      [0.53, -0.34],
      [-0.18, 0.89],
      [-0.36, -0.67],
    ])
      ball(body, '#d88026', x, y, 0.727, 0.149, 0.142, 0.023)
    if(m===2) for(const [x,y] of [[-.75,.09],[.72,.27],[-.32,-.57],[.18,.64]])
      ring(body,'#be782f',x,y,.78,.13,.1,.08)
    if (m === 4) {
      box(body, '#be2e69', 0, 0.16, 0.74, 0.79, 0.28, 0.076)
      for (const d of pair) box(body, white, d * 1.08, 0.59, -0.23, 0.18, 0.54, 0.15).rotation.z = -0.6 * d
      ring(body,'#ffdb71',0,-.58,.78,.33,.18,.1)
      shape('heart',body,gold,0,-.58,.88,.13)
    }
    fz = 0.85
    fy = 0.02
  } else if (m === 3 || m === 6) {
    box(body, color, 0, -0.43, 0, 1.64, 0.65, 0.79)
    box(body, m === 3 ? gold : '#109ce7', -0.13, 0.28, 0, 1.32, 0.58, 0.72)
    box(body, '#a3eeff', -0.13, 0.355, 0.7, 1.21, 0.38, 0.1)
    for (const d of pair) {
      wheel(body, d * 1.03, -1.04, 0.65, 0.47)
      ball(body,'#fff4b7',d*1.25,-.18,.81,.19,.145,.079)
      box(body,'#ffd36e',d*.8,-.77,.81,.22,.07,.04)
    }
    box(body,'#d4e3ed',0,-.46,.83,.49,.09,.05)
    if (m === 3) {
      for (let i = 0; i < 3; i++) {
        ball(body, '#a6442c', i * 0.82 - 0.88, 1, 0, 0.425)
        ball(body, red, i * 0.82 - 0.88, 1.28, 0.018, 0.36, 0.18, 0.33)
      }
    } else {
      ring(body, white, 0.33, 1.21, 0, 0.4)
      tube(body, white, -0.17, 1.19, 0, 0.41, 0.4, 0.41)
      tube(body, wood, -0.17, 1.6, 0, 0.36, 0.02, 0.36)
      box(body, red, 1.18, 0.21, -0.25, 0.51, 0.09, 0.81)
    }
    fz = 0.86
    fy = 0.04
    w = 1.59
  } else if (m === 5) {
    box(body, color, 0, -0.13, 0, 1.22, 1.05, 0.69)
    for (const d of pair) {
      box(body, dark, 0, 0.91, d * 0.34, 0.95, 0.05, 0.139)
      box(body, '#c16828', 0, 1.18, d * 0.34, 0.695, 0.44, 0.128)
      box(body, '#ffe49b', 0, 1.22, d * 0.34 + 0.05, 0.596, 0.341, 0.114)
    }
    for (const d of pair) ball(body, gold, d * 0.93, -0.69, 0.71, 0.124, 0.124, 0.064)
    for(let i=0;i<3;i++)box(body,'#f6df9b',-.38+i*.38,-.65,.73,.12,.07,.045)
    const lever=group(body,1.22,.16,.02)
    lever.name='factory-toaster-lever'
    box(lever,'#493a77',.18,0,0,.24,.055,.12)
    ball(lever,gold,.36,0,.07,.14)
    fz = 0.74
    fy = 0.03
    w = 1.26
  } else {
    ball(body, color, 0, 0.16, 0, 1.18, 1.32, 0.98)
    for (let i = 0; i < 18; i++)
      ball(body, color, 1.04 * Math.sin(i * 2.39), 0.16 + 1.2 * Math.cos(i * 2.39), 0, 0.255)
    ball(body, white, 0, -0.835, 0, 1.04, 0.59, 0.89)
    box(body, blue, 0, -0.568, 0, 1.11, 0.128, 0.93)
    shape('heart', body, red, 0, -0.91, 0.88, 0.187)
    box(body, '#cf3772', 0, -0.38, -0.65, 1.48, 1.07, 0.24)
    for(const d of pair) shape('heart',body,'#f0b0d9',d*.61,-.86,.82,.105)
    fz = 0.976
    w = 1.16
  }
  face(body, 0, fy, fz, fw, m !== 0)
  for (const d of pair) {
    const arm = group(body, d * w, -0.21, 0)
    arm.name = 'arm' + d
    ball(arm, color, 0.37 * d, 0, 0, 0.48, 0.145, 0.15)
    ball(arm, white, 0.83 * d, 0, 0.04, 0.254)
    ball(arm, white, 0.75 * d, 0.19, 0.11, 0.129, 0.2, 0.138)
    if (m !== 3 && m !== 6) {
      const boot = group(root, d * 0.52, -1.04, 0)
      boot.name = 'foot' + d
      ball(boot, dark, 0, -0.31, 0, 0.136, 0.39, 0.136)
      ball(boot, '#4d2ac2', 0, -0.68, 0.16, 0.4, 0.224, 0.44)
      ball(boot, white, 0, -0.81, 0.16, 0.4, 0.124, 0.43)
    }
  }
  return body
}
function pet(g, n) {
  const c = ['#db8546', '#8791ac', '#f8efdd', '#47b6d7', '#85c969', '#e7954a'][n]
  const body = group(g)
  body.name = 'pet-body'
  const size = n === 4 ? 0.78 : n === 5 ? 0.84 : 1
  ball(body, c, 0, -0.55, 0, 0.93 * size, 0.88 * size, 0.78 * size)
  ball(body, white, 0, -0.56, 0.47, 0.65 * size, 0.7 * size, 0.4)
  if (n === 4) {
    ball(body, '#237655', 0, -0.43, -0.29, 1.17, 0.95, 0.9)
    for (let i = 0; i < 5; i++) {
      const a = i * 2 * Math.PI / 5
      ball(body, '#9bc966', 0.69 * Math.sin(a), -0.22 + 0.5 * Math.cos(a), -0.92, 0.29, 0.25, 0.15)
    }
  }
  const head = group(g, 0, 0.34, 0, size)
  head.name = 'pet-head'
  ball(head, c, 0, 0.13, 0, 1.14, 1.02, 1)
  for (const d of pair) {
    const foot = group(g, d * 0.62 * size, -1.19, 0.43)
    foot.name = 'pet-foot' + d
    ball(foot, c, 0, 0, 0, 0.397 * size, 0.238 * size, 0.49 * size)
    for (let i = 0; i < 3; i++) ball(foot, n === 3 ? gold : '#fff0dc', (i - 1) * 0.12, -0.04, 0.36 * size, 0.071, 0.076, 0.08)
    if (n === 0) {
      const ear = group(head, d * 0.98, 0.45, 0.05)
      ear.name = 'pet-ear' + d
      ball(ear, wood, d * 0.14, -0.35, 0, 0.39, 0.77, 0.5)
    }
    if (n === 1) {
      const ear = group(head, d * 0.72, 0.9, 0)
      ear.name = 'pet-ear' + d
      shape('cone', ear, c, 0, 0.15, 0, 0.5, 0.62, 0.57).rotation.z = -d * 0.25
      shape('cone', ear, '#f7a8bf', 0, 0.15, 0.29, 0.29, 0.43, 0.2).rotation.z = -d * 0.25
    }
    if (n === 2 || n === 5) {
      const h = n === 2 ? 0.77 : 0.38
      const ear = group(head, d * 0.58, 0.91, 0.07)
      ear.name = 'pet-ear' + d
      ball(ear, c, 0, h * 0.42, 0, 0.34, h, 0.33).rotation.z = -0.23 * d
      ball(ear, '#ffb3c0', 0, h * 0.45, 0.17, 0.2, h * 0.77, 0.21).rotation.z = -0.23 * d
    }
    if (n === 3) {
      const wing = group(body, d * 0.82, -0.24, 0.04)
      wing.name = 'pet-wing' + d
      ball(wing, blue, d * 0.2, -0.25, 0.01, 0.36, 0.65, 0.4).rotation.z = 0.5 * d
      for (let j = 0; j < 3; j++) ball(wing, '#258ccd', d * (0.15 + 0.11 * j), -0.52, 0.06, 0.10, 0.28, 0.16).rotation.z = 0.34 * d
    } else {
      const paw = group(body, d * 0.71, -0.55, 0.46)
      paw.name = 'pet-paw' + d
      ball(paw, c, d * 0.11, -0.26, 0.1, 0.24, 0.43, 0.26)
      ball(paw, '#fff0dc', d * 0.11, -0.49, 0.19, 0.23, 0.16, 0.25)
    }
    if (n === 1 || n === 2 || n === 5) {
      for (let j = 0; j < 3; j++)
        ball(head, n === 2 ? '#b7a6ac' : '#52445f', d * 0.73, -0.08 - j * 0.11, 0.88, 0.36, 0.021, 0.025).rotation.z = d * (0.16 - j * 0.18)
    }
  }
  face(head, 0, 0.084, 0.96, 1.1)
  if (n !== 4) ball(head, n === 3 ? gold : dark, 0, 0.087, 1.1, n === 3 ? 0.26 : 0.14, 0.106, 0.13)
  if (n === 3) {
    const crest = group(head, 0.05, 1.04, 0)
    crest.name = 'pet-crest'
    ball(crest, gold, 0.03, 0.18, 0, 0.118, 0.412, 0.22).rotation.z = -0.33
  }
  const tail = group(body, 0.73 * size, -0.61, -0.4)
  tail.name = 'pet-tail'
  if (n === 0 || n === 1) {
    for (let i = 0; i < 5; i++) ball(tail, n === 0 ? wood : c, 0.13 * i, 0.16 * i, -0.055 * i, 0.19 - 0.012 * i, 0.25, 0.19 - 0.013 * i)
  } else if (n === 2) ball(tail, white, 0.16, -0.08, -0.05, 0.34)
  else if (n === 3) {
    for (let i = 0; i < 3; i++) ball(tail, blue, -0.07 + i * 0.15, -0.03 - i * 0.08, 0, 0.16, 0.42, 0.14).rotation.z = -0.72
  } else ball(tail, c, 0.16, -0.14, 0, 0.25, 0.13, 0.17)
}
function block(g, b) {
  const m = group(g, (b.x - 3) * 0.76, (2.5 - b.y) * 0.76, 0, 0.37)
  const c = paints[b.color]
  if (b.kind === 0) box(m, c, 0, 0, 0)
  if (b.kind === 1) ball(m, c, 0, 0, 0)
  if (b.kind === 2) wheel(m, 0, 0, 0, 0.97)
  if (b.kind === 3) box(m, c, 0, 0, 0, 1, 0.32, 0.86)
  if (b.kind === 4) shape('prism', m, c, 0, -0.23, 0, 1.17, 0.98, 1.17).rotation.x = Math.PI / 2
  if (b.kind === 5) {
    box(m, c, 0, 0, 0)
    ball(m, white, 0, 0, 0.85, 0.75)
    ball(m, dark, 0, 0, 1.4, 0.48)
    ball(m, white, -0.12, 0.19, 1.78, 0.15)
  }
  if (b.kind === 6) shape('cone', m, c, 0, 0, 0)
  if (b.kind === 7) gear(m, 0, 0, 0, c, 0.82).name = 'cog'
}
function ground(g, c) {
  tube(g, c, 0, -1.866, 0, 2.86, 0.165, 2.55)
  tube(g, '#64468b', 0, -2.08, 0, 2.68, 0.1, 2.42)
}
// A living tree with layered foliage, roots, and meaningful keepsakes.
function treeBranch(g, from, to, radius, color) {
  const start = new Vector3(...from), end = new Vector3(...to)
  const delta = end.clone().sub(start)
  const mid = start.clone().add(end).multiplyScalar(0.5)
  const branch = tube(g,color,mid.x,mid.y,mid.z,radius,delta.length()/2,radius)
  branch.quaternion.setFromUnitVectors(new Vector3(0,1,0),delta.normalize())
}
function humanityTree(g, o) {
  const bark = '#955a45', lightBark = '#bd8055'
  treeBranch(g,[0,-1.72,0],[0,-0.3,0],0.37,bark)
  treeBranch(g,[0,-0.6,0],[0.05,1.14,-0.2],0.27,lightBark)
  for(let i=0;i<6;i++){
    const angle=i*Math.PI/3
    treeBranch(g,[0,-1.5,0],[0.85*Math.cos(angle),-1.62,0.69*Math.sin(angle)],0.15,bark)
  }
  // A broad canopy, modeled as individual softly swaying lobes.
  const leaves=['#389a76','#5fbb80','#8bc870','#9a72d5','#c88ad9','#bf67b5']
  const clusters=[
    [-1.53,0.63,-0.32,.77],[-.83,1.35,-.36,.8],[0,1.58,-.38,.82],[.84,1.35,-.36,.8],[1.53,.63,-.32,.77],
    [-1.05,.62,.22,.82],[0,.88,.22,.93],[1.05,.62,.22,.82],[-.55,1.54,.11,.64],[.55,1.54,.11,.64],
  ]
  clusters.forEach(([x,y,z,r],i)=>{
    treeBranch(g,[0,-0.38,0],[x*.88,y*.88,z],0.11,bark)
    const c=group(g,x,y,z)
    c.name='humanity-crown-'+i
    ball(c,leaves[i%leaves.length],0,0,0,r,r*.81,r*.78)
    ball(c,leaves[(i+1)%leaves.length],x>0?.18:-.18,.21,-.14,r*.54,r*.48,r*.51)
    for(let j=0;j<3;j++){
      const px=(j-1)*r*.42, py=.23+.2*Math.sin(i+j)
      ball(c,['#ffcf9e','#ffd6e8','#fff4ad'][(i+j)%3],px,py,r*.64,.078,.073,.054)
    }
  })
  // Low flowers and stones keep the ground welcoming but leave the trunk clear.
  for(let i=0;i<9;i++){
    const a=i*2.399, x=2.1*Math.cos(a),z=1.65*Math.sin(a)
    flower(g,x,-1.42,z,['#f6b3dd','#fff0b7','#bfa7ff'][i%3],.14)
  }
  for(let i=0;i<8;i++) {
    const mote=ball(g,['#fff6bd','#ffd9fb','#d5faff'][i%3],0,0,0,.033)
    mote.name='humanity-mote-'+i
  }
  // Only the newest 24 ornaments are drawn; every saved note remains available in the list.
  const slots=[[-.75,2],[-.25,2],[.25,2],[.75,2],[-1.55,1.43],[-1.03,1.43],[-.51,1.43],[0,1.43],[.51,1.43],[1.03,1.43],[1.55,1.43],[-1.83,.87],[-1.32,.87],[-.8,.87],[-.27,.87],[.27,.87],[.8,.87],[1.32,.87],[1.83,.87],[-1.27,.31],[-.64,.31],[0,.31],[.64,.31],[1.27,.31]]
  ;(o.items || []).slice(0,24).forEach(({type},i)=>{
    const [x,y]=slots[i]
    const z=0.96 + (1-Math.abs(x)/2)*.24
    const item=group(g,x,y,z)
    item.name='humanity-ornament-'+i
    tube(item,'#f2cf82',0,-.12,0,.018,.13,.018)
    const charm=group(item,0,-.34,0)
    charm.name='humanity-type-'+type
    if(type===0) flower(charm,0,0,0,'#ff96cb',.16)
    else if(type===1) shape('heart',charm,'#ff688e',0,0,0,.17)
    else if(type===2) {
      box(charm,'#ffefb9',0,0,0,.19,.13,.05)
      for(let j=0;j<2;j++) box(charm,'#ad7e8f',0,.045-j*.09,.057,.12,.015,.014)
    } else if(type===3) {
      ball(charm,gold,0,0,0,.13)
      for(let j=0;j<5;j++){
        const a=j*Math.PI*2/5
        shape('cone',charm,gold,.14*Math.sin(a),.14*Math.cos(a),0,.078,.12,.065).rotation.z=-a
      }
    } else if(type===4) {
      box(charm,'#b9b2f5',0,0,0,.19,.14,.055)
      shape('heart',charm,'#fff2c3',0,0,.075,.095)
    } else if(type===5) {
      box(charm,'#d5ae69',0,0,0,.115,.16,.1)
      box(charm,'#fff3c5',0,0,.101,.082,.113,.026)
      shape('cone',charm,'#b47b5e',0,.21,0,.16,.085,.15)
    } else {
      shape('heart',charm,'#ff89b1',-.09,0,0,.12)
      shape('heart',charm,'#8ee3c0',.09,0,.04,.12)
    }
  })
}
// A miniature castle plaza, with six permanent decorations bought using kindness coins.
const rainbowArc = new TorusGeometry(1, 0.035, 6, 32, Math.PI)
function kingdomCastle(g, o) {
  const stone = '#f3a5c7', trim = '#fff1bc', roof = '#9e58d8'
  // Central keep, rounded entrance and tiled path.
  box(g, stone, 0, -0.63, -0.65, 0.91, 1.12, 0.65)
  box(g, trim, 0, 0.47, -0.59, 0.99, 0.083, 0.72)
  box(g, '#713b9b', 0, -1.2, 0.025, 0.39, 0.53, 0.075)
  ball(g, '#713b9b', 0, -0.69, 0.04, 0.39, 0.39, 0.078)
  for (const d of pair) {
    box(g, '#ffddaa', d * 0.42, -1.15, 0.13, 0.065, 0.59, 0.11)
    box(g, '#ffe495', d * 0.1, -1.26, 0.13, 0.033, 0.033, 0.035)
  }
  shape('heart', g, gold, 0, 0.17, 0.13, 0.27)
  for (let i=0;i<5;i++)
    box(g, i%2 ? '#eecbbb' : '#ffe2c9', 0, -1.676, 0.31+i*0.37, 0.43+i*0.08, 0.027, 0.17)
  // Two round towers, candy-colored roofs, golden finials and waving royal flags.
  for (const d of pair) {
    const x = d * 1.12
    tube(g, d < 0 ? '#f7b6dc' : '#e7acf8', x, -0.5, -0.85, 0.57, 1.18, 0.57)
    tube(g, trim, x, 0.65, -0.85, 0.66, 0.095, 0.66)
    shape('cone', g, roof, x, 1.15, -0.85, 0.68, 0.51, 0.68)
    ball(g, gold, x, 1.67, -0.85, 0.09)
    tube(g, gold, x, 1.91, -0.85, 0.024, 0.25, 0.024)
    const flag = group(g,x,2.04,-0.85)
    flag.name = 'town-flag-' + (d > 0 ? 1 : 0)
    box(flag, d > 0 ? '#50dbcf' : '#ff79b5', 0.22, 0, 0, 0.23, 0.12, 0.026)
    shape('heart', flag, trim, 0.2, 0, 0.04, 0.087)
    for (const y of [-0.52,0.13]) {
      box(g, trim, x, y, -0.27, 0.2, 0.29, 0.065)
      box(g, '#72c5ef', x, y, -0.19, 0.14, 0.22, 0.047)
      box(g, trim, x, y, -0.12, 0.026, 0.22, 0.022)
    }
    for(let i=0;i<3;i++) box(g, trim, d*(0.35+i*0.27),0.62,-0.14,0.105,0.14,0.13)
    // Hedges frame the pathway without hiding the optional flower beds.
    for(let i=0;i<4;i++) ball(g, ['#46ac72','#80c965'][i%2],d*(1.64+i*0.16),-1.43,0.03-i*0.23,0.28,0.29,0.3)
  }
  for(const n of o.items || []) {
    const dec = group(g)
    dec.name = 'town-decoration-' + n
    if(n===0 || n===1) for(const d of pair) {
      const x=d*(n===0?1.0:2.04), z=n===0?1.38:0.76
      ball(dec,'#94603d',x,-1.65,z,0.48,0.055,0.31)
      for(let i=0;i<3;i++) {
        const f=flower(dec,x+(i-1)*0.27,-1.29+(i%2)*0.13,z+(i%2)*0.17,n===0?'#fff7ef':'#ff527e',0.19)
        f.name='town-flower-'+(n*6+(d>0?3:0)+i)
      }
    }
    if(n===2) {
      tube(dec,wood,0,-1.16,1.95,0.06,0.37,0.06)
      shape('heart',dec,'#ff4b83',0,-0.71,1.95,0.33)
      shape('heart',dec,trim,0,-0.71,2.08,0.16)
    }
    if(n===3) for(const d of pair) {
      tube(dec,'#8a5d8f',d*2.22,-0.95,0.34,0.053,0.72,0.053)
      const lantern=group(dec,d*2.22,-0.12,0.34)
      lantern.name='town-lantern-'+(d>0?1:0)
      box(lantern, gold, 0,0,0,0.18,0.22,0.18)
      box(lantern, trim,0,0,0.18,0.12,0.14,0.026)
      shape('cone',lantern,roof,0,0.28,0,0.24,0.11,0.24)
    }
    if(n===4) {
      for(let i=0;i<6;i++){
        const arc=new Mesh(rainbowArc,new MeshStandardMaterial({color:['#ff647a','#ffad53','#ffe672','#71d893','#70b6ff','#b797ef'][i]}))
        arc.position.set(0,-0.35,-1.97)
        arc.scale.setScalar(2.67-i*0.11)
        dec.add(arc)
      }
    }
    if(n===5) for(const d of pair){
      const bunch=group(dec,d*2.04,0.9,0.59)
      bunch.name='town-balloon-'+(d>0?1:0)
      for(let i=0;i<3;i++){
        const x=(i-1)*0.24,y=0.15+(i%2)*0.3
        tube(bunch,'#fff0db',x*0.55,y-0.51,0,0.012,0.42,0.012).rotation.z=-x*0.64
        ball(bunch,['#ff79a9','#ffcf55','#75d8ed'][i],x,y,0,0.23,0.32,0.22)
      }
    }
  }
}
function garden(g, o) {
  ground(g, '#65b63f')
  if (o.mode === 'tree') {
    humanityTree(g, o)
  } else if (o.mode === 'town') {
    kingdomCastle(g, o)
  } else if (o.mode === 'garden') {
    // A miniature living waterfall with layered stone, water, ripples and lilies.
    for (const d of pair) {
      for (let i = 0; i < 4; i++) {
        ball(g, ['#6b9e86','#82bca1','#739f9a','#9eb6a5'][i], d * (1.04 + 0.43 * i), -0.79 - i * 0.17, -1.37, 0.66, 1.65 - i * 0.28, 0.74)
        ball(g, '#72bd4c', d * (1.04 + 0.43 * i), 0.47 - i * 0.4, -1.33, 0.53, 0.27, 0.48)
      }
    }
    ball(g, '#82afa0', 0, 1.02, -1.5, 1.11, 0.33, 0.63)
    ball(g, '#5acbdb', 0, 1.22, -1.32, 0.85, 0.12, 0.47)
    for (let i = 0; i < 7; i++) {
      const x = (i - 3) * 0.218
      const stream = ball(g, i % 2 ? '#4dbbdc' : '#81e8f2', x, -0.08, -1.16 + Math.abs(i - 3) * 0.018, 0.155, 1.38, 0.16)
      stream.name = 'garden-stream-' + i
    }
    for (let i = 0; i < 19; i++)
      ball(g, i % 3 === 0 ? '#fff9e8' : '#aaf4ff', ((i % 7) - 3) * 0.21, 0, -0.93, 0.032 + (i % 2) * 0.012, 0.14, 0.038).name = 'drop' + i
    ball(g, '#286f9f', 0, -1.59, 0.14, 1.58, 0.15, 1.42)
    ball(g, '#4ad4eb', 0, -1.49, 0.14, 1.45, 0.075, 1.31)
    for (let i = 0; i < 3; i++) {
      const ripple = group(g, 0, -1.37 + i * 0.01, -0.52)
      ripple.name = 'garden-ripple-' + i
      ring(ripple, '#adf2f7', 0, 0, 0, 0.96, 0.96, 0.105).rotation.x = Math.PI / 2
    }
    for (let i = 0; i < 8; i++) {
      const foam = ball(g, '#e5ffff', (i - 3.5) * 0.16, -1.31, -0.88 + (i % 3) * 0.16, 0.095, 0.06, 0.085)
      foam.name = 'garden-foam-' + i
    }
    for (const [i, x, z] of [[0,-0.86,0.42],[1,0.86,0.34],[2,-0.25,1.00]]) {
      const pad = group(g, x, -1.35, z)
      pad.name = 'garden-lily-' + i
      ball(pad, '#26944e', 0, 0, 0, 0.37, 0.045, 0.31)
      for (let j = 0; j < 5; j++) {
        const ang = j * Math.PI * 2 / 5
        ball(pad, i === 1 ? '#ffe6a2' : '#ffaacb', 0.13 * Math.cos(ang), 0.1, 0.13 * Math.sin(ang), 0.104, 0.12, 0.104)
      }
      ball(pad, gold, 0, 0.15, 0, 0.085)
    }
    for (let i = 0; i < 3; i++) {
      const b = group(g, 0, 0, 0.5)
      b.name = 'garden-butterfly-' + i
      const color = ['#ff72b4','#ffd45b','#a78aff'][i]
      for (const d of pair) {
        const wing = group(b, d * 0.028, 0, 0)
        wing.name = 'garden-wing-' + i + '-' + (d === 1 ? 'r' : 'l')
        ball(wing, color, d * 0.18, 0.095, 0, 0.19, 0.226, 0.046).rotation.z = -d * 0.43
        ball(wing, color, d * 0.14, -0.12, 0, 0.13, 0.14, 0.046).rotation.z = d * 0.28
        ball(wing, '#fff4cb', d * 0.2, 0.105, 0.042, 0.054, 0.066, 0.019)
      }
      ball(b, dark, 0, 0, 0.025, 0.049, 0.21, 0.063)
    }
    for (let i = 0; i < 7; i++) {
      const petal = ball(g, ['#ff99bb','#fbd9aa','#c6a7ff'][i%3], 0, 0, 0, 0.092, 0.045, 0.027)
      petal.name = 'garden-petal-' + i
    }
    const planted = o.items.slice(-20)
    planted.forEach((n, i) => {
      const a = i * 2.4
      const b = flower(g, Math.sin(a) * 1.96, -0.98 + (i % 3) * 0.088, 1.60 * Math.cos(a), paints[n + 1], 0.305)
      b.name = o.newBloom && i === planted.length - 1 ? 'garden-new-bloom' : 'bloom'
    })
  } else if (o.mode === 'pet') {
    const p = group(g, 0, -0.34, 0, 0.91)
    p.name = 'pet'
    pet(p, o.pet)
    if (o.react) {
      const heart = group(g, 1.4, 0.9, 0.5, 0.23)
      heart.name = 'pet-heart'
      shape('heart', heart, '#ff719f', 0, 0, 0)
      if (o.action === 'feed' || o.action === 'water') {
        const bowl = group(g, -1.5, -1.48, 0.7)
        tube(bowl, '#aa64d9', 0, 0, 0, 0.43, 0.15, 0.43)
        tube(bowl, o.action === 'water' ? '#7adcf9' : '#a9703a', 0, 0.16, 0, 0.35, 0.034, 0.35)
      }
      if (o.action === 'play') {
        const toy = group(g, -1.6, -1.45, 0.7)
        toy.name = 'pet-toy'
        ball(toy, '#ffbb46', 0, 0, 0, 0.28)
        ring(toy, '#8c4ddc', 0, 0, 0, 0.26)
      }
    }
    for (const n of o.items) {
      if (n === 0) ball(g, red, -1.69, -1.41, 0.95, 0.321)
      if (n === 1) flower(g, 1.63, -0.69, 0.74, gold, 0.5)
      if (n === 2) box(g, '#f6789d', 0, -1.581, 0.19, 1.46, 0.134, 0.89)
      if (n === 3)
        for (const d of pair) {
          tube(g, blue, 1.98 * d, -0.68, -1, 0.047, 1, 0.047)
          shape('heart', g, gold, 1.98 * d, 0.53, -1, 0.32)
        }
    }
  }
}

function experiment(g, o) {
  const n = o.value
  ground(g, '#4879a1')
  // A small rounded science bench, recessed rubber feet, bright instrument panels.
  box(g,'#243d64',0,-1.61,-.13,2.49,.17,1.65)
  box(g,'#73bbd1',0,-1.43,-.13,2.43,.06,1.59)
  for(const d of pair) {
    box(g,'#e6a64f',d*2.1,-1.32,.95,.23,.045,.14)
    ball(g,'#d7edeb',d*2.12,-1.46,-1.36,.095)
  }
  if (o.part === 1) {
    // Counter-rotating gears on a mounted gearbox, with colorful spokes and hubs.
    box(g,'#426983',0,-.25,-.5,2.48,1.12,.16)
    for (const d of pair) {
      tube(g,'#b0c9d7',d*1.16,0,-.23,.29,.25,.29).rotation.x=Math.PI/2
      box(g,'#385373',d*1.16,-1.16,-.35,.23,.26,.26)
    }
    const a = gear(g, -1.21, 0, 0.12, gold, 1.126)
    a.name = 'left'
    const b = gear(g, 1.1, 0, 0.12, blue, 1.095)
    b.name = 'right'
    for(const [c,color] of [[a,'#b66b31'],[b,'#315bb4']]){
      for(let i=0;i<5;i++){
        const angle=i*Math.PI*2/5
        box(c,color,.48*Math.sin(angle),.48*Math.cos(angle),.08,.075,.27,.07).rotation.z=-angle
      }
      ring(c,'#f4e9b8',0,0,.24,.29)
      ball(c,'#f1f5ed',0,0,.27,.1,.1,.045)
    }
    const motor=group(g,0,-1.12,.62)
    box(motor,'#784eae',0,0,0,.57,.25,.3)
    ball(motor,n===0?'#ff947d':'#5be4ad',0,.13,.31,.091)
  } else if (o.part === 2) {
    // Visible pole colors, grip bands and a horizontal rail make movement clear.
    box(g,'#d3e8f1',0,-.67,-.1,2.75,.065,.43)
    for(let i=0;i<11;i++) box(g,'#658aac',(i-5)*.48,-.6,.33,.035,.028,.09)
    for (const d of pair) {
      const h = group(g, 0, 0, 0)
      h.name = 'pole' + d
      for (const side of pair) {
        const redPole=side === (d === 1 && n ? -1 : 1)
        box(h,redPole?'#ff4358':'#4e92fd',side*.504,0,0,.5,.52,.425)
        box(h,redPole?'#ffd5cd':'#d2eaff',side*.69,0,.43,.125,.35,.024)
      }
      box(h,'#d2dce3',0,0,0,.035,.53,.44)
      const indicator=group(g,d*(n?1.06:.66),1,0)
      indicator.name='lab-magnet-arrow-'+(d>0?1:0)
      const dir=n?d:-d
      tube(indicator,'#ffd75d',0,0,0,.062,.27,.062).rotation.z=Math.PI/2
      shape('cone',indicator,'#ffd75d',dir*.35,0,0,.15,.18,.15).rotation.z=-dir*Math.PI/2
    }
  } else if (o.part === 3) {
    // Oversized pretend circuit: battery, copper traces, bulb and a visible switch gap.
    box(g,'#1c676d',0,-.02,-.45,2.18,1.23,.16)
    for(const d of pair){
      box(g,'#e8bd70',1.65*d,0,0,.06,.968,.079)
      box(g,'#e8bd70',.89*d,.95,0,.79,.07,.073)
      box(g,'#e8bd70',1.16*d,-.91,0,.534,.07,.07)
      ball(g,'#ffe6a3',d*.64,-.91,.12,.13)
    }
    box(g,'#5f83aa',-1.65,-.87,.11,.31,.24,.16)
    box(g,'#ffde85',-1.65,-.65,.12,.13,.06,.13)
    box(g,'#344b62',0,.67,0,.33,.31,.27)
    for(let i=0;i<3;i++) ring(g,'#bfcad1',0,.47+i*.11,.16,.29,.09,.3).rotation.x=Math.PI/2
    ball(g,n?'#fff4a0':'#71889c',0,1.11,.02,.5,.58,.48)
    if(n) {
      for(let i=-3;i<=3;i++) box(g,gold,.82*Math.sin(i*.62),1.1+.82*Math.cos(i*.62),.02,.035,.17,.04).rotation.z=-i*.62
      // Tracer lights travel around the closed path as a visual indicator.
      for(let i=0;i<7;i++) ball(g,'#fff9ab',0,0,.19,.043).name='lab-circuit-'+i
    }
    const sw=group(g,-.64,-.91,.15)
    const lever=box(sw,n?mint:'#ff7c65',.64,n?0:.31,0,.65,.085,.075)
    lever.rotation.z=n?0:.48
  } else if (o.part === 4) {
    // Marked drop tower, same starting height and floor in both locations.
    const moon=n<=2
    box(g,moon?'#aeb4c9':'#45b576',0,-1.35,0,1.65,.13,1.2)
    for(let i=0;i<5;i++){
      const x=-1.24+i*.56,z=i%2?.68:-.56
      ball(g,moon?'#79829e':'#78cb8a',x,-1.21,z,.18,.035,.14)
    }
    tube(g,'#7f9fb8',-1.22,.22,-.26,.068,1.55,.068)
    for(let i=0;i<7;i++) box(g,i%2?'#dbeafa':'#ffd871',-1.04,-1.23+i*.49,-.26,.14,.027,.035)
    box(g,'#6380a1',0,2,-.22,1.26,.07,.18)
    ball(g,red,0,1.8,.13,.383).name='fall'
  } else {
    // A stable stand with realistic trays and identical-sized blocks.
    box(g,'#705396',0,-1.34,0,.85,.11,.67)
    shape('prism',g,gold,0,-.88,0,.72,.52,.58).rotation.x=Math.PI/2
    const beam = group(g, 0, -0.173, 0)
    beam.rotation.z = Math.max(-.32, Math.min(.32, (n - o.other) * .096))
    box(beam,'#b69a69',0,0,0,2.38,.105,.41)
    ball(beam,'#fff1ab',0,0,.43,.18,.18,.075)
    for (const d of pair) {
      box(beam,'#537e9e',d*1.68,.16,0,.64,.075,.47)
      for (let i=0;i<(d===1?o.other:n);i++)
        box(beam,d===1?red:mint,d*(1.95-(i%2)*.54),.45+Math.floor(i/2)*.47,0,.25,.23,.25)
    }
  }
}
function factoryStage(g, bg=0) {
  const palettes=[
    ['#a14ff0','#f549a7','#2d78ff','#2ee0cd'],
    ['#e75a85','#ffb85c','#b56edc','#f17c56'],
    ['#41bfa5','#90e2c4','#3d90c0','#d1eeba'],
    ['#3948a2','#8f5ddd','#637ffc','#da77eb'],
  ]
  const colors=palettes[bg]||palettes[0]
  box(g,'#382457',0,-2.045,0,2.99,.17,2.05)
  for(let y=-2;y<=2;y++) for(let x=-3;x<=3;x++){
    const tile=shape('flat',g,colors[(x+7+y*3+12)%4],x*.797,-1.838,y*.77,.386,.037,.363)
    tile.name='tile'
  }
  for(const d of pair){
    box(g,'#8257b1',d*2.68,-.74,-1.7,.29,1.06,.25)
    box(g,'#403064',d*2.68,-.66,-1.43,.25,.97,.07)
    for(let i=0;i<2;i++){
      ring(g,'#b29bdd',d*2.68,-.19-i*.63,-1.32,.22,.22,.085)
      ball(g,'#272347',d*2.68,-.19-i*.63,-1.26,.15,.15,.07)
    }
    for(let i=0;i<4;i++)ball(g,colors[i],d*2.65,-1.72,-.95+i*.62,.072)
  }
  for(let i=0;i<9;i++) ball(g,i%2?'#fff0a9':'#dad6fd',(i-4)*.64,-1.91,2.04,.08)
  // A small mirrored disco ball stays above the mascots and behind their performance.
  tube(g,'#d8c7eb',0,2.5,-1.83,.022,.15,.022)
  const disco=group(g,0,2.12,-1.83)
  disco.name='factory-disco'
  ball(disco,'#a8b4db',0,0,0,.32)
  for(let i=0;i<4;i++)for(let j=0;j<8;j++){
    const theta=(j+i*.5)*Math.PI/4,y=(i-1.5)*.14,r=Math.sqrt(.32*.32-y*y)
    const facet=box(disco,['#f5eaff','#e0c7fa','#a6e9ef','#efd89f'][(j+i)%4],r*Math.sin(theta),y,r*Math.cos(theta),.048,.049,.025)
    facet.rotation.y=theta
  }
}
export function model(o) {
  if (o.mode === 'actor' && o.avatar) return makeAvatar(o.avatar, o.pose, true)
  const scene = new Group(),
    g = group(scene)
  if (o.mode === 'actor') {
    const p = group(g, 0, 0.12, 0, 0.896)
    p.name = 'dancer'
    actor(p, o.model, paints[o.paint])
    factoryStage(g,o.bg)
  } else if (o.mode === 'build') {
    for (const b of o.blocks) block(g, b)
    box(g, '#34476b', 0, -2.39, 0, 2.978, 0.09, 1.27)
    box(g,'#86a8cc',0,-2.29,0,2.97,.035,1.24)
    for(const d of pair) box(g,'#efb85c',d*2.49,-2.21,.83,.32,.035,.11)
    for(let i=0;i<7;i++) box(g,'#647f99',(i-3)*.76,-2.245,1.07,.026,.025,.11)
  } else if (o.mode === 'experiment') experiment(g, o)
  else if (o.mode === 'skills') lifeSet(g, o)
  else garden(g, o)
  const active = []
  g.traverse((m) => {
    if (m.name) active.push(m)
  })
  const turn = new Vector3(0, 1, 0)
  return (time, rotation, quiet) => {
    const frozen = o.mode === 'actor' && o.pose === 3
    const t = quiet || frozen ? 0.67 : time,
      beat = Math.sin(4 * t),
      wave = Math.sin(7 * t),
      hop = Math.abs(Math.sin(3 * t))
    scene.rotation.x = 0.132
    g.setRotationFromAxisAngle(turn, rotation + (quiet || frozen ? 0 : Math.sin(t * 0.946) * 0.125))
    for (const m of active) {
      const k = m.name,
        d = k.endsWith('1') && !k.endsWith('-1') ? 1 : -1
      if (k === 'dancer') {
        m.rotation.z = o.pose === 0 ? beat * 0.21 : o.pose === 3 ? -0.13 : 0
        m.rotation.y = o.pose === 1 ? Math.sin(t * 3) * 0.28 : 0
        m.position.y = 0.13 + (o.pose === 1 ? hop * 0.6 : o.pose === 0 ? Math.abs(beat) * 0.182 : 0)
      }
      if (k.startsWith('arm'))
        m.rotation.z =
          d *
          (o.pose === 0
            ? 0.27 + d * beat * 0.96
            : o.pose === 1
              ? 1.27
              : o.pose === 2 && d > 0
                ? 1.09 + 0.43 * wave
                : 0.016)
      if (k.startsWith('foot')) m.rotation.x = o.pose === 0 ? beat * d * 0.58 : o.pose === 1 ? -0.41 * hop : 0
      if (k === 'blink') m.scale.y = t % 3.4 < 0.115 ? 0.12 : 1
      if (k === 'fox') {
        m.rotation.z = beat * 0.025
        m.position.y = hop * 0.025-.014
      }
      if(k==='skills-head') m.rotation.z=.052*Math.sin(t*1.7)
      if(k==='skills-tail') m.rotation.y=.28*Math.sin(t*2.8)
      if(k.startsWith('skills-arm')) m.rotation.z=(k.endsWith('1')?1:-1)*(.08+.095*Math.sin(t*2))
      if(k==='skills-coin') m.rotation.y=t*.9
      if(k==='skills-washer') m.rotation.z=t*.6
      if(k.startsWith('skills-bubble')){
        const n=Number(k.split('-').at(-1)), f=(t*.22+n/5)%1
        m.position.set(.35*Math.sin(n*2+f),.03+f*1.66,.25+.12*Math.cos(n))
      }
      if (k.startsWith('pet')) {
        const excited = o.react && !quiet ? Math.max(0, 1 - t / 2.7) : 0
        const play = o.action === 'play' || o.action === 'home'
        const food = o.action === 'feed' || o.action === 'water'
        const speed = o.pet === 4 ? 0.38 : 1
        const sway = Math.sin(t * 3.2 * speed)
        if (k === 'pet') {
          m.rotation.z = quiet ? 0 : sway * (0.045 + excited * 0.06)
          m.position.y = -0.34 + (quiet ? 0 : hop * (0.044 + excited * (play ? 0.36 : 0.11)) * speed)
        }
        if (k === 'pet-body') m.scale.y = quiet ? 1 : 1 + 0.018 * Math.sin(t * 2.5)
        if (k === 'pet-head') {
          m.rotation.z = quiet ? 0 : sway * (0.06 + excited * 0.13)
          m.rotation.x = quiet ? 0 : (food ? excited * 0.23 * Math.abs(beat) : 0.04 * wave)
          m.rotation.y = quiet ? 0 : 0.075 * Math.sin(t * 1.7)
        }
        if (k === 'pet-tail') {
          m.rotation.y = quiet ? 0 : Math.sin(t * (o.pet === 0 ? 11 : 5)) * (0.35 + excited * 0.38)
          m.rotation.z = quiet ? 0 : 0.14 * sway
        }
        if (k.startsWith('pet-ear')) m.rotation.z = quiet ? 0 : d * (0.07 * sway + excited * 0.21 * wave)
        if (k.startsWith('pet-wing')) m.rotation.z = quiet ? 0 : d * (0.14 * wave + excited * 0.71 * wave)
        if (k === 'pet-crest') m.rotation.z = quiet ? 0 : 0.12 * wave
        if (k.startsWith('pet-paw')) m.rotation.z = quiet ? 0 : d * (0.05 * wave + (play ? excited * 0.49 * hop : 0))
        if (k.startsWith('pet-foot')) m.rotation.x = quiet ? 0 : d * 0.18 * excited * hop
        if (k === 'pet-heart') {
          m.position.y = quiet ? 1.22 : 0.9 + Math.min(2.7, t) * 0.36
          m.scale.setScalar(quiet ? 0.23 : Math.max(0.001, 0.25 * excited))
        }
        if (k === 'pet-toy') {
          m.position.x = -1.6 + (quiet ? 0 : 0.42 * excited * Math.sin(6 * t))
          m.rotation.z = quiet ? 0 : t * excited * 3
        }
      }
      if (k === 'tile') m.position.y = -1.839 + 0.027 * Math.sin(t * 4 + m.position.x * 2 + m.position.z)
      if(k==='factory-disco') m.rotation.y=t*.38
      if(k==='factory-toaster-lever') m.position.y=.16+.08*Math.sin(t*3)
      if (k.startsWith('drop')) m.position.y = 1.18 - ((Number(k.slice(4)) * 0.191 + t * 1.55) % 2.51)
      if (k.startsWith('garden-')) {
        const n = Number(k.split('-').at(-1))
        if (k.startsWith('garden-stream')) m.scale.x = 0.155 * (1 + 0.08 * Math.sin(t * 2.6 + n))
        if (k.startsWith('garden-foam')) m.scale.y = 0.06 * (1 + 0.33 * Math.sin(t * 2.2 + n))
        if (k.startsWith('garden-ripple')) {
          const r = ((t * 0.23 + n / 3) % 1)
          m.scale.set(0.22 + 0.8 * r, 1, 0.22 + 0.8 * r)
        }
        if (k.startsWith('garden-lily')) m.position.y = -1.35 + 0.021 * Math.sin(t * 2 + n)
        if (k.startsWith('garden-butterfly')) {
          const phase = n * 2.094
          m.position.set(1.89 * Math.sin(t * 0.83 + phase), 0.4 + 0.85 * Math.sin(t * 1.18 + phase + 0.9), 0.66 + 0.41 * Math.cos(t * 0.83 + phase))
          m.rotation.y = 0.62 * Math.cos(t * 0.83 + phase)
          m.rotation.z = 0.16 * Math.sin(t * 1.18 + phase)
        }
        if (k.startsWith('garden-wing')) {
          const phase = Number(k.split('-')[2]) * 0.85
          m.rotation.y = (k.endsWith('-r') ? 1 : -1) * (0.28 + 0.92 * Math.sin(t * 6.5 + phase)**2)
        }
        if (k.startsWith('garden-petal')) {
          const f = ((t * 0.105 + n / 7) % 1)
          m.position.set(2.05 * Math.sin(n * 2.1 + f * 2.4), 1.9 - f * 3.0, 0.65 + 0.37 * Math.sin(n))
          m.rotation.z = f * Math.PI * 2 + n
        }
        if (k === 'garden-new-bloom') {
          const f = quiet ? 1 : Math.min(1, Math.max(0.1, t / 1.35))
          m.scale.setScalar(0.305 * (f * f * (3 - 2 * f)))
          m.rotation.z = 0.12 * Math.sin(t * 1.6 + m.position.x)
        }
      }
      if (k.startsWith('humanity-')) {
        const n=Number(k.split('-').at(-1))
        if(k.startsWith('humanity-crown')) m.rotation.z=0.035*Math.sin(t*1.25+n*.7)
        if(k.startsWith('humanity-mote')) {
          const f=(t*.1+n/8)%1
          m.position.set(2.58*Math.sin(n*2.4+t*.28),-1.35+3.25*f,1.19+.37*Math.cos(n+t*.3))
        }
        if(k.startsWith('humanity-ornament')) {
          m.rotation.z=.095*Math.sin(t*2.1+n*.63)
          m.rotation.y=.12*Math.sin(t*1.6+n*.54)
          if(n===0&&o.newOrnament) {
            const f=quiet?1:Math.min(1,Math.max(.15,t/1.1))
            m.scale.setScalar(f*f*(3-2*f))
          }
        }
      }
      if (k.startsWith('town-')) {
        const n = Number(k.split('-').at(-1))
        if (k.startsWith('town-flag')) m.rotation.y = 0.25 * Math.sin(t*3+n)
        if (k.startsWith('town-balloon')) {
          m.position.y = 0.9 + 0.12 * Math.sin(t*2+n)
          m.rotation.z = 0.09 * Math.sin(t*2.3+n)
        }
        if (k.startsWith('town-flower')) m.rotation.z = 0.09 * Math.sin(t*2+n)
        if (k.startsWith('town-lantern')) m.rotation.z = 0.06 * Math.sin(t*2+n)
        if (k.startsWith('town-decoration') && n === o.newDecoration) {
          const f = quiet ? 1 : Math.min(1, Math.max(0.1,t/1.2))
          m.scale.setScalar(0.72 + 0.28*f*f*(3-2*f))
        }
      }
      if (k === 'bloom' || k === 'charm') m.rotation.z = 0.138 * Math.sin(t * 2 + m.position.x)
      if (k === 'cog') m.rotation.z = t * 0.72
      if (k === 'left') m.rotation.z = t * o.value
      if (k === 'right') m.rotation.z = -t * o.value + 0.31
      if (k.startsWith('pole'))
        m.position.x = d * (o.value ? 1.84 : 1.01) + d * (o.value ? -0.713 : 0.754) * (quiet ? 0 : Math.exp(-t * 3))
      if (k.startsWith('lab-magnet-arrow')) {
        const side=k.endsWith('1')?1:-1
        m.position.x=side*(o.value?1.06:.66)+side*(o.value?1:-1)*.12*Math.sin(t*3)
      }
      if(k.startsWith('lab-circuit')) {
        const i=Number(k.split('-').at(-1))
        const f=(t*.36+i/7)%1
        const segment=Math.floor(f*4), a=f*4-segment
        const points=[[-1.65,-.91],[-1.65,.95],[1.65,.95],[1.65,-.91]]
        const from=points[segment],to=points[(segment+1)%4]
        m.position.set(from[0]+(to[0]-from[0])*a,from[1]+(to[1]-from[1])*a,.19)
      }
      if (k === 'fall') m.position.y = 1.8 - Math.min(2.64, o.run ? (quiet ? 4 : .5*time*time*o.value) : 0)
    }
    return scene
  }
}

// Small everyday sets for the three skill levels.
function lifeSet(g, o) {
  const topic=o.topic
  ground(g, '#5a9e98')
  const fox=group(g,-1.24,-.014,.04,.86)
  fox.name='fox'
  const fur='#ff9142', overalls='#248fa1'
  ball(fox,overalls,0,-.77,0,.72,.79,.61)
  ball(fox,'#4ab7b0',0,-.72,.45,.48,.54,.25)
  box(fox,'#217483',0,-.86,.67,.24,.18,.053)
  for(const d of pair){
    box(fox,'#267f91',d*.32,-.33,.48,.13,.39,.08).rotation.z=d*.15
    ball(fox,gold,d*.32,-.52,.55,.083)
    ball(fox,wood,d*.39,-1.61,.23,.33,.23,.42)
    const arm=group(fox,d*.71,-.38,.03)
    arm.name='skills-arm-'+(d>0?1:0)
    ball(arm,fur,d*.1,-.36,0,.22,.46,.23).rotation.z=d*.22
    ball(arm,'#fff0d5',d*.15,-.72,.015,.19,.19,.2)
  }
  const tail=group(fox,-.5,-1.06,-.39)
  tail.name='skills-tail'
  ball(tail,fur,-.51,.2,-.17,.73,.31,.34).rotation.z=-.47
  ball(tail,'#fff2db',-.93,.43,-.19,.39,.25,.28).rotation.z=-.47
  const head=group(fox,0,.42,.04)
  head.name='skills-head'
  ball(head,fur,0,.01,0,1.03,.91,.88)
  for(const d of pair){
    shape('cone',head,fur,d*.65,.93,-.02,.42,.69,.39).rotation.z=-d*.23
    shape('cone',head,'#ffba9c',d*.65,.93,.16,.24,.48,.24).rotation.z=-d*.23
    ball(head,'#fff3df',d*.41,-.31,.52,.52,.37,.41)
  }
  face(head,0,.06,.87,.97)
  ball(head,'#423144',0,-.11,1.055,.14,.1,.1)
  const prop=group(g,1.27,-.049,.03,.83)
  const fruit=(p,x,y,z,color,size=.28)=>{
    ball(p,color,x,y,z,size,size*.94,size)
    tube(p,wood,x,y+size,z,.025,.07,.025)
    ball(p,'#65bd61',x+.08,y+size,z,.13,.045,.063).rotation.z=.45
  }
  if(topic===0){
    // Open cart basket, handle and fruit actually added by the bonus buttons.
    for(const d of pair) wheel(prop,d*.65,-1.58,.21,.25)
    box(prop,'#327eb5',0,-1.19,0,1.04,.10,.55)
    box(prop,'#66c7e6',0,-.98,0,1.06,.12,.55)
    for(const d of pair){
      box(prop,'#439bbd',d*.96,-.65,0,.055,.36,.54)
      box(prop,'#439bbd',0,-.28,d*.5,1.04,.065,.065)
    }
    for(let i=0;i<6;i++)box(prop,'#75d0ed',(i-2.5)*.32,-.62,.53,.032,.32,.033)
    box(prop,'#57a0c1',0,-.98,.52,1.04,.055,.048)
    box(prop,'#275c84',-.96,.1,0,.065,.31,.06).rotation.z=.52
    box(prop,'#e7ac66',-1.09,.35,0,.27,.06,.12)
    ;(o.basket||[]).slice(-8).forEach((item,i)=>{
      const food=group(prop,((i%3)-1)*.56,-.06+Math.floor(i/3)*.43,.06)
      if(item===2){
        shape('cone',food,'#faa13e',0,0,0,.19,.32,.2).rotation.z=Math.PI
        for(const d of pair)ball(food,'#41ae69',d*.07,.32,0,.07,.19,.065).rotation.z=-d*.34
      } else fruit(food,0,0,0,'#ed5273',.25)
    })
  } else if(topic===1 || topic===2){
    // Savings jar and coins, with total available as text outside the canvas.
    if(topic===2){
      ball(prop,'#f784b4',0,-.55,0,.96,.75,.73)
      ball(prop,'#ffafd3',0,-.52,.67,.42,.25,.19)
      for(const d of pair){
        ball(prop,'#924765',d*.15,-.51,.84,.055,.07,.034)
        ball(prop,'#f784b4',d*.55,-1.12,.22,.22,.46,.23)
        shape('cone',prop,'#f4a4ce',d*.56,.14,.06,.22,.39,.21).rotation.z=-d*.34
        ball(prop,'#563446',d*.37,-.29,.67,.075)
      }
      box(prop,'#884565',0,.19,0,.31,.035,.06)
    } else {
      for(let i=0;i<Math.min(10,Math.max(1,o.total||0));i++)
        tube(prop,'#ffca56',0,-1.61+i*.16,.02,.72,.075,.72)
    }
    const coin=group(prop,0,1.03,.15)
    coin.name='skills-coin'
    tube(coin,'#ffd76f',0,0,0,.48,.073,.48).rotation.x=Math.PI/2
    ring(coin,'#c48b36',0,0,.083,.39)
    shape('heart',coin,'#fff1ac',0,0,.09,.18)
  } else if(topic===3) {
    box(prop,'#e4eff7',0,-.48,0,1.04,1.33,.74)
    box(prop,'#b4cfdf',0,.58,.75,1.02,.24,.055)
    ring(prop,'#648cb0',0,-.64,.77,.77)
    ball(prop,'#293d67',0,-.64,.83,.58,.58,.075)
    const drum=group(prop,0,-.64,.91)
    drum.name='skills-washer'
    for(let i=0;i<3;i++)box(drum,['#ff95bc','#8ee0c3','#97b5ff'][i],.29*Math.sin(i*2.094),.29*Math.cos(i*2.094),0,.19,.13,.05).rotation.z=i*2.094
    ring(prop,'#b5dbfa',0,-.64,.98,.65)
    ball(prop,'#5c92bc',.65,.58,.82,.15,.15,.04)
    for(let i=0;i<3;i++)box(prop,['#edafcf','#ffd68d','#96ceb8'][i],-.13,.94+i*.11,0,.61,.052,.38)
  } else if(topic===4 || topic===7){
    const colors=topic===7?['#28a875','#379cda']:['#b17ace','#edaa59']
    for(const d of pair){
      const c=colors[d>0?1:0]
      box(prop,c,d*.56,-1.04,0,.51,.67,.57)
      box(prop,'#d6e6e7',d*.56,-.34,0,.54,.085,.62)
      box(prop,'#e5eee7',d*.56,-.25,0,.28,.045,.25)
      if(topic===7){
        // Distinct recycling shapes: a clean paper sheet and an empty can.
        if(d<0) box(prop,'#fff8db',d*.55,-.07,.24,.27,.065,.34).rotation.z=.3
        else tube(prop,'#dae5ec',d*.56,-.01,.14,.16,.24,.16)
      } else {
        box(prop,'#ffc76a',d*.56,-.06,.16,.25,.18,.22)
        ball(prop,'#ff7e98',d*.44,.03,-.09,.19)
      }
    }
  } else if(topic===5){
    box(prop,'#7185b0',0,-1.2,0,1.07,.52,.7)
    box(prop,'#dce3ed',0,-.62,0,1.09,.08,.73)
    for(const d of pair) ring(prop,'#4c5271',d*.51,-.51,.15,.35,.035,.35).rotation.x=Math.PI/2
    tube(prop,'#e87679',0,-.07,-.07,.68,.39,.68)
    tube(prop,'#7485a8',0,.38,-.07,.73,.055,.73)
    ball(prop,'#3e577b',0,.51,-.07,.12)
    box(prop,'#49526d',.88,-.04,-.05,.28,.055,.07)
    // A stationary warm-water pot illustration, not a cooking interaction.
  } else if(topic===6){
    tube(prop,'#fff2d7',0,-1.18,.07,1.1,.085,.75)
    ring(prop,'#57b5ce',0,-1.08,.07,1.01,.12,.68).rotation.x=Math.PI/2
    ball(prop,'#f4e4bb',-.42,-.95,0,.43,.18,.34)
    for(let i=0;i<5;i++)ball(prop,'#a75d58',-.18+i*.13,-.92,.31,.085,.075,.08)
    for(let i=0;i<3;i++)ball(prop,'#4baa62',.48+(i-1)*.17,-.88,.02,.19,.17,.17)
    fruit(prop,.46,-.44,.12,'#f6af4c',.31)
    box(prop,'#b6daec',0,-1.47,0,1.11,.13,.84)
  } else if(topic===10){
    box(prop,'#a7c9de',0,-1.09,0,.91,.7,.64)
    box(prop,'#e5f4f5',0,-.38,0,.99,.11,.73)
    ball(prop,'#7ac3dc',0,-.24,.15,.68,.085,.45)
    tube(prop,'#bcc6dc',0,.01,-.37,.095,.37,.095)
    box(prop,'#bcc6dc',0,.35,-.12,.09,.09,.29)
    box(prop,'#6cccb0',.63,-.08,.02,.25,.14,.17)
    for(let i=0;i<5;i++) ball(prop,'#9de1f6',0,0,.29,.10+(i%3)*.035).name='skills-bubble-'+i
  } else if(topic===12){
    // Illustration only: no phone or call actions.
    box(prop,'#454c75',0,-.09,0,.74,1.2,.21)
    box(prop,'#e0edfc',0,.02,.22,.64,.91,.03)
    box(prop,'#4288af',0,.46,.27,.53,.22,.03)
    box(prop,'#f08b85',0,-.12,.28,.41,.105,.04)
    box(prop,'#f08b85',0,-.12,.28,.105,.41,.04)
    box(prop,'#acbad4',0,-.94,.23,.22,.05,.03)
  } else if(topic===13){
    // Marked crossing with a stationary red traffic signal; no walk permission implied.
    box(prop,'#506577',0,-1.66,0,1.4,.09,1.4)
    for(let i=0;i<5;i++)box(prop,'#fff4de',(i-2)*.44,-1.55,.19,.14,.025,.93)
    tube(prop,'#58637c',.25,-.64,-.5,.07,1.05,.07)
    box(prop,'#3b445b',.25,.59,-.5,.4,.83,.25)
    for(let i=0;i<3;i++)ball(prop,['#f45762','#92815d','#526c60'][i],.25,1.09-i*.51,-.23,.19,.19,.09)
    tube(prop,'#e4bc65',-.88,-.9,.63,.078,.7,.078)
    box(prop,'#e8ba55',-.88,-.21,.63,.31,.31,.05).rotation.z=Math.PI/4
    ball(prop,'#fff7dd',-.88,-.21,.69,.09)
  } else if(topic===9){
    box(prop,'#fff8e9',0,0,0,1.08,1.08,.14)
    box(prop,'#f08aa4',0,.85,.15,1.11,.23,.054)
    for(const d of pair)ring(prop,'#bca2d9',d*.55,1.05,.2,.12,.16,.12)
    for(let i=0;i<28;i++){
      const x=((i%7)-3)*.27,y=.43-Math.floor(i/7)*.36
      box(prop,'#d3d6ea',x,y,.15,.103,.13,.022)
      if(i===7||i===14) shape('heart',prop,'#ff82a9',x,y,.184,.083)
    }
  }
}
