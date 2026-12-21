const root = document.querySelector('#app'),
  log = document.querySelector('#report')
const w = () => root.contentWindow,
  d = () => root.contentDocument
const q = (s) => d().querySelector(s),
  all = (s) => [...d().querySelectorAll(s)]
const sizes = [
  [320, 680],
  [360, 800],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1366, 900],
]
function resize([width, height]) {
  root.width = width
  root.height = height
}
document.querySelector('#phone').onclick = () => resize(sizes[1])
document.querySelector('#desktop').onclick = () => resize(sizes[5])
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const prefix = 'qa-laughrina-'
const key = (k) => prefix + k
const get = (k) => JSON.parse(localStorage.getItem(key(k)) || 'null')
let count, errors, notes
const paint = (s) =>
  (log.textContent = `${s} · ${count} checks · ${errors.length} issues\n${notes.join('\n')}\n${errors.slice(0, 15).join('\n')}`)
function test(result, msg) {
  count++
  if (!result) errors.push(msg)
}
const click = (s) => {
  const el = q(s)
  test(el && !el.disabled, 'no control ' + s)
  if (!el) throw new Error('missing ' + s)
  el.click()
}
function set(s, v) {
  q(s).value = v
  q(s).dispatchEvent(new Event('input', { bubbles: true }))
}
const expect = (s, t) => test(q(s)?.textContent.includes(t), s + ' expected ' + t)
function widthTests(id) {
  for (const size of sizes) {
    resize(size)
    const diff = d().documentElement.scrollWidth - d().documentElement.clientWidth
    test(diff <= 1, id + ' overflow ' + size[0] + ' by ' + diff)
  }
  resize(sizes[2])
}
async function load() {
  const p = new Promise((r) => (root.onload = r))
  root.src = '../studio.html'
  await p
  w().addEventListener('error', (e) => test(false, e.message))
  w().addEventListener('unhandledrejection', (e) => test(false, String(e.reason)))
  test(!!q('#entry') && q('#content').hidden, 'studio is gated')
  test(!q('script[src*="studio.js"]'), 'no library loaded before entry')
  widthTests('studio entry')
  click('#enterStudio')
  for (let i = 0; i < 200 && q('#content').hidden; i++) await wait(25)
  test(!q('#content').hidden, 'entry opens studio')
  for (let i = 0; i < 200 && !q('#hostSocket canvas[data-ready]'); i++) await wait(25)
  test(!!q('#hostSocket canvas[data-ready]'), 'studio host rendered')
  await d().fonts.ready
}
const run = document.querySelector('#run')
run.onclick = async () => {
  if (run.disabled) return
  run.disabled = true
  count = 0
  errors = []
  notes = []
  paint('Starting')
  const keys = [
    'favorites',
    'ideas',
    'sets',
    'theme',
    'draft',
    'rating',
    'session',
    'heat',
    'writer',
    'rehearsal',
    'performer',
  ].map(key)

  try {
    keys.forEach((k) => localStorage.removeItem(k))
    await load()
    click('#changeAvatar')
    test(q('#studioLooks').open, 'avatar chooser after entry')
    click('#studioChoices button:nth-child(2)')
    test(get('performer') === '' && !q('#studioLooks').open, 'pin original Laughrina')
    expect('#studioArtist', 'Laughrina')
    test(q('#hostSocket canvas').getAttribute('aria-label').startsWith('Laughrina'), 'original rig')
    test(all('#modeSelect option').length === 14, 'fourteen categories')
    test(all('.mode-button').length === 0, 'compact category menu')
    test(all('.workspace-tab').length === 3 && all('.toolbox-picker').length === 1, 'three workspaces, one toolbox')
    test(!q('#generator').hidden && q('#writing').hidden && q('#practice').hidden, 'generator only initially')
    widthTests('Joke Generator')
    click('[data-workspace=practice]')
    test(q('#generator').hidden && q('#writing').hidden && !q('#practice').hidden, 'practice isolated')
    test(!!q('#practice #recordStart') && !!q('#practice #timerDisplay') && !!q('#practice #fxPads'), 'practice contains recorder, timer, soundboard')
    test(!q('#practice .toolbox-picker') && !!q('#practice #studioPerformer'), 'no generator in practice; performer moved')
    click('[data-workspace=generator]')
    test(all('.how-it-works').length === 6, 'all guidance')
    for (const box of all('.how-it-works')) {
      let before = box.open
      box.querySelector('summary').click()
      test(box.open !== before, 'help')
    }
    for (const m of all('.mood-chip')) {
      m.click()
      test(q('#jokeText').textContent.length > 10, 'mood')
    }
    for (const mode of [
      'Porch Talk',
      'Read the Room',
      'Animal Chaos',
      'Truth Hits Different',
      'RV Life',
      'Wildflower Wit',
    ]) {
      set('#modeSelect', mode)
      q('#modeSelect').dispatchEvent(new Event('change'))
      expect('#modeLabel', mode.toUpperCase())
      click('#nextButton')
      expect('#modeLabel', mode.toUpperCase())
      click('#favoriteButton')
    }
    set('#modeSelect', 'Fart Factory')
    q('#modeSelect').dispatchEvent(new Event('change'))
    expect('#modeLabel', 'FART FACTORY')
    const previous = q('#jokeText').textContent
    click('#nextButton')
    test(q('#jokeText').textContent !== previous, 'new category joke')
    click('#modeNext')
    expect('#modeLabel', 'BATHROOM CHRONICLES')
    click('#modePrevious')
    expect('#modeLabel', 'FART FACTORY')
    const normalJoke = q('#jokeText').textContent
    for (let n = 1; n <= 3; n++) {
      set('#roastSlider', n)
      click('#roastButton')
      expect('#modeLabel', 'FART FACTORY')
      expect('#jokeText', normalJoke)
      const previousRoast = q('#roastText').textContent
      click('#roastButton')
      test(q('#roastText').textContent !== previousRoast, 'new roast does not repeat')
      test(q('#roastText').textContent !== q('#jokeText').textContent, 'independent roast display')
      click('#roastSave')
      expect('#roastSave', '♥ Roast saved')
      expect('#favoriteButton', '♡ Save joke')
    }
    test(get('favorites')?.length === 9, '9 keepers')
    click('#themeButton')
    test(d().body.classList.contains('light'), 'light theme')
    click('[data-workspace=writing]')
    test(q('#generator').hidden && !q('#writing').hidden && q('#practice').hidden, 'writing isolated')
    click('#useDailySeed')
    test(q('#ideaObservation').value === q('#dailySeed').textContent, 'daily prompt')
    click('#clearIdeaForm')
    test(!q('#ideaObservation').value, 'clear')
    for (const [i, name] of ['Socks', 'RV'].entries()) {
      set('#ideaTitle', name)
      set('#ideaObservation', 'my dog ate a sock then sneezed')
      set('#ideaSetup', 'At the laundry')
      set('#ideaPunchline', 'A clean getaway')
      set('#ideaSeconds', 20 + i * 5)
      set('#ideaTags', 'test')
      q('#ideaStage').selectedIndex = 2
      click('#saveIdea')
    }
    await wait(110)
    expect('#dashIdeas', '2')
    expect('#dashReady', '2')
    expect('#dashKeepers', '9')
    click('[data-tab=coach]')
    click('#coachAnalyze')
    test(q('#coachResults').textContent.length > 20, 'empty guidance')
    click('#coachFromGarden')
    test(all('#coachResults meter').length === 5, 'coach')
    click('#coachAnalyze')
    click('[data-tab=garden]')
    click('[data-add="1"]')
    click('[data-tab=garden]')
    click('[data-add="0"]')
    expect('#setEstimate', '0:45')
    test(q('[data-up="0"]').disabled && q('[data-down="1"]').disabled, 'unavailable moves disabled')
    click('[data-up="1"]')
    expect('#setItems > :first-child', 'RV')
    click('[data-down="0"]')
    expect('#setItems > :first-child', 'Socks')
    set('#setName', 'My two jokes')
    set('#targetLength', '180')
    click('#saveSet')
    click('[data-remove="0"]')
    expect('#setEstimate', '0:25')
    set('#setName', 'Another name')
    click('[data-loadset]')
    expect('#setEstimate', '0:45')
    test(q('#setName').value === 'My two jokes', 'Load didn’t restore set name')
    click('[data-practice]')
    await practiceChecks()
    for (const id of ['practice', 'sets', 'coach', 'garden']) {
      if (id === 'practice') click('[data-workspace=practice]')
      else { click('[data-workspace=writing]'); click('[data-tab=' + id + ']') }
      test(q('#' + id).classList.contains('active'), 'quick nav ' + id)
      widthTests(id)
    }
    notes.push(
      'Comedy modes, moods, all roast levels, dashboard, ideas, coaching, ordering, sets, practice and six widths checked.',
    )
    click('[data-edit="0"]')
    test(q('#ideaTitle').value === 'RV', 'edit value')
    test(get('ideas')?.length === 2, 'Edit removed the original before saving')
    await load()
    expect('#studioArtist', 'Laughrina')
    click('#changeAvatar')
    expect('#studioChoices [aria-pressed=true]', 'Laughrina')
    click('#cancelAvatar')
    test(!q('#studioLooks').open && get('performer') === '', 'cancel keeps Studio avatar')
    test(get('ideas')?.length === 2, 'Edit followed by reload lost an idea')
    test(q('#lastRating').textContent.includes('Bombed'), 'Practice rating disappeared after reload')
    test(!q('#timerOptions').open && !q('#ratingOptions').open, 'menus collapsed on reload')
    expect('#ratingOptions summary', 'Bombed')
    expect('#ratingButtons [aria-pressed=true]', 'Bombed')
    test(d().body.classList.contains('light'), 'theme reload')
    click('#themeButton')
    test(get('favorites')?.length === 9 && get('sets')?.length === 1, 'favorites and sets persist')
    click('[data-fav="0"]')
    test(get('favorites').length === 8, 'remove keeper')
    await integrationChecks()
    click('[data-workspace=generator]')
    click('#clearFavorites')
    click('#accept')
    test(get('favorites').length === 0, 'clear favorites')
    click('[data-workspace=writing]')
    click('[data-tab=sets]')
    click('[data-delset]')
    click('#accept')
    test(get('sets').length === 0, 'delete set')
    click('[data-tab=garden]')
    click('[data-del]')
    click('#accept')
    paint('Finished')
  } catch (e) {
    errors.push(e.stack)
    paint('Stopped')
  } finally {
    keys.forEach((k) => localStorage.removeItem(k))
    run.disabled = false
  }
}

async function practiceChecks() {
  const time = q('#timerOptions')
  const rating = q('#ratingOptions')
  const toggleTime = () => click('#timerOptions summary')
  const toggleRating = () => click('#ratingOptions summary')
  const buttons = all('#timerPresets button, #ratingButtons button')
  // Chromium can retain layout boxes for the contents of a closed disclosure.
  const hidden = (el) => !!el.closest('details:not([open])') || !el.getClientRects().length
  const compact = () =>
    [time, rating].every((menu) => menu.clientHeight === menu.querySelector('summary').offsetHeight)
  test(!time.open && !rating.open && compact() && buttons.every(hidden), 'both menus start collapsed')
  test(all('.preset').length === 10 && all('#ratingButtons button').length === 5, 'all practice choices')
  expect('#timerDisplay', '3:00')
  expect('#timerOptions summary', '3 min')
  test(all('.timer-controls button, #timerDisplay').every((el) => !hidden(el)), 'timer always accessible')
  toggleRating()
  test(rating.open && !time.open, 'open just ratings')
  toggleTime()
  test(time.open && rating.open && buttons.every((el) => !hidden(el)), 'independent menus can both open')
  widthTests('both practice menus open')
  for (const size of sizes) {
    resize(size)
    const controls = [...buttons, ...all('.practice-options summary, .timer-controls button')]
    test(controls.every((b) => b.scrollWidth <= b.clientWidth + 1), 'practice text fits ' + size[0])
    test(controls.every((b) => b.offsetHeight >= 42), 'practice touch targets ' + size[0])
  }
  resize(sizes[2])
  toggleRating()
  test(time.open && !rating.open, 'collapsing the ratings leaves timer open')
  for (const b of all('.preset')) {
    if (!time.open) toggleTime()
    b.click()
    const seconds = Number(b.dataset.seconds)
    test(!time.open && d().activeElement === time.querySelector('summary'), 'preset closes and restores focus')
    test(b.classList.contains('active') && b.getAttribute('aria-pressed') === 'true', 'preset selected')
    expect('#timerLength', seconds === 30 ? '30 sec' : seconds / 60 + ' min')
  }
  toggleTime()
  toggleRating()
  click('[data-seconds="30"]')
  test(!time.open && rating.open, 'choosing time leaves ratings open')
  click('#startTimer')
  toggleTime()
  toggleRating()
  toggleTime()
  expect('#practiceState', 'Live')
  await wait(1160)
  click('#pauseTimer')
  expect('#timerDisplay', '0:29')
  expect('#timerLength', '30 sec')
  await wait(1030)
  expect('#timerDisplay', '0:29')
  click('#resetTimer')
  expect('#timerDisplay', '0:30')
  toggleTime()
  for (const b of all('#ratingButtons button')) {
    toggleRating()
    b.click()
    expect('#ratingOptions summary', b.textContent)
    test(!rating.open && time.open && d().activeElement === rating.querySelector('summary'), 'rating closes alone')
    test(get('rating') === b.textContent && b.getAttribute('aria-pressed') === 'true', 'rating saved')
    test(all('#ratingButtons [aria-pressed=true]').length === 1, 'one rating selected')
    if (b.textContent.includes('Needs work')) widthTests('long rating on summary')
  }
  toggleTime()
  test(compact() && buttons.every(hidden), 'choices tucked away after run')
  widthTests('both practice menus closed')
  notes.push('Separate time and rating menus, automatic collapse, focus, selections, live countdown and reset.')
}

async function integrationChecks() {
  test(get('heat') === 3, 'Gentle Fire setting after refresh')
  click('[data-workspace=writing]')
  click('[data-tab=garden]')
  click('[data-edit="0"]')
  click('#clearIdeaForm')
  test(get('ideas').length === 2, 'cancel leaves joke intact')
  click('[data-edit="0"]')
  set('#ideaTitle', 'Test <b>bold</b>')
  click('#saveIdea')
  test(
    get('ideas').length === 2 && get('ideas')[0].title === 'Test <b>bold</b>' && !q('.idea-card b'),
    'edit saves once and plain text stays plain',
  )
  click('[data-del]')
  click('#cancel')
  test(get('ideas').length === 2, 'cancel joke deletion')
  click('[data-tab=sets]')
  click('[data-practice]')
  test(!q('#runSheet').hidden && all('#rehearse li').length === 2, 'practice set notes')
  click('#startTimer')
  click('[data-workspace=writing]')
  click('[data-tab=coach]')
  test(q('#practiceState').textContent !== 'Live', 'timer stops on tab change')
  click('#backupStudio')
  test(q('#transfer').open, 'backups open')
  const putFile = async (data) => {
    const dt = new DataTransfer()
    dt.items.add(new File([JSON.stringify(data)], 'comedy.json', { type: 'application/json' }))
    q('#studioFile').files = dt.files
    q('#studioFile').dispatchEvent(new Event('change', { bubbles: true }))
    await wait(130)
  }
  await putFile({ type: 'other' })
  expect('#backupFeedback', 'unchanged')
  let result
  d().addEventListener(
    'click',
    function download(e) {
      if (!e.target.download) return
      e.preventDefault()
      result = fetch(e.target.href).then((response) => response.json())
      d().removeEventListener('click', download, true)
    },
    true,
  )
  click('#saveStudio')
  const saved = await result
  test(
    saved.type === 'Laughrina Studio' &&
      saved.favorites.length === 8 &&
      saved.ideas.length === 2 &&
      saved.sets.length === 1 &&
      saved.heat === 3 &&
      saved.rating === get('rating') &&
      saved.performer === '' &&
      !('djName' in saved) &&
      !('avatars' in saved),
    'studio export',
  )
  await putFile({ ...saved, performer: 42 })
  test(q('#transfer').open && !q('#confirm').open, 'invalid performer rejected')
  saved.performer = null
  saved.heat = 2
  saved.rating = 'Good'
  await putFile(saved)
  test(q('#confirm').open, 'backup confirmation')
  click('#cancel')
  test(get('heat') === 3, 'import cancel safe')
  click('#backupStudio')
  await putFile(saved)
  const loaded = new Promise((r) => (root.onload = r))
  click('#accept')
  await loaded
  test(q('#content').hidden && get('heat') === 2 && get('rating') === 'Good', 'restored and re-locked')
  test(get('performer') === null, 'follow Home setting restored')
  click('#enterStudio')
  for (let i = 0; i < 200 && q('#content').hidden; i++) await wait(25)
  test(get('ideas').length === 2 && get('sets').length === 1 && get('favorites').length === 8, 'restored data')
  expect('#ratingOptions summary', 'Good')
  expect('#ratingButtons [aria-pressed=true]', 'Good')
  click('#clearFavorites')
  click('#cancel')
  test(get('favorites').length === 8, 'cancel clearing favorites')
  notes.push(
    'Cancel, text safety, heat level, script, pause, invalid backup, cancel, confirmed restore and separate adult entry.',
  )
}
