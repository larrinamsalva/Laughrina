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
    } else if(k>=6) {
      const lens=['#463d5d','#634278','#6b4667','#24435d','#39384e','#6f3e76'][k-6]
      if(k===6){
        a.rotation.z=-d*.15
        oval(a,c,0,-.02,0,.313,.275,.06)
        oval(a,lens,0,-.02,.057,.273,.237,.036)
        arc(a,W,.012,[-.18,.065,.089],[-.10,.13,.09],[.04,.19,.072])
      } else if(k===7){
        star(a,c,0,0,0,.34)
        star(a,lens,0,0,.05,.26)
      } else if(k===8){
        loop(a,c,0,0,.01,.318,.318,.13)
        ball(a,lens,0,0,0,.31,.31,.042)
        ball(a,'#e4c7ed',-.09,.09,.035,.105,.026,.014).rotation.z=.6
      } else if(k===9){
        box(a,c,0,0,0,.35,.21,.065)
        box(a,lens,0,0,.055,.315,.17,.036)
        box(a,'#71cce4',-.095,.09,.095,.12,.021,.02).rotation.z=.26
      } else if(k===10){
        box(a,c,0,0,0,.335,.298,.055)
        box(a,lens,0,0,.054,.28,.245,.045)
        ball(a,'#a8b8db',-.1,.1,.102,.12,.034,.013).rotation.z=.5
      } else {
        for(let i=0;i<7;i++){
          const t=i*Math.PI*2/7
          ball(a,c,.265*Math.sin(t),.265*Math.cos(t),0,.137,.137,.06)
        }
        ball(a,lens,0,0,.035,.235,.235,.046)
        ball(a,'#f8dbaa',-.09,.1,.07,.053,.053,.019)
      }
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
function earrings(h,a) {
  if(!a.earring)return
  const c=palettes.jewel[a.earringColor].color
  for(const d of side){
    const drop=group(h,d*1.015,-.275,a.hair===12?.74:[1,4,6,7,11,13].includes(a.hair)?.57:.18)
    drop.name='earring'+d
    ball(drop,c,0,0,0,.064)
    if(a.earring===2)loop(drop,c,0,-.14,.025,.115,.16,.21)
    if(a.earring===3){
      tube(drop,c,0,-.11,0,.024,.084,.024)
      ball(drop,'#fff6eb',0,-.23,.02,.105,.13,.105)
    }
    if(a.earring===4) shape('heart',drop,c,0,-.19,.015,.13)
    if(a.earring===5) star(drop,c,0,-.18,.01,.15)
    if(a.earring===6){
      shape('prism',drop,c,0,-.18,0,.10,.13,.10).rotation.x=Math.PI/2
      ball(drop,W,0,-.14,.085,.03)
    }
  }
}
function hairBows(h,a){
  const k=a.bow
  if(!k)return
  const c=palettes.paint[a.bowColor].color, trim=tint(c,-.25)
  const z=a.hat?.99:[6,7,11,12,13].includes(a.hair)?.91:.78
  const bow=(x,y,angle,s)=>{
    const g=group(h,x,y,z,s)
    g.name='accessory-bow'
    g.rotation.z=angle
    for(const d of side){
      ball(g,c,d*.24,0,0,.24,.22,.12).rotation.z=-d*.29
      box(g,trim,d*.10,-.22,-.025,.085,.19,.04).rotation.z=-d*.4
      ball(g,tint(c,.2),d*.24,.05,.106,.075,.037,.018)
    }
    ball(g,trim,0,0,.10,.105,.135,.08)
  }
  if(k===1)bow(.68,.79,-.47,.72)
  if(k===2)bow(0,.98,0,1.17)
  if(k===3)for(const d of side)bow(d*.68,.77,-d*.35,.7)
  if(k===4){
    loop(h,c,0,.33,.015,1.04,.88,.075)
    bow(.63,.83,-.4,.72)
  }
  if(k===5) for(const d of side){
    const f=group(h,d*.76,.72,z)
    f.name='accessory-bow'
    for(let i=0;i<5;i++)ball(f,c,.115*Math.sin(i*1.257),.115*Math.cos(i*1.257),0,.10,.10,.072)
    ball(f,gold,0,0,.077,.077)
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
  earrings(h,a)
  hairBows(h,a)
}

// Sculpted tapered locks follow a smooth path, with shallow grooves running
// along the length of each lock rather than disconnected beads or balls.
function hairLock(p,c,points,grooved=true){
  const id='hair-lock-'+grooved+'-'+points.join(';')
  return mesh(p,c,id,()=>{
    const centers=new CatmullRomCurve3(points.map(v=>new Vector3(...v.slice(0,3))))
    const v=[], faces=[], n=Math.min(104,Math.max(28,points.length*3)), sides=points.length>12?12:20
    const up=new Vector3(0,0,1)
    for(let j=0;j<=n;j++){
      const t=j/n,pos=centers.getPoint(t), tangent=centers.getTangent(t)
      const cross=new Vector3().crossVectors(tangent,up)
      if(cross.lengthSq()<.001)cross.set(1,0,0)
      cross.normalize()
      const depth=new Vector3().crossVectors(tangent,cross).normalize()
      const u=t*(points.length-1), k=Math.min(points.length-2,Math.floor(u)),f=u-k
      const w=points[k][3]*(1-f)+points[k+1][3]*f
      const d=points[k][4]*(1-f)+points[k+1][4]*f
      for(let i=0;i<=sides;i++){
        const ang=i*2*Math.PI/sides, ripple=grooved?1+.021*Math.cos(ang*6):1
        const a=pos.clone().addScaledVector(cross,w*Math.cos(ang)*ripple).addScaledVector(depth,d*Math.sin(ang)*ripple)
        v.push(a.x,a.y,a.z)
      }
    }
    for(let j=0;j<n;j++)for(let i=0;i<sides;i++){
      const a=j*(sides+1)+i,b=a+sides+1
      faces.push(a,a+1,b,b,a+1,b+1)
    }
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(v,3));g.setIndex(faces);g.computeVertexNormals()
    return g
  })
}
function hairFringe(a,c,style,tall){
  const shade=tint(c,-.10),light=tint(c,.026)
  if(!tall)return
  if([1,6,7,11,12,13].includes(style)){
    // A visible center part and swept, tapered face-framing layers.
    for(const d of side){
      for(let i=0;i<3;i++){
        const o=i*.095
        hairLock(a,i===1?light:c,[
          [d*(.045+o),1.035-o*.2,.14,.055,.065],
          [d*(.30+o),.91-o*.18,.57,.16,.105],
          [d*(.65+o),.68-o*.32,.65,.18,.12],
          [d*(.87+o*.38),.27-o,.40,.13,.12],
          [d*(.93+o*.20),-.25-o,.31,.04,.055]])
      }
    }
  }else if(style===4){
    // A softer curtain fringe with varied lengths over the forehead.
    for(let i=0;i<6;i++){
      const x=(i-2.5)*.25
      hairLock(a,i===2?light:c,[[x*.54,1.02,.30,.09,.07],[x,.87,.65,.137,.12],
        [x*1.13+.035,.60+.12*Math.abs(x),.80,.13,.095],[x*1.19+.06,.47+.17*Math.abs(x),.82,.018,.022]])
    }
  }else{
    // Side-part with distinct overlapping locks that taper toward the temple.
    for(let i=0;i<5;i++){
      const o=i*.088
      hairLock(a,i===2?light:c,[[.38-o*.35,.99,.15-o*.30,.08,.07],
        [.09-o,.91+o*.24,.64-o*.51,.17,.13],
        [-.38-o*.40,.76+o*.30,.77-o*.52,.22,.125],
        [-.79-o*.25,.43+o*.52,.47-o*.30,.14,.13],
        [-.87,.22+o*.64,.35-o*.22,.025,.038]])
    }
    hairLock(a,shade,[[.47,.90,.29,.08,.07],[.76,.69,.52,.17,.12],[.89,.37,.42,.15,.12],[.91,.06,.32,.025,.05]])
  }
}
function hairCurtain(a,c,style){
  const bob=style===4,straight=style===7,deep=style===11,body=style===6
  const len=bob?1.03:straight?1.68:deep?1.53:body?1.63:1.48
  const amp=straight?.018:bob?.035:deep?.195:body?.135:.09
  const shade=tint(c,-.11), light=tint(c,.023)
  // The back is a continuous underlayer, with sculpted overlapping lengths.
  oval(a,shade,0,-.34,-.64,.94,bob?.79:1.08,.48)
  for(let i=0;i<13;i++){
    const t=1.25+i*(Math.PI*2-2.50)/12
    const x=Math.sin(t),z=Math.cos(t),d=x<0?-1:1
    const pts=[[x*.57,.74,z*.51,.12,.13],[x*.87,.32,z*.79,.21,.18]]
    for(let j=0;j<=6;j++){
      const u=j/6, phase=(deep?10.2:body?6.8:5.0)*u+i*.29
      const wav=amp*Math.sin(phase)
      const r=.90+.13*Math.sin(Math.PI*u)+wav
      const y=-.13-(len-.13)*u
      pts.push([x*r+d*.05*u,y,z*(.85+.11*Math.cos(phase))-.08, j===6?.05:(j===5?.18:.23),j===6?.05:.17])
    }
    hairLock(a,i%4===1?light:c,pts)
  }
  // Front layers sweep down the shoulders; leave eyes and mouth unobstructed.
  for(const d of side){
    for(let i=0;i<5;i++){
      const extra=i*.041
      const points=[[d*(.70+extra),.56-i*.035,.53-i*.085,.105,.10],
        [d*(.91+extra),.13,.43-i*.095,.13,.13]]
      for(let j=0;j<=5;j++){
        const u=j/5,phase=(deep?9.1:body?6.4:4.3)*u+i*.31
        const x=.91+extra+amp*.82*Math.sin(phase)+.10*u
        const y=-.27-(len-.27-i*.055)*u
        points.push([d*x,y,.43-i*.085+.05*Math.cos(phase),j===5?.025:j===4?.10:.125,j===5?.035:.10])
      }
      hairLock(a,i===1?light:c,points)
      if(straight||bob)arc(a,tint(c,.035),.007,...points.slice(1,-1).map(([x,y,z,w,dep])=>[x+d*w*.24,y,z+dep*.95]))
    }
  }
}
// A three-strand plait really crosses adjacent locks in alternating directions.
// Each strand is one continuous tapered mesh, not a series of round beads.
function plait(p,c,anchors,r,swaps,tie){
  const curve=new CatmullRomCurve3(anchors.map(a=>new Vector3(...a)))
  const strands=[[],[],[]],order=[0,1,2]
  const point=(strand,t,slot,z)=>{
    const center=curve.getPoint(t)
    const radius=r*(.96+.10*Math.sin(t*Math.PI))*(1-.40*t*t*t)
    strands[strand].push([center.x+slot*radius*.64,center.y,center.z+z*radius,radius*.43,radius*.39])
  }
  for(let i=0;i<3;i++)point(i,0,i-1,0)
  for(let step=0;step<swaps;step++){
    const left=step%2===0?0:1, right=left+1
    const front=order[step%2===0?left:right]
    const t=(step+.5)/swaps
    for(let slot=0;slot<3;slot++){
      const moving=slot===left||slot===right
      point(order[slot],t,moving?(left+right)/2-1:slot-1,moving?(order[slot]===front?.53:-.49):0)
    }
    const tmp=order[left];order[left]=order[right];order[right]=tmp
    for(let slot=0;slot<3;slot++)point(order[slot],(step+1)/swaps,slot-1,0)
  }
  for(let i=0;i<3;i++)hairLock(p,i===0?tint(c,.035):i===1?c:tint(c,-.14),strands[i],false)
  const end=curve.getPoint(1), tip=curve.getTangent(1), small=r*.61
  if(tie){
    const band=group(p,end.x,end.y,end.z)
    band.quaternion.setFromUnitVectors(new Vector3(0,-1,0),tip)
    tube(band,tint(c,-.36),0,0,0,small*.98,.033,small*.87)
  }
  hairLock(p,c,[[end.x,end.y,end.z,small*.75,small*.68],
    [end.x+tip.x*r*.4,end.y+tip.y*r*.4,end.z+tip.z*r*.4,small*.65,small*.56],
    [end.x+tip.x*r*.95,end.y+tip.y*r*.95,end.z+tip.z*r*.95,.012,.012]])
}
function braidedHair(p,c,style,tall){
  const box=style===13
  for(const d of side){
    if(!box){
      plait(p,c,[[d*.66,.65,.42],[d*.90,.10,.47],[d*.97,-.35,.52],
        [d*1.00,-.81,.44],[d*.91,-1.27,.40],[d*.76,-1.61,.41]],.19,15,true)
      // Combed crown follows the scalp into the start of each braid.
      if(tall)for(let i=0;i<3;i++)arc(p,tint(c,-.10),.009,
        [d*(.10+i*.09),1.02,.20-i*.10],[d*(.35+i*.11),.93,.41-i*.06],
        [d*(.64+i*.07),.69,.47-i*.08],[d*.78,.44,.43-i*.07])
    }else{
      // Several slender, individually woven braids with a tapered natural end.
      for(let i=0;i<5;i++){
        const t=1.12+i*.43,x=Math.sin(t),z=Math.cos(t)
        plait(p,c,[[d*x*.73,.62+i*.05,z*.63],[d*x*.95,.11,z*.85],
          [d*(x+.07),-.48,z*.94],[d*(x+.13),-1.03,z*.97],
          [d*(x+.07),-1.57+(i%3)*.07,z*.95]],.091,15,false)
      }
    }
  }
  if(box)for(let i=0;i<3;i++){
    const x=(i-1)*.44
    plait(p,c,[[x*.7,.83,-.52],[x,.28,-.85],[x*1.05,-.40,-.99],[x,-1.53,-.94]],.095,15,false)
  }
}
function styleHair(h,style,c,hat){
  if(style===10)return
  const accent=tint(c,.026),shade=tint(c,-.11),cropped=style===9
  const a=group(h,0,0,0)
  // Close-fitting base with a tapered natural hairline.
  mesh(a,c,'hair-base-'+cropped,()=>{
    const faces=[],points=[]
    for(let j=0;j<=20;j++)for(let i=0;i<=48;i++){
      const t=i*Math.PI/24,f=Math.cos(t)
      const edge=f>.51?1.013-.066*f+(cropped?-.15:0):Math.min(2.51,1.025+(.51-f)*2.34)
      const r=edge*j/20,inset=j===20?.79:j===19?.96:1
      const texture=cropped?.006*Math.cos(36*t)*Math.sin(r):.004*Math.cos(18*t)*Math.sin(r)
      points.push((inset+texture)*Math.sin(r)*Math.sin(t),(inset+texture)*Math.cos(r),(inset+texture)*Math.sin(r)*f)
      if(j<20&&i<48){const n=j*49+i;faces.push(n,n+49,n+1,n+1,n+49,n+50)}
    }
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(points,3));g.setIndex(faces);g.computeVertexNormals();return g
  },0,.03,-.044,cropped?1.014:1.056,cropped?.98:1.028,cropped?.957:1.012)
  if(cropped)return
  const tall=!hat||[7,8,12,13,14].includes(hat)
  if(!tall){a.scale.set(.954,.929,.966);a.position.y=-.037}
  if([0,1,3,4,5,6,7,11,12,13].includes(style))hairFringe(a,c,style,tall)
  if([1,4,6,7,11].includes(style))hairCurtain(a,c,style)
  if(style===12||style===13)braidedHair(a,c,style,tall)
  if(style===2){
    // Individual soft, curved curls, rooted into the cap.
    for(let row=0;row<3;row++)for(let i=0;i<10;i++){
      const t=i*Math.PI/5+row*.31,r=.95-row*.20,z=Math.cos(t)*r*.91-.10,
        x=Math.sin(t)*r,y=.38+row*.27+Math.cos(t)*.27
      if(!tall&&(row>0||Math.cos(t)>.45))continue
      const d=Math.sin(t)<0?-1:1
      hairLock(a,i%4===0?accent:c,[[x*.9,y-.09,z*.91,.08,.08],
        [x+d*.11,y+.13,z+.10,.16,.15],[x+d*.05,y+.29,z+.15,.19,.17],
        [x-d*.13,y+.17,z+.26,.15,.12],[x-d*.08,y+.01,z+.17,.026,.035]])
    }
    if(tall)oval(a,c,0,.91,-.12,.59,.28,.60)
  }
  if(style===3){
    for(const d of side){
      const bun=group(a,d*(tall?.82:1.0),tall?.85:.33,-.32,tall?1:.75)
      oval(bun,c,0,0,0,.43,.40,.42)
      for(let j=0;j<6;j++){
        const t=j*Math.PI/3
        arc(bun,j%2?shade:accent,.017,[.13*Math.cos(t),.35,.12*Math.sin(t)],
          [.36*Math.cos(t),.14,.34*Math.sin(t)],[.41*Math.cos(t+.35),-.04,.36*Math.sin(t+.35)],
          [.22*Math.cos(t+.72),-.30,.20*Math.sin(t+.72)])
      }
      tube(bun,shade,0,-.32,0,.24,.035,.26)
    }
  }
  if(style===5){
    const pony=group(a,0,tall?.72:.10,-.91)
    oval(pony,gold,0,0,0,.33,.10,.26)
    for(let i=-2;i<=2;i++){
      hairLock(pony,i===0?accent:c,[[i*.07,.03,0,.09,.09],[i*.13,-.20,-.19,.20,.16],
        [i*.12+.14,-.56,-.33,.20,.16],[i*.10+.26,-1.03,-.28,.15,.14],[i*.08+.32,-1.43,-.13,.025,.035]])
    }
  }
  if(style===8&&tall){
    for(let i=-3;i<=3;i++){
      const x=i*.24,y=.84-i*i*.021
      hairLock(a,i===-2?accent:c,[[x,y,.12,.14,.16],[x-i*.025,y+.19,-.04,.17,.14],
        [x-i*.07,y+.43,-.18,.035,.041]])
    }
  }
}
// Continuous fabric shells with shaped crowns and brims. A shared mesh cache
// keeps geometry reusable when the avatar changes color or animation pose.
function hatShell(p, c, id, rings, sculpt = (x,y,z) => [x,y,z], from = 0, sweep = Math.PI*2) {
  return mesh(p,c,'hat-shell-'+id,()=>{
    const v=[],indices=[],segments=48
    for (const [rx,ry,rz] of rings) {
      for(let i=0;i<=segments;i++){
        const t=from+sweep*i/segments
        v.push(...sculpt(rx*Math.sin(t),ry,rz*Math.cos(t),t))
      }
    }
    for(let row=0;row<rings.length-1;row++)for(let i=0;i<segments;i++){
      const a=row*(segments+1)+i,b=a+segments+1
      indices.push(a,a+1,b,b,a+1,b+1)
    }
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(v,3))
    g.setIndex(indices);g.computeVertexNormals()
    return g
  })
}
function hatBand(p,c,id,y,rx,rz,h,sculpt){
  return hatShell(p,c,id,[[rx-.015,y-h,rz-.015],[rx,y-h*.87,rz],[rx,y+h*.87,rz],[rx-.015,y+h,rz-.015]],sculpt)
}
function hatBrim(p,c,id,y,rx,rz,sculpt,inner=1){
  const rim=tint(c,-.19)
  // A rounded, double-sided brim, with a contrasting narrow bound edge.
  hatShell(p,c,id+'-brim',[[inner,y-.045,inner*.97],[rx-.025,y-.045,rz-.025],
    [rx,y-.018,rz],[rx,y+.018,rz],[rx-.025,y+.045,rz-.025],[inner,y+.045,inner*.97]],sculpt)
  hatBand(p,rim,id+'-edge',y,rx+.004,rz+.004,.025,sculpt)
}
function billedHat(p,c,id,y){
  // Rounded curved peak: narrow near the temples, projecting farther at center.
  const shape = (x,h,z,t) => [x,h-.085*Math.pow(Math.sin(t),2)-.24*Math.max(0,z-1),z]
  const sector=[-1.36,2.72]
  hatShell(p,c,id+'-peak',[[1.04,y-.035,.98],[1.10,y-.035,1.56],[1.13,y-.015,1.68],
    [1.13,y+.014,1.68],[1.10,y+.035,1.56],[1.04,y+.035,.98]],shape,...sector)
  hatShell(p,tint(c,-.25),id+'-binding',[[1.13,y-.022,1.68],[1.145,y-.012,1.69],
    [1.145,y+.012,1.69],[1.13,y+.022,1.68]],shape,...sector)
  for(const [i,r] of [1.48,1.59].entries()){
    const pts=Array.from({length:9},(_,j)=>{
      const t=-1.30+2.60*j/8
      return shape((1.045+i*.04)*Math.sin(t),y+.044,r*Math.cos(t),t)
    })
    arc(p,tint(c,-.13),.009,...pts)
  }
}
function headwear(h,k,c,hair){
  if(!k)return
  const p=group(h,0,hair===2?.056:0,0), trim=tint(c,-.28), light=tint(c,.18)
  const flat=(x,y,z)=>[x,y,z]
  if(k===1){
    // Six-panel baseball cap, embroidered eyelets, top button and curved peak.
    const dome=[[1.11,.55,1.06],[1.14,.69,1.08],[1.10,.91,1.04],
      [.94,1.11,.9],[.65,1.29,.63],[.32,1.37,.32],[.01,1.39,.01]]
    hatShell(p,c,'baseball',dome)
    for(let i=0;i<6;i++){
      const t=(i+.5)*Math.PI/3
      arc(p,trim,.012,...dome.slice(1).map(([rx,y,rz])=>[(rx+.007)*Math.sin(t),y+.008,(rz+.007)*Math.cos(t)]))
      oval(p,trim,.99*Math.sin(t),.99,.93*Math.cos(t),.035,.036,.035)
    }
    hatBand(p,trim,'baseball-band',.59,1.12,1.07,.047)
    billedHat(p,c,'baseball',.59)
    oval(p,trim,0,1.395,0,.095,.045,.095)
    star(p,W,0,.92,1.055,.13)
  }else if(k===2){
    // Ribbed knit beanie, a thick folded cuff, and a fluffy pom-pom.
    const knit=(x,y,z,t)=>{const r=1+.013*Math.cos(t*24);return [x*r,y,z*r]}
    hatShell(p,c,'beanie',[[1.10,.53,1.06],[1.13,.76,1.09],[1.07,.98,1.04],[.87,1.19,.83],
      [.51,1.36,.50],[.12,1.43,.12],[.01,1.44,.01]],knit)
    hatBand(p,trim,'beanie-fold',.66,1.16,1.12,.14,knit)
    for(let i=0;i<32;i++){
      const t=i*Math.PI/16
      arc(p,light,.014,[1.158*Math.sin(t),.56,1.121*Math.cos(t)],
        [1.172*Math.sin(t),.66,1.137*Math.cos(t)],[1.158*Math.sin(t),.76,1.122*Math.cos(t)])
    }
    ball(p,c,0,1.45,0,.15)
    for(let j=0;j<9;j++){const t=j*Math.PI*2/9;ball(p,light,.115*Math.sin(t),1.45,.115*Math.cos(t),.06)}
    box(p,W,.36,.63,1.055,.12,.074,.027).rotation.y=.32
  }else if(k===3){
    // Western felt hat with side-upturned brim and a pinched, creased crown.
    const curl=(x,y,z)=>[x,y+.28*Math.pow(Math.abs(x)/1.47,4)-.10*Math.pow(Math.abs(z)/1.38,4),z]
    hatBrim(p,c,'western',.63,1.47,1.38,curl,.96)
    const crease=(x,y,z)=>[x,y-.15*Math.exp(-x*x*12)*Math.max(0,y-1.02)*3,z]
    hatShell(p,c,'western-crown',[[1.02,.61,1.01],[1.03,.75,1.02],[.93,1.10,.94],[.85,1.30,.87],[.55,1.33,.61],[.02,1.31,.02]],crease)
    hatBand(p,'#63391e','western-leather',.77,1.045,1.03,.067)
    box(p,gold,.56,.77,.899,.105,.083,.028).rotation.y=.5
    box(p,'#63391e',.56,.77,.92,.06,.042,.025).rotation.y=.5
  }else if(k===4){
    // Polished costume crown, rolled rim, raised jewels and sculpted points.
    const a=group(p,0,.64,0)
    hatBand(a,trim,'crown-rim',.06,1.00,.98,.065)
    hatShell(a,c,'crown-body',[[1,.07,.98],[1.02,.23,1.0],[1.03,.30,1.01]])
    for(let i=0;i<8;i++){
      const t=i*Math.PI/4,b=group(a,Math.sin(t),.27,Math.cos(t)*.98)
      b.rotation.y=t
      shape('cone',b,c,0,.1,0,.20,.25,.135)
      ball(b,light,0,.31,0,.054)
      oval(b,i%2?ruby:'#27c4ce',0,-.11,.08,.073,.09,.04)
    }
  }else if(k===5){
    // Broad fabric sunhat: soft waves in the brim and a wrapped ribbon.
    const wave=(x,y,z,t)=>[x,y+.09*Math.sin(t*4)*Math.pow(Math.hypot(x,z)/1.55,3)-.07*Math.max(0,z-1),z]
    hatBrim(p,c,'sunhat',.66,1.54,1.43,wave)
    hatShell(p,c,'sunhat-crown',[[1.06,.62,1.03],[1.07,.81,1.04],[.97,1.01,.95],[.69,1.22,.68],[.30,1.29,.3],[.01,1.30,.01]])
    hatBand(p,trim,'sunhat-ribbon',.76,1.08,1.05,.09)
    const bow=group(p,.98,.76,.47);bow.rotation.y=1.12
    for(const d of side)oval(bow,trim,d*.15,0,0,.18,.105,.06).rotation.z=d*.25
    ball(bow,light,0,0,.06,.07)
  }else if(k===6){
    hatBrim(p,c,'top-hat',.63,1.29,1.20,flat,.89)
    hatShell(p,c,'top-hat-crown',[[.96,.62,.94],[.96,.78,.94],[.93,1.1,.91],[.99,1.34,.96],[1.01,1.38,.98],
      [.99,1.42,.96],[.01,1.42,.01]])
    hatBand(p,trim,'top-hat-satin',.78,.985,.965,.10)
    box(p,light,.48,.78,.846,.13,.10,.028).rotation.y=.5
  }else if(k===7 || k===13){
    // Padded headband and layered plush fabric ears with an inset lining.
    if(hair===2)p.scale.set(1.075,1.06,1)
    loop(p,trim,0,.13,0,1.045,1.005,.053)
    for(const d of side){
      const ear=group(p,d*(k===7?.69:.46),k===7?1.04:1.07,-.03)
      ear.rotation.z=-d*(k===7?.32:.19)
      if(k===7){
        shape('cone',ear,c,0,0,0,.34,.43,.25)
        shape('cone',ear,'#ff9cbc',0,-.043,.12,.21,.28,.11)
      }else{
        oval(ear,c,0,.23,0,.22,.45,.16)
        oval(ear,'#ffa5c7',0,.23,.125,.123,.335,.047)
        arc(ear,tint(c,-.13),.012,[-.12,.05,.11],[-.18,.26,.10],[-.10,.52,.10],[0,.59,.09])
      }
    }
  }else if(k===8){
    const bow=group(p,.65,.83,hair===2?.985:.76);bow.rotation.z=-.42
    for(const d of side){
      oval(bow,c,d*.23,0,0,.24,.175,.11).rotation.z=d*.20
      arc(bow,trim,.015,[d*.06,0,.10],[d*.22,.055,.105],[d*.36,.09,.07])
      oval(bow,c,d*.11,-.15,0,.095,.23,.065).rotation.z=d*.28
    }
    oval(bow,trim,0,0,.11,.097,.124,.078)
  }else if(k===9){
    // Soft slouched beret, tucked lower edge and a small fabric tab.
    const drape=(x,y,z,t)=>[x-.16*Math.max(0,y-.75),y-.12*x+.045*Math.cos(t*3)*Math.hypot(x,z),z]
    hatShell(p,c,'beret',[[1.03,.67,1.01],[1.15,.79,1.10],[1.24,.92,1.12],
      [1.22,1.05,1.09],[.91,1.19,.93],[.50,1.27,.48],[.01,1.29,.01]],drape)
    hatBand(p,trim,'beret-band',.70,1.055,1.035,.065,drape)
    oval(p,trim,-.10,1.31,0,.055,.10,.055).rotation.z=.25
  }else if(k===10){
    // Bucket hat with a downward fabric brim, two rows of stitched binding.
    const droop=(x,y,z)=>[x,y-.24*Math.max(0,Math.hypot(x,z)-.96),z]
    hatBrim(p,c,'bucket',.68,1.34,1.30,droop)
    hatShell(p,c,'bucket-crown',[[1.055,.65,1.035],[1.03,.81,1.01],[.95,1.21,.94],[.93,1.28,.92],[.84,1.31,.83],[.01,1.31,.01]])
    hatBand(p,trim,'bucket-seam',.72,1.06,1.04,.035)
    hatBand(p,tint(c,-.16),'bucket-stitch',.715,1.24,1.21,.012,droop)
    box(p,W,.36,.80,.98,.12,.065,.02).rotation.y=.3
  }else if(k===11){
    // Chef's toque: clean lower band and vertical pleats in the puffed crown.
    hatBand(p,c,'chef-band',.79,1.01,.99,.22)
    hatBand(p,trim,'chef-edge',.59,1.02,1.0,.026)
    const pleat=(x,y,z,t)=>{const s=1+.032*Math.cos(t*14);return [x*s,y,z*s]}
    hatShell(p,c,'chef-crown',[[.98,.96,.96],[1.08,1.13,1.06],[1.04,1.40,1.02],
      [.82,1.57,.80],[.44,1.63,.43],[.01,1.65,.01]],pleat)
  }else if(k===12){
    const band=group(p,0,.64,0);hatBand(band,'#437d49','flower-base',0,1.04,1.01,.045)
    for(let j=0;j<10;j++){
      const t=j*Math.PI/5, f=group(band,1.04*Math.sin(t),.035,1.01*Math.cos(t));f.rotation.y=t
      oval(f,'#71ac58',-.15,0,0,.15,.055,.042).rotation.z=.5
      oval(f,'#568f4c',.15,0,0,.15,.055,.042).rotation.z=-.5
      for(let i=0;i<6;i++)oval(f,j%2?c:light,.10*Math.sin(i*Math.PI/3),.10*Math.cos(i*Math.PI/3),.04,.088,.082,.044)
      ball(f,gold,0,0,.093,.055)
    }
  }else if(k===14){
    // Open-top sport visor with adjustable fabric band and curved peak.
    hatBand(p,c,'visor-band',.66,1.17,1.13,.102)
    hatBand(p,trim,'visor-upper',.76,1.17,1.13,.018)
    billedHat(p,c,'visor',.58)
    box(p,light,0,.67,1.13,.18,.064,.024)
  }else if(k===15){
    // Pinched fedora crown, center dent, satin ribbon and snap brim.
    const snap=(x,y,z)=>[x,y+.12*Math.pow(x/1.35,2)-.15*Math.max(0,z-0.8),z]
    hatBrim(p,c,'fedora',.65,1.32,1.27,snap,.98)
    const dent=(x,y,z)=>[x*(1-.10*Math.max(0,z)*Math.max(0,y-.95)*3),
      y-.15*Math.exp(-x*x*14)*Math.max(0,y-1.03)*4,z]
    hatShell(p,c,'fedora-crown',[[1.01,.63,1.00],[1.04,.75,1.02],[.96,1.03,.95],[.87,1.26,.84],[.57,1.31,.61],[.01,1.31,.01]],dent)
    hatBand(p,trim,'fedora-ribbon',.77,1.05,1.035,.085)
    const ribbon=group(p,.86,.77,.59);ribbon.rotation.y=.95
    box(ribbon,trim,0,0,.03,.23,.14,.045);box(ribbon,light,0,0,.06,.07,.15,.032)
  }
}

function clothes(root, a, c, skin, shoeColor) {
  const k = a.outfit,
    trim = tint(c, -0.31),
    dress = [2,8,12,17].includes(k),
    jacket = [1,5,7,13,16].includes(k),
    shortPants = k===18
  const base = group(root, 0, -0.795, 0)
  const pants = [3,15,19].includes(k) ? c : k === 9 || k===14 ? W : k === 11 || k===18 ? trim : k === 5 || k === 7 ? '#28263a' : jeans
  const armColor = [3,9,13,14,19].includes(k) ? W : c
  const shirt = jacket || [3,9,19].includes(k) ? W : c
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
    } else if(k===8)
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
  if(k===12){
    flare(base,c,0,-.66,0,.55,.83,.44,.72)
    flare(base,trim,0,-1.065,0,.80,.83,.062,.73)
    for(let i=0;i<7;i++)star(base,'#ffe9b8',(i-3)*.19,-.55+(i%2)*.17,.45-.02*Math.abs(i-3),.055)
    shape('heart',base,'#fff2cf',0,.06,.39,.13)
  }
  if(k===13){
    // Varsity jacket with striped ribbing and varsity star.
    tube(base,trim,0,-.39,0,.55,.075,.36)
    tube(base,W,0,-.39,0,.553,.021,.37)
    star(base,gold,.31,.16,.40,.125)
    for(let i=0;i<3;i++)ball(base,W,0,.17-i*.15,.389,.026)
  }
  if(k===14){
    box(base,W,0,-.15,.36,.35,.33,.055)
    box(base,trim,.20,.08,.423,.095,.08,.025)
    for(const d of side)for(let i=0;i<3;i++)ball(base,trim,d*.17,.30-i*.13,.375,.032)
    tube(base,c,0,-.37,0,.55,.055,.375)
  }
  if(k===15){
    for(let i=0;i<6;i++)star(base,W,(i%3-1)*.27,.23-Math.floor(i/3)*.28,.36,.065)
    box(base,trim,.26,-.17,.38,.16,.14,.03)
    ball(base,gold,.26,-.09,.43,.039)
  }
  if(k===16){
    for(const d of side){
      box(base,trim,d*.34,.18,.35,.18,.14,.05)
      for(let i=0;i<3;i++)box(base,'#f3cf91',d*(.19+i*.1),.035,.413,.021,.09,.021)
    }
    shape('prism',base,ruby,0,.28,.415,.22,.14,.17).rotation.x=-Math.PI/2
    tube(base,'#764b36',0,-.32,0,.56,.065,.38)
    box(base,gold,0,-.32,.41,.125,.074,.032)
  }
  if(k===17){
    flare(base,tint(c,.4),0,-.39,0,.42,.91,.19,.75)
    flare(base,c,0,-.56,0,.63,.95,.10,.74)
    flare(base,tint(c,.23),0,-.68,0,.65,.92,.10,.73)
    shape('heart',base,W,0,.09,.394,.13)
  }
  if(k===18){
    for(let i=0;i<4;i++)tube(base,['#fff0c8',trim,'#fff0c8',trim][i],0,.12-i*.12,0,.559,.039,.38)
    for(const d of side)box(base,W,d*.30,.22,.34,.12,.035,.02).rotation.z=d*.4
  }
  if(k===19){
    for(const d of side){
      box(base,c,d*.25,.23,.31,.074,.27,.058).rotation.z=-d*.24
      ball(base,gold,d*.21,.12,.40,.045)
    }
    box(base,c,0,-.16,.31,.34,.30,.075)
    for(let i=0;i<4;i++)box(base,[ruby,gold,'#39cb9a','#5aa9ff'][i],0,.06-i*.075,.391,.21,.035,.025)
    tube(base,c,0,-.38,0,.542,.104,.36)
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
    const short = [2, 3, 4, 6, 8,12,17,18,19].includes(k)
    ball(arm, short ? skin : armColor, 0, -0.37, 0, 0.162, 0.403, 0.175)
    if (!short) tube(arm, k === 9 ? c : trim, 0, -0.623, 0, 0.159, 0.083, 0.164)
    ball(arm, armColor, 0, -0.116, 0, dress ? 0.237 : 0.19, 0.245, 0.212)
    if (k === 4 || k === 9 || k === 11) tube(arm, k === 9 ? c : W, 0, -0.241, 0, 0.174, 0.036, 0.189)
    ball(arm, skin, 0, -0.798, 0, 0.164, 0.185, 0.177)
    ball(arm, skin, -0.101 * d, -0.74, 0.088, 0.079, 0.108, 0.084)
    if (k === 7) tube(arm, '#ffe382', 0, -0.7, 0, 0.166, 0.041, 0.172)
    const leg = group(base, d * 0.252, -0.426, 0)
    leg.name = 'leg' + d
    const lc = dress || shortPants ? skin : pants
    ball(leg, lc, 0, -0.322, 0, 0.215, 0.462, 0.266)
    flare(leg, lc, 0, -0.457, 0, 0.205, 0.161, 0.257, 1.17)
    if (k === 11 || k === 9) box(leg, k === 9 ? c : W, d * 0.129, -0.435, 0.156, 0.041, 0.229, 0.039)
    if(shortPants){
      ball(leg,pants,0,-.15,0,.228,.27,.276)
      tube(leg,W,0,-.35,0,.211,.04,.265)
    } else if (!dress) tube(leg, tint(lc, -0.18), 0, -0.682, 0, 0.194, 0.049, 0.221)
    shoe(leg, a.shoe, shoeColor, d, skin)
  }
}
function shoe(parent, k, c, d, skin) {
  const g = group(parent, 0, -0.823, 0.04)
  g.rotation.y = d * 0.09
  if(k>=6){
    const trim=tint(c,-.26)
    const boot=[6,7,11].includes(k), pump=k===9
    oval(g,c,0,-.01,.09,.251,pump?.11:.17,.397)
    oval(g,[7,9,13].includes(k)?'#493040':W,0,-.128,.09,.264,k===8?.098:.056,.412)
    if(boot){
      tube(g,c,0,k===6?.23:.17,-.016,.218,k===6?.24:.18,.249)
      tube(g,trim,0,k===6?.46:.35,-.015,.226,.052,.256)
      if(k===6)for(const d of side)box(g,'#f8e8c3',d*.08,.43,.235,.035,.065,.025)
      if(k===7){
        star(g,gold,0,.18,.249,.11)
        box(g,'#62422e',0,-.155,-.16,.20,.062,.14)
      }
      if(k===11)for(let i=0;i<3;i++)box(g,'#ecdfc7',0,.1-i*.015,.19+i*.06,.13,.025,.028)
    }
    if(k===8 || k===12){
      ball(g,W,0,-.03,.35,.22,.10,.15)
      for(let i=0;i<3;i++)box(g,W,0,.12,.13+i*.068,.13,.02,.025)
      if(k===8)for(let i=0;i<3;i++)box(g,trim,0,-.11,.25-i*.13,.27,.018,.025)
      else star(g,gold,d*.20,.02,.20,.105)
    }
    if(pump){
      ball(g,skin,0,.07,.04,.168,.075,.156)
      for(const d of side)ball(g,tint(c,.38),d*.09,.105,.33,.10,.075,.057)
      ball(g,trim,0,.105,.36,.055)
      box(g,'#493040',0,-.16,-.17,.16,.07,.12)
    }
    if(k===10){
      oval(g,tint(c,.42),0,.03,.24,.25,.15,.22)
      for(const d of side){
        oval(g,c,d*.10,.17,.32,.08,.16,.069).rotation.z=-d*.12
        ball(g,'#694451',d*.07,.07,.429,.025)
      }
      ball(g,'#d87699',0,.036,.44,.035)
    }
    if(k===13){
      ball(g,skin,0,.06,.027,.16,.075,.14)
      box(g,trim,0,.088,.18,.23,.045,.089)
      box(g,gold,0,.105,.192,.074,.028,.043)
    }
    return
  }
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
