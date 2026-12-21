// Original keys remain unchanged. Test builds receive a different prefix at build time.
const $ = (s) => document.querySelector(s),
  rand = (a) => a[Math.floor(Math.random() * a.length)]
const safe = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
let noticeTimer
function notifyStudio(text) {
  const notice = $('#studioNotice')
  notice.textContent = text
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => (notice.textContent = ''), 3800)
}
function load(k, d) {
  try {
    const a = JSON.parse(localStorage.getItem(k)) ?? d
    return Array.isArray(d) && !Array.isArray(a) ? d : a
  } catch {
    return d
  }
}
function store(k, v) {
  try {
    localStorage.setItem(k, JSON.stringify(v))
    return true
  } catch {
    notifyStudio('Storage is unavailable. Export a Studio backup before closing.')
    return false
  }
}
function readTheme() {
  try {
    return localStorage.getItem('laughrina-theme') === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}
function writeTheme(v) {
  try {
    localStorage.setItem('laughrina-theme', v)
  } catch {
    notifyStudio('Theme changed for this visit.')
  }
}
function confirmAction(title, what, action, label = 'Delete') {
  const modal = $('#confirm')
  $('#question').textContent = title
  $('#details').textContent = what
  $('#accept').textContent = label
  $('#cancel').onclick = () => modal.close()
  $('#accept').onclick = () => {
    modal.close()
    action()
  }
  modal.showModal()
}
let editing = null
function saveJoke() {
  const idea = {
    title: $('#ideaTitle').value.trim(),
    stage: $('#ideaStage').value,
    observation: $('#ideaObservation').value.trim(),
    setup: $('#ideaSetup').value.trim(),
    punchline: $('#ideaPunchline').value.trim(),
    tags: $('#ideaTags').value.trim(),
    seconds: Number($('#ideaSeconds').value) || 30,
  }
  if (!idea.title && !idea.observation && !idea.setup && !idea.punchline)
    return notifyStudio('Add a title or a few words for your joke.')
  if (idea.seconds < 5 || idea.seconds > 900 || !Number.isInteger(idea.seconds))
    return notifyStudio('Choose a whole number of seconds from 5 to 900.')
  const index = ideas.indexOf(editing)
  if (index !== -1) {
    ideas.splice(index, 1)
    workingSet = workingSet.map((item) => (item === editing ? idea : item))
  }
  ideas.unshift(idea)
  const ok = store('laughrina-ideas', ideas)
  clearIdeaForm()
  renderIdeas()
  renderWorkingSet()
  if (ok) notifyStudio(index === -1 ? 'Joke planted.' : 'Joke updated.')
}
function clearDraft() {
  editing = null
  $('#saveIdea').textContent = 'Plant this joke 🌱'
  $('#clearIdeaForm').textContent = 'Clear form'
}
function restoreSet(s) {
  workingSet = [...s.items]
  $('#setName').value = s.name
  $('#targetLength').value = String(s.target || 60)
  renderWorkingSet()
}
function practiceSet(s) {
  pauseTimer()
  restoreSet(s)
  selectTimer(s.target || s.items.reduce((n, j) => n + (+j.seconds || 30), 0))
  $('#runSheet').hidden = false
  $('#rehearse').innerHTML = s.items
    .map((j) => `<li><strong>${safe(j.title || 'Untitled')}</strong><p>${safe(jokeTextFromIdea(j))}</p></li>`)
    .join('')
  switchTab('practice')
}
function showRating(label) {
  $('#lastRating').textContent = label
  for (const button of document.querySelectorAll('#ratingButtons button')) {
    const selected = button.textContent === label || button.textContent.endsWith(' ' + label)
    button.setAttribute('aria-pressed', String(selected))
  }
}
function markRating(label) {
  showRating(label)
  store('laughrina-rating', label)
}
// null follows Home, an empty string pins Laughrina, and a saved nickname pins its look.
const validPerformer = (value) => value === null || (typeof value === 'string' && value.length <= 30)
let performer = load('laughrina-performer', null)
if (!validPerformer(performer)) performer = null
function getStudioPerformer() {
  return performer
}
function setStudioPerformer(value) {
  if (!validPerformer(value)) return
  performer = value
  store('laughrina-performer', value)
}
function bindStudio() {
  const heat = load('laughrina-heat', 1)
  $('#roastSlider').value = String(heat)
  $('#roastSlider').oninput = () => store('laughrina-heat', Number($('#roastSlider').value))
  showRating(load('laughrina-rating', ''))
  $('#themeButton').textContent = readTheme() === 'light' ? '☀' : '☾'
  window.addEventListener('studio-away', pauseTimer)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && running) pauseTimer()
  })
  $('#backupStudio').onclick = () => {
    $('#backupFeedback').textContent = ''
    $('#transfer').showModal()
  }
  $('#closeTransfer').onclick = () => $('#transfer').close()
  $('#loadStudio').onclick = () => $('#studioFile').click()
  $('#studioFile').onchange = importStudio
  $('#saveStudio').onclick = exportStudio
}
function studioData() {
  return {
    type: 'Laughrina Studio',
    version: 1,
    favorites,
    ideas,
    sets,
    theme: document.body.classList.contains('light') ? 'light' : 'dark',
    rating: $('#lastRating').textContent,
    performer,
    captionRoutines: load('laughrina-caption-routines', []),
    heat: Number($('#roastSlider').value),
  }
}
function exportStudio() {
  const url = URL.createObjectURL(new Blob([JSON.stringify(studioData())], { type: 'application/json' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'Laughrina-Studio-backup.json'
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  $('#backupFeedback').textContent = 'Keep this file private. It contains your writing.'
  setTimeout(() => URL.revokeObjectURL(url), 15000)
}
function validateStudio(raw) {
  const str = (v) => typeof v === 'string'
  const list = (v, fn) => Array.isArray(v) && v.every(fn)
  const num = (v) => Number.isFinite(v) && v > 0
  const joke = (j) =>
    j && ['title', 'stage', 'observation', 'setup', 'punchline', 'tags'].every((k) => str(j[k])) && num(j.seconds)
  if (
    raw?.type !== 'Laughrina Studio' ||
    raw.version !== 1 ||
    !list(raw.ideas, joke) ||
    !list(raw.favorites, (x) => x && str(x.text) && str(x.mode) && str(x.tag)) ||
    !list(raw.sets, (s) => s && str(s.name) && num(s.target) && list(s.items, joke)) ||
    !str(raw.rating) ||
    (raw.performer !== undefined && !validPerformer(raw.performer)) ||
    (raw.captionRoutines !== undefined && !validCaptionRoutines(raw.captionRoutines)) ||
    !['light', 'dark'].includes(raw.theme) ||
    ![1, 2, 3].includes(raw.heat)
  )
    throw Error('Invalid Studio file')
  return raw
}
function restoreStudio(data) {
  const keys = ['ideas', 'favorites', 'sets', 'theme', 'heat', 'rating']
  if (data.performer !== undefined) keys.push('performer')
  if (data.captionRoutines !== undefined) keys.push('captionRoutines')
  const before = []
  try {
    for (const k of keys) {
      const name = k === 'captionRoutines' ? 'laughrina-caption-routines' : 'laughrina-' + k
      before.push([name, localStorage.getItem(name)])
      localStorage.setItem(name, k === 'theme' ? data[k] : JSON.stringify(data[k]))
    }
  } catch {
    for (const [k, v] of before.reverse())
      try {
        if (v === null) localStorage.removeItem(k)
        else localStorage.setItem(k, v)
      } catch {}
    notifyStudio('Restore failed. Check available storage and try again.')
    return
  }
  location.reload()
}
async function importStudio(e) {
  const file = e.target.files[0]
  e.target.value = ''
  if (!file) return
  try {
    const data = validateStudio(JSON.parse(await file.text()))
    $('#transfer').close()
    confirmAction(
      'Restore this Studio backup?',
      `Replace this browser’s Studio data with ${data.ideas.length} ideas, ${data.sets.length} sets and ${data.favorites.length} saved laughs${data.captionRoutines === undefined ? '' : ' and ' + data.captionRoutines.length + ' routines'}? Export first to keep your current copy.`,
      () => restoreStudio(data),
      'Restore',
    )
  } catch {
    $('#backupFeedback').textContent = 'Choose a valid Laughrina Studio backup. Your work is unchanged.'
  }
}
