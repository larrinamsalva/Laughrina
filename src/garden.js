import {
  db,
  ui,
  $,
  btn,
  panel,
  stage,
  win,
  save,
  toast,
  redraw,
  ask,
  go,
  esc,
  listen,
  select,
  download,
  bind,
  theme,
} from './ui.js'
import { paints } from './data.js'
import { unlock } from './audio.js'
import { swatches } from './factory.js'
const moods = ['Happy', 'Sad', 'Worried', 'Upset', 'Tired', 'Unsure']
const kind = [
  'I can share a little joy today.',
  'I can miss someone and still have a good moment.',
  'It’s okay to ask someone I trust for help.',
  'I can pause before I choose my next words.',
  'I can give myself a break.',
  'I don’t have to figure everything out today.',
]
let feeling = -1,
  breathing = false,
  flower = 0,
  ticks = 0,
  paint = 5,
  brush = 10,
  erase = false,
  draft = '',
  newBloom = false
const gardenView = () => {
  const view = stage({ mode: 'garden', items: db.garden, bg: 2, newBloom }, 'Butterflies, flowers, lily pond and a waterfall') +
    `<h3>${db.garden.length} flowers planted</h3>`
  newBloom = false
  return view
}
function plant(n) {
  if (db.garden.length >= 100) db.garden.shift()
  db.garden.push(n)
  newBloom = true
  win('bloom' + n)
}
function breathe() {
  if (!breathing) return
  const tick = () => {
    if (ui.paused || document.hidden) return
    ticks++
    if (ticks >= 24) {
      breathing = false
      win('breath')
      redraw()
      return
    }
    $('#breath').textContent =
      (ticks % 8 < 4 ? 'Breathe in gently' : 'Breathe out gently') + ' · ' + (4 - (ticks % 4))
    $('#orb').classList.toggle('large', ticks % 8 < 4)
    $('#round').textContent = 'Round ' + (1 + Math.floor(ticks / 8)) + ' of 3'
  }
  const timer = setInterval(tick, 1000)
  ui.clean.push(() => clearInterval(timer))
}
function artbook(index) {
  const coloring = index === 1
  ui.after.push(() => {
    const c = $('#draw'),
      ctx = c.getContext('2d', { willReadFrequently: true })
    const undo = []
    let on = false,
      down = false,
      cursor = [320, 240],
      ready = false
    function startArt() {
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, 640, 480)
      if (coloring) {
        ctx.strokeStyle = '#241942'
        ctx.lineWidth = 6
        const oval = (x, y, a, b, r = 0) => {
          ctx.beginPath()
          ctx.ellipse(x, y, a, b, r, 0, Math.PI * 2)
          ctx.fill()
          ctx.stroke()
        }
        oval(320, 490, 415, 89)
        for (let x = 100; x <= 540; x += 220) {
          ctx.beginPath()
          ctx.rect(x - 10, 234, 20, 189)
          ctx.fill()
          ctx.stroke()
          oval(x - 45, 346, 45, 18, 0.5)
          oval(x + 44, 375, 43, 18, -0.6)
          const y = x === 320 ? 135 : 212
          if (x === 320) {
            ctx.beginPath()
            ctx.rect(x - 10, y, 20, 170)
            ctx.fill()
            ctx.stroke()
          }
          for (let i = 0; i < 7; i++) {
            const a = (i * Math.PI * 2) / 7
            oval(x + 54 * Math.cos(a), y + 54 * Math.sin(a), 41, 22, a)
          }
          oval(x, y, 39, 39)
        }
        oval(540, 59, 41, 41)
      }
      ready = true
    }
    if (db.drawings[index]) {
      const img = new Image()
      img.onload = () => {
        ctx.drawImage(img, 0, 0)
        ready = true
      }
      img.onerror = startArt
      img.src = db.drawings[index]
    } else startArt()
    const snapshot = () => {
      undo.push(ctx.getImageData(0, 0, 640, 480))
      if (undo.length > 10) undo.shift()
    }
    const keep = () => {
      if (!ready) return
      db.drawings[index] = c.toDataURL()
      save()
    }
    const color = () => (erase ? '#ffffff' : paints[paint])
    function flood(x, y) {
      const img = ctx.getImageData(0, 0, 640, 480),
        d = new Uint32Array(img.data.buffer),
        id = y * 640 + x,
        old = d[id]
      const dest = new Uint32Array(
        new Uint8ClampedArray([
          parseInt(color().slice(1, 3), 16),
          parseInt(color().slice(3, 5), 16),
          parseInt(color().slice(5, 7), 16),
          255,
        ]).buffer,
      )[0]
      if (old === dest || old === 0xff421924) return
      const stack = [id]
      while (stack.length) {
        const i = stack.pop()
        if (d[i] !== old) continue
        d[i] = dest
        if (i % 640) stack.push(i - 1)
        if (i % 640 < 639) stack.push(i + 1)
        if (i > 639) stack.push(i - 640)
        if (i < 306560) stack.push(i + 640)
      }
      ctx.putImageData(img, 0, 0)
    }
    function stroke(x, y, first) {
      if (first) {
        snapshot()
        ctx.beginPath()
        ctx.moveTo(x, y)
      }
      if (coloring) {
        flood(x, y)
        return
      }
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.strokeStyle = color()
      ctx.lineWidth = brush
      ctx.lineTo(x, y)
      ctx.stroke()
    }
    const point = (e) => {
      const r = c.getBoundingClientRect()
      return [
        Math.max(0, Math.min(639, Math.floor(((e.clientX - r.left) * 640) / r.width))),
        Math.max(0, Math.min(479, Math.floor(((e.clientY - r.top) * 480) / r.height))),
      ]
    }
    listen(c, 'pointerdown', (e) => {
      if (!ready) return
      on = true
      if (e.isTrusted) c.setPointerCapture(e.pointerId)
      stroke(...point(e), true)
    })
    listen(c, 'pointermove', (e) => {
      if (on && !coloring) stroke(...point(e), false)
    })
    listen(c, 'pointerup', () => {
      if (on) keep()
      on = false
    })
    listen(c, 'lostpointercapture', () => {
      if (on) keep()
      on = false
    })
    listen(c, 'keydown', (e) => {
      if (!ready || (!e.key.startsWith('Arrow') && ![' ', 'Enter'].includes(e.key))) return
      e.preventDefault()
      if ([' ', 'Enter'].includes(e.key)) {
        down = !down
        if (down || coloring) stroke(...cursor, true)
        keep()
      } else {
        cursor[0] = Math.max(
          1,
          Math.min(639, cursor[0] + (e.key === 'ArrowRight' ? 8 : e.key === 'ArrowLeft' ? -8 : 0)),
        )
        cursor[1] = Math.max(
          1,
          Math.min(479, cursor[1] + (e.key === 'ArrowDown' ? 8 : e.key === 'ArrowUp' ? -8 : 0)),
        )
        if (down && !coloring) {
          stroke(...cursor, false)
          keep()
        }
      }
      $('#pen').style.cssText = `display:block;left:${cursor[0] / 6.4}%;top:${cursor[1] / 4.8}%`
    })
    listen($('#undo'), 'click', () => {
      if (undo.length) {
        ctx.putImageData(undo.pop(), 0, 0)
        keep()
      } else toast('No earlier stroke in this session.')
    })
    listen($('#erase'), 'click', () => {
      erase = !erase
      $('#erase').textContent = erase ? 'Use paint' : 'Eraser'
      $('#erase').setAttribute('aria-pressed', String(erase))
    })
    listen($('#clearArt'), 'click', () =>
      ask(
        'Clear this picture?',
        'This replaces the saved picture on this device.',
        () => {
          snapshot()
          startArt()
          db.drawings[index] = null
          save()
        },
        'Clear picture',
      ),
    )
    listen($('#artDownload'), 'click', () => {
      keep()
      c.toBlob((blob) => {
        if (blob) download(blob, 'garden-art.png')
      })
      win('art' + index)
    })
    for (const [i, el] of document.querySelectorAll('.swatch').entries())
      listen(el, 'click', () => {
        paint = i
        erase = false
        $('#erase').textContent = 'Eraser'
        for (const el of document.querySelectorAll('.swatch')) {
          el.textContent = ''
          el.setAttribute('aria-pressed', 'false')
        }
        el.textContent = '✓'
        el.setAttribute('aria-pressed', 'true')
      })
  })
  return panel(
    coloring ? 'Color a flower field' : 'Sketchbook',
    coloring
      ? 'Pick a color, then tap any space to fill it. Your picture saves here automatically.'
      : 'Choose a color. Draw with a finger, pen or mouse. Your picture saves here automatically.',
    '<div class="pad"><canvas tabindex="0" class="drawing" width="640" height="480" id="draw" aria-label="Art canvas. Arrows move. Space paints."></canvas><i id="pen"></i></div>',
    swatches(paint, () => {}) +
      (coloring
        ? ''
        : `<label>Brush size<input type="range" min="2" max="48" value="${brush}" data-input="${bind((e) => (brush = +e.target.value))}"></label>`) +
      `<div class="row"><button class="btn" id="undo">Undo</button><button class="btn" id="erase">${erase ? 'Use paint' : 'Eraser'}</button><button class="btn" id="clearArt">Clear</button><button class="btn gold" id="artDownload">Download picture</button></div><p class="muted">Keyboard · Focus the canvas and use arrow keys. Space ${coloring ? 'fills a section.' : 'starts or stops a line.'}</p>`,
  )
}
export function garden(p) {
  if (p === 0)
    return panel(
      'How do you feel?',
      'Choose a feeling to hear a kind thought, or skip to any activity. Your mood stays out of saved data.',
      gardenView(),
      `<div class="fields">${moods
        .map((m, i) =>
          btn(
            m,
            () => {
              feeling = i
              win('mood')
              redraw()
            },
            '',
            feeling === i ? 'active' : '',
          ),
        )
        .join('')}</div>
 <h3 aria-live="polite">${kind[feeling] || 'Every feeling is welcome.'}</h3>${btn('Plant a flower', () => go(3, 3), 'Flower2', 'gold')}<p class="muted">This space is for quiet play. When you need support, talk to someone you trust or a qualified professional.</p>`,
    )
  if (p === 1) {
    ui.after.push(breathe)
    return panel(
      'Breathe with a bubble',
      'Follow three gentle rounds at your own pace. Breathe normally or stop any time.',
      '<div class="breathing"><div id="orb" class="' +
        (breathing && ticks % 8 < 4 ? 'large' : '') +
        '"></div></div>',
      `<h3 id="breath" aria-live="polite">${breathing ? (ticks % 8 < 4 ? 'Breathe in gently' : 'Breathe out gently') : ticks === 24 ? 'Nicely done. Take a moment.' : 'Ready when you are.'}</h3><p id="round">${breathing ? 'Round ' + (1 + Math.floor(ticks / 8)) + ' of 3' : ''}</p>` +
        btn(
          breathing ? 'Stop' : ticks === 24 ? 'Breathe again' : 'Start breathing',
          () => {
            ticks = 0
            breathing = !breathing
            redraw()
          },
          breathing ? 'Pause' : 'Play',
          'gold',
        ),
    )
  }
  if (p === 2)
    return panel(
      'Gratitude journal',
      'What made you smile today? Write a few words or simply think about it.',
      gardenView(),
      `<p class="muted">Private to this browser. People with access to this device or a backup can read entries. Avoid personal details.</p><label>Today I’m thankful for…<textarea id="note" maxlength="800" data-input="${bind((e) => (draft = e.target.value))}">${esc(draft)}</textarea></label>
 <div class="row">${btn(
   'Save entry',
   () => {
     const text = $('#note').value.trim()
     if (!text) return toast('Write a few words first.')
     if (db.journal.length >= 500) return toast('Export a backup and clear some entries first.')
     db.journal.unshift(text)
     draft = ''
     plant(5)
     win('journal')
     redraw()
   },
   'Save',
   'gold',
 )}${
   db.journal.length
     ? btn(
         'Delete all',
         () =>
           ask(
             'Delete all entries?',
             'This will clear every journal entry stored here.',
             () => {
               db.journal = []
               save()
               redraw()
             },
             'Delete all',
           ),
         'Trash2',
       )
     : ''
 }</div>
 ${db.journal
   .map(
     (s, i) =>
       `<div class="setting"><p class="preserve">${esc(s)}</p>${btn(
         'Delete entry',
         () =>
           ask(
             'Delete this entry?',
             'Remove this private note from the browser?',
             () => {
               db.journal.splice(i, 1)
               save()
               redraw()
             },
             'Delete',
           ),
         'Trash2',
         'compact',
       )}</div>`,
   )
   .join('')}`,
    )
  if (p === 3)
    return panel(
      'Plant a flower',
      'Choose a bloom to add to your garden. The 20 newest flowers show by the waterfall.',
      gardenView(),
      select(
        'Flower color',
        ['Peach', 'Yellow', 'Coral', 'Orange', 'Lavender', 'Blue'],
        flower,
        (i) => (flower = i),
      ) +
        btn(
          'Plant my flower',
          () => {
            plant(flower)
            redraw()
          },
          'Flower2',
          'gold',
        ) +
        btn('Visit the quiet space', () => go(3, 6), 'Heart'),
    )
  if (p === 4 || p === 5) return artbook(p - 4)
  const s = db.settings
  return panel(
    'Your quiet space',
    'Stay as long as you like. Let the waterfall flow or turn on a soft melody.',
    gardenView(),
    `<h3>There’s no rush. You can rest here.</h3>${['nature', 'music']
      .map((k) =>
        btn(
          (s[k] && (k === 'music' || s.effects) ? 'Stop ' : 'Play ') +
            (k === 'nature' ? 'waterfall' : 'garden music'),
          () => {
            if (!unlock()) return toast('Sound unavailable on this device.')
            s[k] = !(s[k] && (k === 'music' || s.effects))
            if (s.nature && k === 'nature') s.effects = true
            save()
            theme()
            redraw()
          },
          'Music',
        ),
      )
      .join('')}${btn('Back to feelings', () => go(3, 0), 'Heart', 'gold')}`,
  )
}
export function resetGarden() {
  breathing = false
  ticks = 0
  feeling = -1
  flower = 0
  brush = 10
  paint = 5
  erase = false
  if (ui.part === 4 || ui.part === 5) $('#clearArt').click()
  else {
    if (ui.part === 2) draft = ''
    redraw()
    toast('Activity restarted. Your garden and notes are safe.')
  }
}
