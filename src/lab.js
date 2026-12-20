import { pieces, kinds, paints, range } from './data.js'
import {
  ui,
  db,
  win,
  save,
  toast,
  go,
  panel,
  btn,
  select,
  redraw,
  ask,
  esc,
  listen,
  stage,
  bind,
  $,
} from './ui.js'
import { quiz } from './quiz.js'
import { swatches } from './factory.js'
const blueprints = [
  ['..000..', '..505..', '...0...', '.70007.', '..000..', '..2.2..'],
  ['.......', '.......', '..443..', '..000..', '1000001', '.2...2.'],
  ['.......', '.......', '0.....0', '3333333', '0.....0', '0.....0'],
  ['...4...', '..444..', '.44444.', '.05050.', '.00000.', '.00.00.'],
  ['...6...', '..000..', '..010..', '.40004.', '..000..', '..6.6..'],
  ['....6..', '.7..0..', '..7.5..', '..0001.', '..0.0..', '.22.22.'],
]
const goals = [
  'Give your robot a second pair of eyes.',
  'Add a headlight using a ball.',
  'Add supports under the span.',
  'Build a chimney above the roof.',
  'Add a booster to each side.',
  'Try meshing a few more gears.',
]
const symbol = ['■', '●', '◉', '▬', '▲', '◕', '△', '⚙']
function template(kind) {
  const blocks = []
  blueprints[kind].forEach((row, y) =>
    [...row].forEach((s, x) => {
      if (s !== '.')
        blocks.push({ kind: +s, color: s === '4' ? 8 : s === '0' ? (kind + 4) % 10 : s === '7' ? 4 : 6, x, y })
    }),
  )
  return { kind, name: kinds[kind] + ' ' + (db.inventions.length + 1), blocks }
}
let plan,
  editing = -1,
  material = 0,
  tint = 5,
  erase = false,
  history = [],
  drag,
  changed = false
const defaults = [0, 1, 0, 0, 1.6, 2]
let settings = [...defaults],
  other = 3,
  run = false
function choose(i) {
  plan = template(i)
  history = []
  editing = -1
  changed = false
  erase = false
  redraw()
}
function place(x, y, from) {
  history.push(plan.blocks.map((v) => ({ ...v })))
  if (history.length > 45) history.shift()
  const piece = from || { kind: material, color: tint }
  plan.blocks = plan.blocks.filter((b) => (b.x !== x || b.y !== y) && b !== from)
  if (!erase || from) plan.blocks.push({ ...piece, x, y })
  changed = true
  redraw()
}
function board() {
  ui.after.push(() => {
    const el = $('#tools')
    listen(el, 'pointerdown', (e) => {
      const b = e.target.closest('[data-piece],[data-x]')
      if (!b || e.button !== 0) return
      const { piece, x, y } = b.dataset
      const from = piece === undefined ? plan.blocks.find((c) => c.x === +x && c.y === +y) : null
      if (piece === undefined && (!from || erase)) return
      drag = { from, kind: +piece, start: e.clientX, top: e.clientY, moved: false, src: b }
      if (e.isTrusted) b.setPointerCapture(e.pointerId)
    })
    const cancel = () => {
      drag = null
      $('.ghost')?.remove()
    }
    ui.clean.push(cancel)
    listen(el, 'pointercancel', cancel)
    listen(el, 'pointermove', (e) => {
      if (!drag) return
      if (!drag.moved && Math.hypot(e.clientX - drag.start, e.clientY - drag.top) > 5) {
        const ghost = document.createElement('span')
        ghost.className = 'ghost'
        ghost.textContent = symbol[drag.from?.kind ?? drag.kind]
        ghost.style.color = paints[drag.from?.color ?? tint]
        document.body.append(ghost)
        drag.moved = true
      }
      if (drag.moved) {
        $('.ghost').style.left = e.clientX + 'px'
        $('.ghost').style.top = e.clientY + 'px'
      }
    })
    listen(el, 'pointerup', (e) => {
      if (drag?.moved) {
        const dest = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-x]')
        if (dest) {
          if (!drag.from) {
            material = drag.kind
            erase = false
          }
          place(+dest.dataset.x, +dest.dataset.y, drag.from)
        }
      }
      cancel()
    })
  })
  return `<div id="tools"><div class="pieces">${pieces
    .map((s, k) =>
      btn(
        `<b style="color:${paints[tint]}">${symbol[k]}</b>${s}`,
        () => {
          material = k
          erase = false
          redraw()
        },
        '',
        material === k && !erase ? 'active' : '',
        `data-piece="${k}" aria-label="${s}"`,
      ),
    )
    .join('')}</div>
 <div class="board">${range(42)
   .map((i) => {
     const x = i % 7,
       y = Math.floor(i / 7),
       b = plan.blocks.find((a) => a.x === x && a.y === y)
     return `<button data-x="${x}" data-y="${y}" data-do="${bind(() => place(x, y))}" aria-label="Column ${x + 1} row ${y + 1} · ${b ? pieces[b.kind] : 'empty'}" style="color:${b ? paints[b.color] : 'var(--edge)'}">${b ? symbol[b.kind] : '·'}</button>`
   })
   .join('')}</div></div>`
}
function storePlan(copy) {
  plan.name = $('#invName').value.trim()
  if (!plan.name || !plan.blocks.length) return toast('Give your invention a name and at least one part.')
  if (copy || editing < 0) {
    if (db.inventions.length >= 500)
      return toast('Your gallery is full. Export a backup before removing old plans.')
    editing = db.inventions.length
  }
  db.inventions[editing] = structuredClone(plan)
  changed = false
  if (save()) {
    win('project' + plan.kind)
    toast('Invention saved in your gallery.')
  }
  redraw()
}
function discard(fn) {
  if (changed)
    ask(
      'Leave this design?',
      'Changes since your last save will be lost. Cancel to keep building.',
      fn,
      'Continue',
    )
  else fn()
}
const puzzles = [
  [
    'Which frame keeps its shape at flexible corners?',
    'A triangle',
    'A square',
    'A rectangle',
    'Three fixed sides make a rigid triangle.',
  ],
  [
    'Which helps a tall tower stand?',
    'A wider base',
    'More weight on top',
    'A smaller base',
    'Keep the center of mass over the base.',
  ],
  [
    'Two gears mesh. The first turns left. How does the other turn?',
    'To the right',
    'To the left',
    'It cannot move',
    'Teeth push the other gear in the opposite direction.',
  ],
  [
    'A pretend circuit has a gap. Why is the bulb dark?',
    'The path is open',
    'Too much gravity',
    'Gears are missing',
    'A simple circuit needs a complete path.',
  ],
  [
    'Which part helps a toy car roll?',
    'A round wheel',
    'A square block',
    'A pyramid',
    'A wheel stays the same distance from its center as it rolls.',
  ],
]
export function lab(p) {
  plan ??= template(0)
  if (p === 0)
    return panel(
      '3D workshop',
      'Drag a part to a square, or pick a part and tap a square. Move placed parts by dragging. Turn the 3D model to inspect it.',
      stage({ mode: 'build', blocks: plan.blocks, bg: 3 }, kinds[plan.kind]) +
        `<label>Invention name<input id="invName" type="text" maxlength="40" value="${esc(plan.name)}" autocomplete="off" data-input="${bind(
          (e) => {
            plan.name = e.target.value
            changed = true
          },
        )}"></label><div class="row">${btn(editing < 0 ? 'Save invention' : 'Save changes', () => storePlan(false), 'Save', 'gold')}${editing >= 0 ? btn('Save a copy', () => storePlan(true), 'Copy') : ''}${btn('Open gallery', () => go(4, 7), 'Images')}</div>`,
      select(
        'Choose a starting design',
        kinds,
        plan.kind,
        (n) => {
          if (changed) $('#blueprint').value = plan.kind
          discard(() => choose(n))
        },
        'blueprint',
      ) +
        swatches(tint, (i) => {
          tint = i
          erase = false
          redraw()
        }) +
        board() +
        `<div class="row">${btn(
          erase ? 'Place parts' : 'Erase parts',
          () => {
            erase = !erase
            redraw()
          },
          'Trash2',
          erase ? 'active' : '',
        )}${btn(
          'Undo',
          () => {
            if (history.length) {
              plan.blocks = history.pop()
              changed = true
              redraw()
            } else toast('Add or move a part first.')
          },
          'Undo2',
        )}${btn(
          'Clear board',
          () =>
            ask(
              'Clear the board?',
              'You can undo this while building.',
              () => {
                history.push(plan.blocks)
                plan.blocks = []
                changed = true
                redraw()
              },
              'Clear',
            ),
          'X',
        )}</div><p>Try this · ${goals[plan.kind]}</p>`,
      'Choose a color before you place a part. Select Save before closing your browser.',
    )
  if (p === 6)
    return quiz('eng', puzzles, 'Engineering puzzles', () =>
      stage({ mode: 'build', blocks: plan.blocks, bg: 3 }, 'Your invention'),
    )
  if (p === 7)
    return panel(
      'Invention gallery',
      'Reopen a design, improve it and save your changes, or save another copy.',
      stage({ mode: 'build', blocks: plan.blocks, bg: 3 }, 'Current design'),
      (db.inventions.length
        ? db.inventions
            .map(
              (item, i) =>
                `<div class="row">${btn(
                  esc(item.name),
                  () =>
                    discard(() => {
                      plan = structuredClone(item)
                      history = []
                      editing = i
                      changed = false
                      go(4, 0)
                    }),
                  'FolderOpen',
                  'grow',
                )}${btn(
                  'Delete',
                  () =>
                    ask(
                      'Delete this invention?',
                      item.name,
                      () => {
                        db.inventions.splice(i, 1)
                        if (i === editing) editing = -1
                        else if (i < editing) editing--
                        save()
                        redraw()
                      },
                      'Delete',
                    ),
                  'Trash2',
                  'compact',
                )}</div>`,
            )
            .join('')
        : '<p>No inventions saved yet. Build something in the workshop to see it here.</p>') +
        btn('Go to workshop', () => go(4, 0), 'Plus', 'gold'),
    )
  const labels = ['Workshop', 'Two meshing gears and motor', 'Two magnets with marked poles', 'Pretend battery, switch and bulb', 'Gravity drop tower and marked height scale', 'Balance beam with two stacks of blocks']
  const view = stage({ mode: 'experiment', bg: 3, part: p, value: settings[p], other, run }, labels[p])
  const change = (n) => {
    settings[p] = n
    win('lab' + p)
    redraw()
  }
  if (p === 1)
    return panel(
      'Gears',
      'Change the motor to see how the neighboring gear turns.',
      view,
      `<h3>${settings[p] === 0 ? 'Motor stopped' : settings[p] < 0 ? 'Reversing' : settings[p] === 3 ? 'High speed' : 'Low speed'}</h3><div class="row">${['Slow', 'Fast', 'Reverse', 'Stop'].map((s, i) => btn(s, () => change([1, 3, -1, 0][i]))).join('')}</div><p>Each tooth pushes the other gear in the opposite direction.</p>`,
    )
  if (p === 2)
    return panel(
      'Magnet lab',
      'Flip one magnet. Red and blue mark opposite poles. Watch the gap.',
      view,
      `<h3>${settings[p] ? 'Like poles push apart.' : 'Opposite poles pull together.'}</h3>` +
        btn('Flip magnet', () => change(+!settings[p]), 'ArrowLeftRight', 'gold'),
    )
  if (p === 3)
    return panel(
      'Light the bulb',
      'Use the pretend switch to open and close the path. Play here only. Leave real wires and outlets to adults.',
      view,
      `<h3>${settings[p] ? 'Closed path · Light on' : 'Open path · Light off'}</h3>` +
        btn(settings[p] ? 'Open switch' : 'Close switch', () => change(+!settings[p]), 'Lightbulb', 'gold'),
    )
  if (p === 4)
    return panel(
      'Gravity drop',
      'Compare how quickly the same ball falls from the same height in two places.',
      view,
      select('Location', ['Moon', 'Earth'], settings[p] > 2 ? 1 : 0, (n) => {
        run = false
        settings[p] = n ? 9.8 : 1.6
        redraw()
      }) +
        btn(
          'Drop ball',
          () => {
            run = true
            change(settings[p])
          },
          'Play',
          'gold',
        ) +
        `<p>${run ? 'On ' + (settings[p] > 2 ? 'Earth the ball falls faster.' : 'the Moon the ball takes longer.') : 'Try both places. Gravity pulls objects down.'} Reduced motion shows the result directly.</p>`,
    )
  const adjust = (key, amount) => {
    if (key === 0) settings[5] = Math.max(0, Math.min(6, settings[5] + amount))
    else other = Math.max(0, Math.min(6, other + amount))
    if (other === settings[5] && other) win('balance')
    redraw()
  }
  return panel(
    'Shape balance',
    'Add or remove blocks to balance the beam. Match two nonempty stacks.',
    view,
    `<h3>${settings[5] === other ? (other ? 'Balanced!' : 'Add a block on each side.') : 'Which side needs more?'}</h3>${['Left', 'Right'].map((s, i) => `<div class="row"><strong>${s} · ${i ? other : settings[5]}</strong>${btn('Add', () => adjust(i, 1), 'Plus', '', `aria-label="Add ${s}"`)}${btn('Remove', () => adjust(i, -1), 'Minus', '', `aria-label="Remove ${s}"`)}</div>`).join('')}`,
    'The blocks are equally heavy. Count the blocks on each side.',
  )
}
export function resetLab() {
  if (!ui.part) discard(() => choose(plan.kind))
  else if (ui.part === 7) go(4, 0)
  else {
    settings = [...defaults]
    other = 3
    run = false
    redraw()
    toast('Experiment restarted.')
  }
}
