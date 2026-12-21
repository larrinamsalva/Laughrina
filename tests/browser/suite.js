const frame = document.querySelector('#app'),
  output = document.querySelector('#report')
const sizes = [
  [320, 680],
  [360, 800],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1366, 900],
]
const preview = (w, h) => {
  frame.width = w
  frame.height = h
}
for (const [id, n] of [
  ['phone', 1],
  ['tablet', 3],
  ['desktop', 5],
])
  document.querySelector('#' + id).onclick = () => preview(...sizes[n])
let checks = 0,
  failed = [],
  screen = 'start',
  count = 0,
  steps = [],
  running = false
const delay = (n) => new Promise((resolve) => setTimeout(resolve, n))
const key = 'giggleverse-test-v1'
const state = () => JSON.parse(localStorage.getItem(key))
const doc = () => frame.contentDocument,
  win = () => frame.contentWindow
const q = (s) => doc().querySelector(s),
  all = (s) => Array.from(doc().querySelectorAll(s))
const note = (s) => {
  steps.push(s)
  paint()
}
const paint = () =>
  (output.textContent = `${checks} checks · ${failed.length} failures · ${screen}\n${steps.join('\n')}\n${[...new Set(failed)].slice(0, 28).join('\n')}`)
const assert = (condition, message) => {
  checks++
  if (!condition) {
    failed.push(screen + ' · ' + message)
    paint()
  }
}
const need = (condition, message) => {
  assert(condition, message)
  if (!condition) throw Error(message)
}
function find(text, scope = '') {
  return all(scope + ' button').find((b) => (b.getAttribute('aria-label') || b.textContent.trim()) === text)
}
function click(text, scope = '') {
  const target = find(text, scope)
  need(target && !target.disabled, 'missing or disabled ' + text)
  target.click()
}
function pick(label, index) {
  const el = all('select').find((s) => s.parentElement.firstChild.textContent.trim() === label)
  need(el?.options[index], 'select ' + label + index)
  el.selectedIndex = index
  el.dispatchEvent(new Event('change', { bubbles: true }))
}
function fill(sel, value) {
  const el = q(sel)
  need(el, sel)
  el.value = value
  el.dispatchEvent(new Event('input', { bubbles: true }))
}
async function waitFor(test, label) {
  const t = performance.now()
  while (!test() && performance.now() - t < 8000) await delay(25)
  need(test(), label)
}
async function scene() {
  if (q('#scene')) {
    await waitFor(() => q('#scene[data-ready]'), '3D loaded')
    const c = q('#scene'),
      pixels = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
    let opaque = 0
    for (let i = 3; i < pixels.length; i += 192) opaque += pixels[i] > 0 ? 1 : 0
    assert(opaque > 16, 'nonempty 3D render')
    count++
  }
}
function inspect() {
  const d = doc()
  assert(d.documentElement.scrollWidth <= d.documentElement.clientWidth + 1, 'overflow at ' + frame.width)
  for (const el of all(
    'button:not(.portal):not([hidden]),.band,.intro,h1,h2,h3,.side,.visual,.portal .band span',
  )) {
    if (!el.offsetWidth) continue
    if (el.scrollWidth > el.clientWidth + 3 || el.scrollHeight > el.clientHeight + 4)
      assert(
        false,
        `clipped ${el.textContent.substring(0, 22)} @${frame.width} ${el.scrollWidth}x${el.scrollHeight} in ${el.clientWidth}x${el.clientHeight}`,
      )
  }
}
const widths = () => {
  for (const size of sizes) {
    preview(...size)
    inspect()
  }
  preview(390, 844)
}
async function visit(index, part = 0) {
  const id = ['factory', 'kindness', 'skills', 'garden', 'lab', 'paws', 'tree', 'domistika'][index]
  screen = id + ' ' + part
  paint()
  if (!q('.portals')) {
    click('Home')
    await waitFor(() => q('.portals'), 'home')
  }
  all('button.portal')[index].click()
  await waitFor(() => q('.worldhead') && q('.playarea'), 'enter')
  if (part) {
    all('.tabs button')[part].click()
    await waitFor(() => all('.tabs button')[part].classList.contains('active'), 'activity')
  }
  await scene()
}
async function load() {
  const loaded = new Promise((resolve) => (frame.onload = resolve))
  frame.src = '../'
  await loaded
  await waitFor(() => q('.portal'), 'hub loaded')
  win().addEventListener('error', (e) => assert(false, e.message))
  win().addEventListener('unhandledrejection', (e) => assert(false, String(e.reason)))
}
async function levels() {
  const total = [10, 2, 3, 7, 8, 3, 3, 1]
  for (const [i, length] of total.entries()) {
    await visit(i)
    assert(all('.tabs button').length === length, 'activity count')
    click('Activities')
    assert(all('dialog .listing').length === length, 'menu items')
    click('Close', 'dialog')
    click('Help')
    assert(q('dialog p')?.textContent.length > 5, 'help')
    click('Close', 'dialog')
    click('Pause')
    click('Resume', 'dialog')
    for (let p = 0; p < length; p++) {
      screen = 'world ' + i + ' part ' + p
      paint()
      if (p > 0) {
        click('Next activity')
        await waitFor(() => all('.tabs button')[p].classList.contains('active'), 'Next activity')
        await scene()
        click('Back')
        await waitFor(() => all('.tabs button')[p - 1].classList.contains('active'), 'Back')
        all('.tabs button')[p].click()
        await waitFor(() => all('.tabs button')[p].classList.contains('active'), 'tab')
        await scene()
      }
      assert(q('.intro p').textContent.length > 5, 'instructions')
      if (find('Hint')) {
        click('Hint')
        click('Got it', 'dialog')
      }
      widths()
    }
    click('Next world')
    await waitFor(
      () =>
        q('h1').textContent ===
        [
          'Kindness Kingdom',
          'Ready for the Real World',
          'The Feel Better Garden',
          'Little Inventors Laboratory',
          'Rescue Paws Adventure',
          'The Tree of Humanity',
          'Domistika Art Work Lab',
          'The Giggle Factory',
        ][i],
      'next world',
    )
    click('Home')
    await waitFor(() => q('.portal'), 'home')
  }
  note('37 activity screens checked at six sizes. Home, Back, Next, Help, Pause, Resume and menus checked.')
}
async function questions() {
  for (const [w, p, keyName, n] of [
    [0, 6, 'guess', 4],
    [0, 7, 'punch', 4],
    [1, 0, 'kind', 10],
    [2, 0, 'skill0', 14],
    [2, 1, 'skill1', 14],
    [2, 2, 'skill2', 14],
    [4, 6, 'eng', 5],
  ]) {
    await visit(w, p)
    click('Restart')
    for (let j = 0; j < n; j++) {
      const qz = state().quiz[keyName]
      if (j > 0) assert(qz.at === j, 'question ' + j)
      let right
      const choices = all('.choices button')
      if (qz) right = qz.order.indexOf(0)
      if (right === undefined) {
        choices[0].click()
        right = state().quiz[keyName].order.indexOf(0)
        if (right !== 0) all('.choices button')[right].click()
      } else {
        choices[(right + 1) % 3].click()
        assert(q('.miss') && q('.feedback').textContent.includes('Try'), 'kind retry')
        all('.choices button')[right].click()
      }
      assert(q('.right') && state().quiz[keyName].correct.includes(j), 'correct answer ' + j)
      inspect()
      click(j === n - 1 ? 'Finish round' : 'Next question')
    }
    need(q('h2').textContent === 'Round complete!' && q('progress').value === n, 'round complete')
    if (find('Next level')) {
      click('Next level')
      await waitFor(() => all('.tabs button')[p + 1].classList.contains('active'), 'level')
      click('Back')
      await waitFor(() => q('h2').textContent === 'Round complete!', 'back to round')
    }
    click('Play again')
    assert(q('.choices') && q('progress').value === 1, 'replay')
  }
  note('65 questions completed across 7 rounds with retries, level changes, full scores and replay.')
  await visit(1, 1)
  assert(state().coins === 20, '20 kindness coins')
  for (let i = 0; i < 6; i++) all('.fields button')[i].click()
  assert(state().coins === 8 && state().town.length === 6, 'decorations and coins')
  await scene()
}
async function comedy() {
  await visit(0)
  for (let i = 0; i < 15; i++) {
    pick('Name game', i)
    click('Make my name')
    assert(state().actor.style === i && q('.funname').textContent.length > 5, 'name ' + i)
  }
  for (const s of ['First letter', 'Middle letter', 'Month', 'Mood', 'Color', 'Food']) pick(s, 2)
  click('Make my name')
  assert(q('.funname').textContent.includes('Gold Giggly Fries'), 'custom name')
  click('Random name')
  click('Customize')
  await waitFor(() => q('.swatch'), 'character')
  for (let i = 0; i < 8; i++) {
    pick('Mascot', i)
    await scene()
    assert(state().actor.model === i, 'character')
  }
  for (let i = 0; i < 4; i++) {
    pick('Pose', i)
    pick('Backdrop', i)
    await scene()
  }
  all('.swatch')[3].click()
  click('Save character')
  click('Make a poster')
  await waitFor(() => find('Save image'), 'poster')
  await scene()
  click('Preview poster')
  await waitFor(() => q('dialog .result')?.naturalWidth === 1080, 'PNG 1080px')
  assert(q('dialog .result').naturalHeight === 1080, 'square')
  click('Done', 'dialog')
  click('Save image')
  await visit(0, 3)
  click('Reveal punchline')
  click('Next joke')
  assert(find('Reveal punchline'), 'next joke')
  await visit(0, 4)
  click('Make a story')
  assert(q('.side h3').textContent.length > 60, 'story')
  await visit(0, 5)
  for (let i = 0; i < 6; i++) all('.fields button')[i].click()
  click('Stop effects')
  assert(!state().settings.effects, 'effects off')
  await visit(0, 8)
  for (let i = 0; i < 4; i++) click(q('.current').textContent, '.fields')
  assert(find('Play again', '.side'), 'dance completed')
  click('Play again', '.side')
  await visit(0, 9)
  click('Spin the wheel')
  await waitFor(() => !find('Spin the wheel').disabled, 'wheel finished')
  note(
    'All 15 names, 8 mascot models, 4 poses, 4 scenes, 6 sound pads, square PNG, stories, jokes, dance and wheel.',
  )
}
function pointer(el, type, x, y, device = 'touch') {
  const r = el.getBoundingClientRect()
  el.dispatchEvent(
    new (win().PointerEvent)(type, {
      bubbles: true,
      pointerType: device,
      pointerId: 17,
      clientX: r.left + r.width * x,
      clientY: r.top + r.height * y,
      buttons: type === 'pointerup' ? 0 : 1,
    }),
  )
}
async function tools() {
  await visit(3)
  for (const b of ['Happy', 'Sad', 'Worried', 'Upset', 'Tired', 'Unsure']) click(b)
  await visit(3, 1)
  click('Start breathing')
  await delay(1100)
  assert(q('#breath').textContent.includes('3'), 'breathing clock')
  click('Stop')
  await visit(3, 2)
  fill('#note', '<b>Beach walk</b>')
  click('Save entry')
  assert(q('.preserve').textContent === '<b>Beach walk</b>' && !q('.preserve b'), 'safe journal')
  click('Delete entry')
  click('Cancel', 'dialog')
  assert(state().journal.length === 1, 'delete canceled')
  click('Delete entry')
  click('Delete', 'dialog')
  assert(state().journal.length === 0, 'deleted')
  await visit(3, 3)
  for (let i = 0; i < 6; i++) {
    pick('Flower color', i)
    click('Plant my flower')
  }
  await scene()
  assert(state().garden.length === 7, 'flowers')
  for (const p of [4, 5]) {
    await visit(3, p)
    all('.swatch')[2].click()
    const c = q('#draw')
    pointer(c, 'pointerdown', 0.5, 0.5)
    pointer(c, 'pointermove', 0.65, 0.51)
    pointer(c, 'pointerup', 0.65, 0.51)
    assert(state().drawings[p - 4]?.startsWith('data:image/png'), 'art stored')
    click('Eraser')
    click('Use paint')
    click('Undo')
    click('Clear')
    click('Clear picture', 'dialog')
  }
  await visit(3, 6)
  click('Play waterfall')
  click('Stop waterfall')
  click('Play garden music')
  click('Stop garden music')
  note(
    'Garden mood choices, breathing timer, private notes, flowers, drawing, coloring, undo, clear and nature controls.',
  )
  await visit(4)
  for (let j = 0; j < 6; j++) {
    pick('Choose a starting design', j)
    await scene()
    all('.pieces button')[j].click()
    all('.board button')[0].click()
    click('Undo')
    fill('#invName', 'Project ' + j)
    click('Save invention')
  }
  assert(state().inventions.length === 6, 'six design types')
  for (const [n, type] of ['mouse', 'touch'].entries()) {
    const src = all('.pieces button')[3 + n],
      dest = all('.board button')[n]
    dest.scrollIntoView({ block: 'center' })
    const r = src.getBoundingClientRect(),
      rr = dest.getBoundingClientRect()
    pointer(src, 'pointerdown', 0.5, 0.5, type)
    pointer(
      src,
      'pointermove',
      (rr.left + rr.width / 2 - r.left) / r.width,
      (rr.top + rr.height / 2 - r.top) / r.height,
      type,
    )
    pointer(dest, 'pointerup', 0.5, 0.5, type)
    assert(all('.board button')[n].getAttribute('aria-label').includes(['Beam', 'Roof'][n]), type + ' drag')
  }
  click('Save changes')
  click('Open gallery')
  await waitFor(() => find('Project 5'), 'gallery')
  click('Project 5')
  await waitFor(() => q('#invName'), 'reopen')
  assert(q('#invName').value === 'Project 5', 'saved name')
  click('Erase parts')
  all('.board button')[0].click()
  click('Undo')
  click('Save a copy')
  assert(state().inventions.length === 7, 'duplicate')
  await visit(4, 1)
  for (const s of ['Slow', 'Fast', 'Reverse', 'Stop']) click(s)
  await visit(4, 2)
  click('Flip magnet')
  click('Flip magnet')
  await visit(4, 3)
  click('Close switch')
  click('Open switch')
  await visit(4, 4)
  click('Drop ball')
  pick('Location', 1)
  click('Drop ball')
  await visit(4, 5)
  click('Add Left')
  assert(q('.side h3').textContent === 'Balanced!', 'balance')
  for (const t of ['Remove Left', 'Remove Right', 'Add Right']) click(t)
  note('Six workshop plans, synthetic mouse and touch drags, saves, gallery, editing, copy and experiments.')
}
async function friends() {
  for (let p = 0; p < 3; p++) {
    await visit(5, p)
    for (let j = 0; j < 6; j++) {
      pick('Choose a friend', j)
      if (p === 0) {
        for (let k = 0; k < 5; k++) all('.fields button')[k].click()
        assert(state().habitats[j].care.length === 5, 'five tasks')
      }
      if (p === 1) {
        for (let k = 0; k < 3 && !state().habitats[j].home; k++) all('.choices button')[k].click()
        assert(state().habitats[j].home, 'match')
      }
      if (p === 2) {
        for (let k = 0; k < 4; k++) all('.fields button')[k].click()
        assert(state().habitats[j].decor.length === 4, 'habitat')
      }
      await scene()
    }
    click('Next animal')
    click('Restart')
    click('Cancel', 'dialog')
  }
  await visit(6)
  for (let j = 0; j < 7; j++) {
    pick('Ornament', j)
    fill('#message', 'A kind message ' + j)
    click('Add to tree')
  }
  await scene()
  assert(state().tree.length === 7, 'ornaments')
  click('Make this a card')
  await waitFor(() => q('#card'), 'card')
  assert(q('#cardText').value === 'A kind message 6', 'reused message')
  for (let i = 0; i < 3; i++) pick('Colors', i)
  pick('Suggested messages', 3)
  await visit(6, 2)
  all('.setting button')[1].click()
  click('Delete', 'dialog')
  assert(state().tree.length === 6, 'delete ornament')
  note('Six animals, 30 care tasks, 6 matches, 24 habitat choices, 7 ornaments, cards and deletion.')
}
async function suite() {
  if (running) return
  running = true
  checks = 0
  failed = []
  steps = []
  count = 0
  try {
    localStorage.removeItem(key)
    await load()
    await doc().fonts.ready
    need(win().getComputedStyle(q('.portals')).display === 'flex', 'portal styling loaded')
    widths()
    assert(
      all('.portal img').every((i) => i.naturalWidth > 0),
      'art',
    )
    click('How to play')
    click('Let’s play', 'dialog')
    click('Worlds')
    assert(all('dialog .listing').length === 8, 'World menu')
    click('Close', 'dialog')
    click('My progress')
    click('Close', 'dialog')
    click('My creations')
    click('Close', 'dialog')
    click('Settings')
    all('dialog input[type=checkbox]')[1].click()
    click('Reset progress', 'dialog')
    click('Cancel', 'dialog')
    click('Light mode')
    assert(doc().body.classList.contains('light'), 'light')
    widths()
    click('Dark mode')
    note('Hub, help, progress, creations, preferences, cancel reset and both modes.')
    await hostChecks()
    await levels()
    await comedy()
    await questions()
    await tools()
    await friends()
    await extras()
    const before = state()
    await load()
    need(state().stars.length === before.stars.length && before.stars.length > 100, 'reward persistence')
    await visit(4, 7)
    assert(find('Project 5'), 'gallery after refresh')
    await visit(6, 2)
    assert(all('.setting').length === 6, 'tree after refresh')
    note('Refresh retained ' + before.stars.length + ' stars, gallery and tree.')
    await avatars()
    note('3D canvas checks: ' + count + ' / ' + q('#scene').dataset.engine)
    await stageChecks()
    await djAndStudio()
    await familyBackup()
    assert(q('#djBadge bdi')?.textContent === state().djName && !!state().djName, 'DJ badge restored')
    await waitFor(() => q('#hostSocket canvas[data-ready]'), 'host after backup restore')
    assert(
      q('.greet bdi')?.textContent === state().homeAvatar && state().homeAvatar === 'Sunny',
      'host on restored page',
    )
    screen = 'FINISHED'
    paint()
  } catch (err) {
    screen = 'STOPPED'
    note(err.stack)
  } finally {
    running = false
  }
}
document.querySelector('#run').onclick = suite

async function extras() {
  await visit(2)
  for (const [level, total] of [3, 5, 8].entries()) {
    if (level) await visit(2, level)
    for (let i = 0; i < 14; i++) {
      pick('Choose a topic', i)
      await scene()
      if (i < 3) {
        click('Clear')
        for (let n = 0; n < total; n++) click(i === 0 ? '🍎 $1' : '+ $1')
        assert(q('.mini p').textContent.includes('You got it!'), 'bonus cart or money')
      }
      if (i === 3)
        for (const s of ['Fold left sleeve', 'Fold right sleeve', 'Fold in half', 'Unfold shirt']) click(s)
    }
  }
  await visit(0, 0)
  click('Settings')
  all('dialog input[type=checkbox]')[2].click()
  click('Close', 'dialog')
  await scene()
  assert(q('#scene').dataset.engine === 'software', 'low setting')
  click('Sound & music')
  for (const [key, label] of [
    ['music', 'Music'],
    ['effects', 'Sound effects'],
  ]) {
    const initial = state().settings[key]
    click(label + (initial ? ' on' : ' off'), 'dialog')
    assert(state().settings[key] !== initial, label + ' toggled')
    click(label + (initial ? ' off' : ' on'), 'dialog')
    assert(state().settings[key] === initial, label + ' restored')
  }
  fill('dialog input[type=range]', 64)
  assert(state().settings.mv === 64, 'music volume')
  const sl = all('dialog input[type=range]')[1]
  sl.value = 23
  sl.dispatchEvent(new Event('input', { bubbles: true }))
  assert(state().settings.sv === 23, 'effects volume')
  click('Done', 'dialog')
  click('Pause')
  click('Resume', 'dialog')
  click('My creations')
  const title = state().posters[0].name
  const item = all('dialog .shelf button').findLast((b) => b.textContent.trim() === title)
  need(item, 'saved poster link')
  item.click()
  await waitFor(() => find('Preview poster'), 'reopen poster')
  click('My progress')
  all('dialog .listing')[1].click()
  await waitFor(() => q('.world h1').textContent === 'Kindness Kingdom', 'progress links')
  click('Home')
  await waitFor(() => q('.portal'), 'return')
  click('Surprise me!')
  await waitFor(() => q('.intro h2'), 'random portal')
  click('The GiggleVerse home')
  await waitFor(() => q('.portal'), 'star home')
  note('Life-skill props, cart, money, folding, low graphics, volume sliders, poster shelf and progress links.')
}

async function avatars() {
  screen = 'My avatar'
  paint()
  click('My avatar')
  await waitFor(() => q('#studio'), 'avatar page')
  await scene()
  widths()
  click('Help')
  click('Let’s play', 'dialog')
  click('Light mode')
  widths()
  click('Dark mode')
  click('Face')
  click('Full body')
  click('Turn left')
  await scene()
  assert(JSON.parse(q('#scene').dataset.snapshot)[1] < 0, 'turn left')
  click('Turn right')
  await scene()
  assert(Math.abs(JSON.parse(q('#scene').dataset.snapshot)[1]) < 0.001, 'turn right')
  const tap = (selector, i) => all(selector)[i].click()
  let styles = 0,
    swatches = 0
  const features = all('[data-feature]').map((el) => el.dataset.feature)
  const colors = new Set()
  for (const category of features) {
    screen = 'Avatar · ' + category
    paint()
    q('[data-feature="' + category + '"]').click()
    need(q('[data-feature="' + category + '"]').getAttribute('aria-pressed') === 'true', 'category pressed')
    widths()
    const options = all('[data-style]').length
    for (let i = 0; i < options; i++) {
      tap('[data-style]', i)
      await scene()
      assert(
        state().avatarDraft.look[category] === i && all('[data-style]')[i].getAttribute('aria-pressed') === 'true',
        'wear style ' + i,
      )
      styles++
      if (i === 1 && q('[data-tint]')) {
        const color = q('[data-tint]').dataset.tint
        if (!colors.has(color)) {
          colors.add(color)
          const length = all('[data-tint]').length
          for (let n = 0; n < length; n++) {
            tap('[data-tint]', n)
            await scene()
            assert(
              state().avatarDraft.look[color] === n &&
                all('[data-tint]')[n].getAttribute('aria-pressed') === 'true',
              'color ' + color + n,
            )
            swatches++
          }
        }
      }
    }
    await waitFor(() => all('.sample img').every((e) => e.naturalWidth > 0), 'all option images')
  }
  need(styles === 119 && colors.size === 9, 'style and color counts')
  screen = 'Avatar · wardrobe'
  note(
    styles +
      ' styles and ' +
      swatches +
      ' color choices tested, including all 12 categories at six viewport widths.',
  )
  for (let i = 0; i < 4; i++) {
    pick('Pose', i)
    pick('Backdrop', i)
    assert(state().avatarDraft.pose === i && state().avatarDraft.bg === i, 'pose and backdrop ' + i)
    await scene()
  }
  const prev = JSON.stringify(state().avatarDraft)
  click('Shuffle')
  const next = JSON.stringify(state().avatarDraft)
  assert(next !== prev, 'shuffle')
  click('Undo')
  assert(JSON.stringify(state().avatarDraft) === prev, 'undo')
  click('Redo')
  assert(JSON.stringify(state().avatarDraft) === next, 'redo')
  click('Start over')
  click('Start over', 'dialog')
  assert(state().avatarDraft.look.outfit === 0, 'reset')
  click('Undo')
  click('Hair')
  click('Straight weave')
  click('Teeth')
  click('Braces')
  click('Hats')
  click('Cowboy')
  click('Outfits')
  click('Flower dress')
  click('Shoes')
  click('Roller skates')
  await scene()
  click('Avatar picture')
  await waitFor(() => q('dialog .result')?.naturalWidth === 1080, 'avatar PNG')
  assert(q('dialog .result').naturalHeight === 1080, 'square avatar')
  click('Done', 'dialog')
  click('Save avatar')
  fill('#avatarName', 'Test look')
  click('Save look', 'dialog')
  const saved = state().avatars[0]
  need(
    saved.name === 'Test look' &&
      saved.look.shoe === 5 &&
      saved.look.hat === 3 &&
      saved.look.hair === 7 &&
      saved.look.mouth === 4 &&
      saved.look.outfit === 8,
    'saved details',
  )
  click('Save avatar')
  click('Save look', 'dialog')
  click('Update look', 'dialog')
  assert(state().avatars.length === 1, 'no unintended copies')
  click('Shuffle')
  await load()
  click('My creations')
  click('My avatar looks (1)', 'dialog')
  await waitFor(() => q('dialog [data-thumb]')?.width === 104, 'saved thumbnail')
  click('Test look', 'dialog')
  await waitFor(() => q('#studio'), 'reopened saved look')
  await scene()
  const same = (a) => JSON.stringify(a) === JSON.stringify(saved.look)
  assert(same(state().avatarDraft.look), 'reopen retained all details')
  click('Play name games')
  await waitFor(() => find('Make my name'), 'name games')
  pick('Name game', 1)
  click('Make my name')
  await scene()
  assert(same(state().actor.avatar), 'avatar in name games')
  click('Edit my avatar')
  await waitFor(() => q('#studio'), 'edit current avatar')
  click('Make a poster')
  await waitFor(() => find('Save image'), 'avatar in poster maker')
  await scene()
  click('Preview poster')
  await waitFor(() => q('dialog .result')?.naturalWidth === 1080, 'avatar poster PNG')
  click('Done', 'dialog')
  click('Save image')
  assert(same(state().posters[0].avatar), 'avatar in saved poster')
  click('Edit character')
  await waitFor(() => q('#studio'), 'edit actor')
  click('My looks')
  click('New avatar', 'dialog')
  assert(!same(state().avatarDraft.look) && same(state().avatars[0].look), 'new draft keeps saved look')
  click('My looks')
  click('Delete Test look', 'dialog')
  click('Delete', 'dialog')
  assert(!state().avatars.length && same(state().posters[0].avatar), 'delete look keeps poster')
  click('Close', 'dialog')
  click('Play name games')
  await waitFor(() => find('Customize'), 'open studio')
  click('Customize')
  await waitFor(() => find('Save character') && find('Edit my avatar'), 'avatar in studio')
  pick('Mascot', 3)
  await scene()
  assert(!state().actor.avatar && state().actor.model === 3, 'switch to original mascot')
  click('Make your own character')
  await waitFor(() => q('#studio'), 'avatar shortcut in studio')
  await scene()
  note(
    'Avatar zoom, rotation, undo, redo, shuffle, reset, poses, backdrops, save, update, reload, thumbnails, poster, name games, PNG, deletion and original mascots.',
  )
}

async function checkLaugh(name) {
  const clip = q('#laugh-track')
  need(clip?.src.endsWith('/voice/' + name + '.mp3'), name + ' chosen')
  await waitFor(() => clip.currentTime > 0 && !clip.paused, name + ' playing')
  assert(clip.duration > 1.5 && clip.duration < 2.5, name + ' duration')
  assert(all('#laugh-track').length === 1 && !q('#guide-track'), 'one laugh with no overlapping speech')
  return clip
}
async function avatarLaughChecks(host) {
  assert(!state().settings.effects && !q('#laugh-track'), 'muted laugh is visual only')
  assert(q('#status').textContent.includes('Sound effects'), 'muted hint')
  click('Sound & music')
  click('Sound effects off', 'dialog')
  const volume = (value) => {
    const slider = all('dialog input[type=range]')[1]
    slider.value = value
    slider.dispatchEvent(new Event('input', { bubbles: true }))
  }
  volume(0)
  click('Done', 'dialog')
  click('Make me laugh')
  assert(!q('#laugh-track') && state().settings.sv === 0, 'zero volume stays silent')
  click('Sound & music')
  volume(47)
  click('Done', 'dialog')
  const wasQuiet = state().settings.quiet
  const toggleMotion = () => {
    click('Settings')
    all('dialog input[type=checkbox]')[1].click()
    click('Close', 'dialog')
  }
  if (wasQuiet) toggleMotion()
  assert(!state().settings.quiet && state().settings.sv === 47, 'motion and volume enabled')
  // Observe decoded samples from the actual audio graph while the avatar animates.
  const analyser = win().AnalyserNode.prototype
  const read = analyser.getFloatTimeDomainData
  let peak = 0
  analyser.getFloatTimeDomainData = function (samples) {
    read.call(this, samples)
    for (const v of samples) peak = Math.max(peak, Math.abs(v))
  }
  try {
    click('Make me laugh')
    const first = await checkLaugh('giggle')
    await waitFor(() => first.ended && !q('#laugh-track'), 'complete giggle and cleanup')
    assert(peak > 0.05, 'audible samples drive the animation')
    await waitFor(() => host().dataset.action === 'welcome', 'welcome pose returns after laugh')
  } finally {
    analyser.getFloatTimeDomainData = read
  }
  click('Make me laugh')
  const second = await checkLaugh('chuckle')
  click('Make me laugh')
  const third = await checkLaugh('giggle')
  assert(second.paused && !second.isConnected, 'repeat tap stops prior laugh')
  click('Dance!')
  assert(third.paused && !q('#laugh-track') && host().dataset.action === 'dance', 'dance cancels laugh')
  click('Make me laugh')
  const fourth = await checkLaugh('chuckle')
  click('Sound & music')
  volume(0)
  assert(fourth.paused && !q('#laugh-track'), 'turning volume to zero stops a live laugh')
  volume(23)
  click('Done', 'dialog')
  click('Make me laugh')
  const fifth = await checkLaugh('giggle')
  click('Sound & music')
  click('Sound effects on', 'dialog')
  assert(fifth.paused && !q('#laugh-track'), 'muting effects stops a live laugh')
  click('Sound effects off', 'dialog')
  click('Done', 'dialog')
  click('Make me laugh')
  const sixth = await checkLaugh('chuckle')
  await visit(1)
  assert(sixth.paused && !q('#laugh-track'), 'world entry stops laughter')
  click('Home')
  await waitFor(() => q('.showtime') && host(), 'guest after laugh')
  if (wasQuiet) toggleMotion()
  note('Two avatar laughs, live waveform, replay, effects mute, volume, dance and navigation.')
}
async function hostChecks() {
  screen = 'Laughrina'
  const canvas = () => q('#hostSocket canvas[data-ready]')
  await waitFor(canvas, '3D welcome')
  assert(q('#original').getAttribute('href') === './studio.html', 'adult entry')
  assert(!q('script[src*="studio.js"]'), 'no studio bundle')
  click('Dance!')
  assert(canvas().dataset.action === 'dance', 'dance')
  const dance = canvas().toDataURL()
  click('Make me laugh')
  assert(canvas().dataset.action === 'laugh' && canvas().toDataURL() !== dance, 'laughter pose')
  const audio = () => q('#guide-track')
  const track = async (i) => {
    await waitFor(() => audio()?.currentTime > 0, 'audio playing ' + i)
    const url = new URL(audio().src)
    assert(!audio().paused && audio().duration > 1 && url.pathname.endsWith('/voice/' + i + '.mp3'), 'intro ' + i)
    if (i === 8) assert(url.searchParams.get('v') === '2', 'updated avatar maker clip')
  }
  assert(!audio(), 'no voice guide at start')
  const giggle = await checkLaugh('laughrina')
  click('Turn on voice guide')
  await track(0)
  assert(giggle.paused && !q('#laugh-track'), 'voice guide replaces laughter')
  const welcome = audio()
  click('Make me laugh')
  await checkLaugh('laughrina')
  assert(welcome.paused && state().settings.voice, 'laugh stops greeting without changing voice preference')
  click('Sound & music')
  assert(q('dialog').textContent.includes('Laughrina’s voice'), 'Laughrina voice menu')
  click('Done', 'dialog')
  const seen = new Set()
  for (let i = 0; i < 8; i++) {
    await visit(i)
    await track(i === 7 ? 10 : i + 1)
    seen.add(q('.guidance p').textContent)
    assert(canvas()?.width > 90, 'host in world ' + i)
    if (i === 0) {
      click('Pause')
      assert(audio().paused, 'paused voice')
      click('Resume', 'dialog')
      await waitFor(() => !audio().paused, 'resumed voice')
    }
  }
  assert(seen.size === 8, 'unique introductions')
  click('My avatar')
  await waitFor(() => q('#studio'), 'avatar arrival')
  await track(8)
  click('Sound & music')
  assert(q('dialog').textContent.includes('Avatar voice'), 'avatar maker voice menu')
  click('Turn off voice guide', 'dialog')
  assert(!audio() && !state().settings.voice, 'stop voice in avatar')
  click('Done', 'dialog')
  click('Home')
  await waitFor(() => q('.portals'), 'home')
  assert(!audio(), 'still silent on return')
  note('Animated host, laugh and dance poses, guide audio, pause, resume, mute, and family boundary.')
}
async function djAndStudio() {
  screen = 'Disco Pickle DJ on Home'
  const artist = () => q('#djBadge bdi')?.textContent
  const game = () => q('.funname') && find('Make my name')
  const home = () => q('.showtime') && q('#hostSocket canvas[data-ready]')
  click('Add DJ name')
  fill('#djName', '   ')
  click('Save DJ name', 'dialog')
  assert(q('#djError')?.textContent && !state().djName, 'empty nickname stays in editor')
  click('Play Disco Pickle DJ', 'dialog')
  await waitFor(game, 'DJ game shortcut')
  need(state().actor.style === 0, 'shortcut selects the DJ game')
  for (const s of ['First letter', 'Middle letter', 'Month', 'Mood', 'Color', 'Food']) pick(s, 2)
  click('Make my name')
  const made = q('.funname').textContent
  assert(made === state().lastDJ && made.includes('Gold Giggly Fries'), 'saved the actual generated DJ name')
  click('Use on home page')
  await waitFor(home, 'home with the DJ name')
  assert(artist() === made && state().djName === made && state().homeAvatar === 'Sunny', 'name and avatar coexist')
  widths()
  await visit(0)
  pick('Month', 1)
  click('Make my name')
  const second = q('.funname').textContent
  assert(second !== made && state().djName === made, 'a new spin cannot overwrite the home badge')
  pick('Name game', 2)
  assert(!find('Use on home page') && state().lastDJ === second, 'other games leave the DJ name alone')
  click('Home')
  await waitFor(home, 'back from Cheese')
  q('#djBadge').click()
  assert(q('.dj-pick bdi')?.textContent === second, 'last DJ suggestion after another game')
  widths()
  click('Use this name', 'dialog')
  assert(artist() === second && doc().activeElement === q('#djBadge'), 'apply suggestion and restore focus')
  q('#djBadge').click()
  const typed = '<i>' + 'Z'.repeat(63) + '</i>'
  fill('#djName', typed)
  click('Save DJ name', 'dialog')
  assert(artist() === typed && !q('#djBadge i'), 'manual DJ name is plain text')
  widths()
  q('#djBadge').click()
  click('Remove name', 'dialog')
  assert(!state().djName && !!find('Add DJ name') && state().homeAvatar === 'Sunny', 'remove DJ only')
  click('Add DJ name')
  fill('#djName', 'DJ Sunny Pickles')
  click('Save DJ name', 'dialog')
  await load()
  await waitFor(home, 'home after reload')
  assert(artist() === 'DJ Sunny Pickles', 'typed name survives reload')
  note('Disco Pickle DJ shortcut, game result, recent suggestion, manual entry, editing, removal and reload.')

  screen = 'Studio avatar from home'
  const preference = 'qa-laughrina-performer'
  const family = localStorage.getItem(key)
  const other = state().avatars.find((a) => a.name !== 'Sunny')
  const host = () => q('#hostSocket canvas[data-ready]')
  const open = async () => {
    const loaded = new Promise((resolve) => (frame.onload = resolve))
    q('#original').click()
    await loaded
    need(q('#content')?.hidden && !host(), 'profile waits for Studio entry')
    click('Enter the Comedy Studio')
    await waitFor(host, '3D Studio character')
  }
  localStorage.removeItem(preference)
  try {
    await open()
    assert(host().getAttribute('aria-label').startsWith('Your animated avatar'), 'Studio follows the home avatar')
    assert(q('#studioArtist').textContent === 'DJ Sunny Pickles', 'Studio follows the DJ name')
    widths()
    click('Change avatar')
    assert(all('#studioChoices button').length === 4 && !q('#studioChoices i'), 'all choices as plain text')
    assert(q('#studioChoices [aria-pressed=true]').textContent === 'Same as home', 'default follows home')
    widths()
    await waitFor(
      () => all('#studioChoices canvas').every((c) =>
        c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some((v, i) => i % 4 === 3 && v > 0)),
      'Studio portraits rendered',
    )
    click(other.name, '#studioChoices')
    need(q('#studioArtist').textContent === other.name && !q('#studioArtist i'), 'other saved avatar')
    widths()
    click('Hit me again 😂')
    assert(host().dataset.action === 'laugh', 'saved Studio host laughs at jokes')
    await load()
    await open()
    assert(q('#studioArtist').textContent === other.name, 'Studio choice survives reload')
    click('Change avatar')
    click('Laughrina', '#studioChoices')
    assert(host().getAttribute('aria-label').startsWith('Laughrina'), 'original host still available')
    click('Change avatar')
    click('Same as home', '#studioChoices')
    assert(q('#studioArtist').textContent === 'DJ Sunny Pickles', 'rejoin Home')
    assert(localStorage.getItem(key) === family, 'Studio leaves the family profile untouched')
    // Simulate saving from an avatar maker tab while the Studio stays open.
    const changed = state()
    changed.homeAvatar = null
    changed.djName = ''
    localStorage.setItem(key, JSON.stringify(changed))
    await waitFor(() => q('#studioArtist').textContent === 'Laughrina', 'another tab changed host')
    click('Change avatar')
    localStorage.setItem(key, family)
    await waitFor(() => q('#studioArtist').textContent === 'DJ Sunny Pickles', 'another tab restored host')
    assert(q('#studioLooks').open && q('#studioChoices canvas').dataset.thumb !== '-1', 'open picker follows changes')
    click('Cancel', '#studioLooks')
  } finally {
    localStorage.setItem(key, family)
    localStorage.removeItem(preference)
  }
  await load()
  await waitFor(home, 'return to home page')
  note('Studio follows Home after entry, changes looks independently, reacts, reloads and returns to Home.')
}
async function familyBackup() {
  screen = 'Family backups'
  const exported = state()
  let file
  click('Settings')
  doc().addEventListener(
    'click',
    function capture(e) {
      if (!e.target.download) return
      e.preventDefault()
      file = fetch(e.target.href).then((r) => r.blob())
      doc().removeEventListener('click', capture, true)
    },
    true,
  )
  click('Export backup', 'dialog')
  const blob = await file
  need(blob?.size > 1000, 'backup export')
  const upload = (data) => {
    const dt = new DataTransfer()
    dt.items.add(new File([data], 'backup.json', { type: 'application/json' }))
    q('#backup').files = dt.files
    q('#backup').dispatchEvent(new Event('change', { bubbles: true }))
  }
  upload('{}')
  await waitFor(() => q('dialog .notice')?.textContent.includes('Could not read'), 'invalid backup')
  const reload = async (btn) => {
    const loaded = new Promise((resolve) => (frame.onload = resolve))
    click(btn, 'dialog')
    await loaded
    await waitFor(() => q('.portal'), 'family reload')
  }
  click('Reset progress', 'dialog')
  await reload('Erase all')
  assert(!state().stars.length && !state().inventions.length, 'reset')
  click('Settings')
  upload(blob)
  await waitFor(() => find('Restore', 'dialog'), 'confirm restore')
  click('Cancel', 'dialog')
  assert(!state().stars.length, 'cancel restore')
  click('Settings')
  upload(blob)
  await waitFor(() => find('Restore', 'dialog'), 'confirm again')
  await reload('Restore')
  assert(JSON.stringify(state()) === JSON.stringify(exported), 'full backup round trip')
  note('Exported family JSON, rejected invalid input, reset confirmed, restore cancelled and all data restored.')
}

async function stageChecks() {
  screen = 'Home page host'
  const host = () => q('#hostSocket canvas[data-ready]')
  const checkStage = async (name) => {
    // Games share the host canvas. Wait for the home route before checking who is on it.
    await waitFor(() => q('.showtime') && host(), 'on home stage')
    assert((q('.greet bdi')?.textContent ?? null) === name, 'home greeting matches ' + name)
    assert(state().homeAvatar === name, 'selected host in storage')
    assert(
      host()
        .getAttribute('aria-label')
        .startsWith(name ? 'Your animated avatar' : 'Laughrina'),
      'host identity',
    )
  }
  const saveAs = (name, pick = true) => {
    click('Save avatar')
    fill('#avatarName', name)
    need(q('#onStage').checked, 'select by default')
    if (!pick) q('#onStage').click()
    click('Save look', 'dialog')
  }
  // The prior wardrobe check deleted the active look.
  click('Home')
  await checkStage(null)
  click('Change host')
  click('Make my avatar', 'dialog')
  await waitFor(() => q('#studio'), 'avatar shortcut')
  click('Body')
  click('Tall')
  click('Eyes')
  click('Joyful')
  click('Hats')
  click('Crown')
  await scene()
  saveAs('Sunny')
  click('Home')
  await checkStage('Sunny')
  widths()
  const look = JSON.stringify(state().avatars[0].look)
  click('Sound & music')
  if (state().settings.effects) click('Sound effects on', 'dialog')
  click('Done', 'dialog')
  click('Dance!')
  assert(host().dataset.action === 'dance', 'guest dance')
  const dance = host().toDataURL()
  click('Make me laugh')
  assert(host().dataset.action === 'laugh' && host().toDataURL() !== dance, 'guest laughter')
  await avatarLaughChecks(host)
  click('Turn on voice guide')
  await waitFor(() => q('#guide-track')?.currentTime > 0, 'guest audio playing')
  const greeting = q('#guide-track')
  assert(greeting.src.endsWith('/voice/9.mp3?v=2'), 'updated guest greeting')
  click('Sound & music')
  assert(q('dialog').textContent.includes('Avatar voice'), 'avatar home voice menu')
  click('Done', 'dialog')
  await waitFor(() => greeting.ended && !q('#guide-track'), 'full avatar greeting and cleanup')
  await visit(1)
  assert(host().getAttribute('aria-label').startsWith('Laughrina'), 'original world guide')
  await waitFor(() => q('#guide-track')?.currentTime > 0, 'world guide starts')
  const intro = q('#guide-track')
  assert(intro.src.endsWith('/voice/2.mp3'), 'world keeps Laughrina’s voice')
  click('Home')
  await checkStage('Sunny')
  await waitFor(() => q('#guide-track')?.currentTime > 0, 'avatar resumes')
  assert(intro.paused && q('#guide-track').src === greeting.src, 'home switches back without overlapping')
  click('Turn off voice guide')
  assert(!q('#guide-track') && !state().settings.voice, 'mute guest voice')
  await load()
  await checkStage('Sunny')
  const guestImage = host().toDataURL()
  click('Make me laugh')
  const guestLaugh = await checkLaugh('giggle')
  click('Change host')
  assert(all('.host-option canvas').length === 2, 'both portrait options')
  await waitFor(
    () =>
      all('.host-option canvas').every((c) =>
        c
          .getContext('2d')
          .getImageData(0, 0, c.width, c.height)
          .data.some((v, i) => i % 4 === 3 && v > 0),
      ),
    'host portraits',
  )
  widths()
  click('Choose Laughrina', 'dialog')
  await checkStage(null)
  assert(guestLaugh.paused && !q('#laugh-track'), 'switching host stops guest laugh')
  assert(guestImage !== host().toDataURL(), 'swapping hosts changes the 3D character')
  await load()
  await checkStage(null)
  click('Change host')
  click('Open avatar maker', 'dialog')
  await waitFor(() => q('#studio'), 'maker from chooser')
  click('Hats')
  click('Beanie')
  const nickname = '<i>ExtraLongNicknameForQA</i>'
  saveAs(nickname, false)
  click('Home')
  await checkStage(null)
  click('Change host')
  assert(!q('.host-option i'), 'names in chooser use plain text')
  click('Choose avatar ' + nickname, 'dialog')
  await checkStage(nickname)
  assert(!q('.greet i'), 'nickname as text')
  widths()
  click('Change host')
  click('Choose avatar Sunny', 'dialog')
  await checkStage('Sunny')
  assert(
    JSON.stringify(state().avatars[1].look) === look &&
      state().avatarDraft.look.hat !== state().avatars[1].look.hat,
    'selection independent of draft',
  )
  note(
    'Host selection, alternate welcome, saved looks, opt-out, original guide, portraits, dance, laugh, deletion and reload.',
  )
}
