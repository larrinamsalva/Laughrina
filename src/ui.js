import { showDialog, closeDialog } from './modal.js'
export { closeDialog }
import { fresh, validated, worlds, storageKey } from './data.js'
import { syncAudio, sound, unlock } from './audio.js'
import {
  House,
  Orbit,
  Star,
  Trophy,
  Images,
  Music,
  MicVocal,
  Volume2,
  VolumeX,
  Settings,
  Maximize,
  Minimize,
  Moon,
  Sun,
  BookOpen,
  Pause,
  Play,
  RotateCcw,
  Lightbulb,
  CircleHelp,
  Dices,
  X,
  ChevronDown,
  Download,
  Upload,
  Copy,
  Share2,
  Save,
  Printer,
  Trash2,
  Check,
  Heart,
  Sparkles,
  Shuffle,
  Palette,
  Menu,
  Plus,
  Minus,
  Undo2,
  UserRound,
  Shirt,
  Footprints,
  Glasses,
  Crown,
  ScanFace,
  Scissors,
  ZoomIn,
  ZoomOut,
  RotateCw,
  PersonStanding,
  Redo2,
  Eye,
  FolderOpen,
  Smile,
  Flower2,
  PawPrint,
  FlaskConical,
  ShoppingCart,
  Trees,
  LockKeyhole,
  RefreshCw,
  ArrowLeftRight,
  Pencil,
  Camera,
  Gift,
} from 'lucide'
const icons = {
  House,
  Orbit,
  Star,
  Trophy,
  Images,
  Music,
  MicVocal,
  Volume2,
  VolumeX,
  Settings,
  Maximize,
  Minimize,
  Moon,
  Sun,
  BookOpen,
  Pause,
  Play,
  RotateCcw,
  Lightbulb,
  CircleHelp,
  Dices,
  X,
  ChevronDown,
  Download,
  Upload,
  Copy,
  Share2,
  Save,
  Printer,
  Trash2,
  Check,
  Heart,
  Sparkles,
  Shuffle,
  Palette,
  Menu,
  Plus,
  Minus,
  Undo2,
  UserRound,
  Shirt,
  Footprints,
  Glasses,
  Crown,
  ScanFace,
  Scissors,
  ZoomIn,
  ZoomOut,
  RotateCw,
  PersonStanding,
  Redo2,
  Eye,
  FolderOpen,
  Smile,
  Flower2,
  PawPrint,
  FlaskConical,
  ShoppingCart,
  Trees,
  LockKeyhole,
  RefreshCw,
  ArrowLeftRight,
  Pencil,
  Camera,
  Gift,
}
export const icon = (name, size = 21) =>
  name
    ? `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[
        name
      ]
        .map(
          ([tag, attrs]) =>
            `<${tag} ${Object.entries(attrs)
              .map(([k, v]) => `${k}="${v}"`)
              .join(' ')}/>`,
        )
        .join('')}</svg>`
    : ''
export const $ = (s) => document.querySelector(s)
export const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
let timer,
  saveProblem = false
export const ui = { world: -1, part: 0, paused: false, after: [], clean: [], help: '', t: 0 }
export let db = fresh()
export function toast(message) {
  const el = $('#status')
  if ($('#modal').hasAttribute('open')) {
    let info = $('#modal .notice')
    if (!info) {
      info = document.createElement('p')
      info.className = 'notice'
      info.role = 'status'
      $('#modal').prepend(info)
    }
    info.textContent = message
    $('#modal').scrollTop = 0
  }
  el.textContent = message
  el.classList.add('show')
  clearTimeout(timer)
  timer = setTimeout(() => el.classList.remove('show'), 3600)
}
try {
  const stored = localStorage.getItem(storageKey)
  if (stored) db = validated(JSON.parse(stored))
  else db.settings.quiet = matchMedia('(prefers-reduced-motion: reduce)').matches
} catch {
  saveProblem = true
  toast('Storage unavailable. Export a backup before closing.')
}
export function save() {
  if (saveProblem) {
    toast('Temporary play only. Export a backup to keep your work.')
    return false
  }
  try {
    localStorage.setItem(storageKey, JSON.stringify(db))
    return true
  } catch {
    toast('Storage full or disabled. Export a backup in Settings.')
    return false
  }
}
export function restore(data) {
  const clean = validated(data)
  localStorage.setItem(storageKey, JSON.stringify(clean))
  db = clean
  saveProblem = false
  history.replaceState(null, '', location.pathname)
  location.reload()
}
let actions = [],
  mActions = [],
  inDialog = false
export const bind = (fn) => {
  const target = inDialog ? mActions : actions
  return (inDialog ? 'm' : 'a') + (target.push(fn) - 1)
}
export const btn = (label, fn, ico = '', cl = '', extra = '') =>
  `<button class="btn ${cl}" data-do="${bind(fn)}" ${extra}>${icon(ico)}${label}</button>`
export const ib = (label, fn, ico, cl = '') =>
  btn('', fn, ico, 'icon ' + cl, `aria-label="${esc(label)}" title="${esc(label)}"`)
export function select(label, opts, at, fn, id = '') {
  return `<label>${label}<select ${id ? 'id="' + id + '"' : ''} data-change="${bind((e) => fn(+e.target.value))}">${opts.map((v, i) => `<option value="${i}" ${i === at ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select></label>`
}
export const field = (label, id, val = '', limit = 40) =>
  `<label>${label}<input type="text" id="${id}" value="${esc(val)}" maxlength="${limit}" autocomplete="off"></label>`
export const hint = (text) =>
  btn(
    'Hint',
    () => dialog('A tip from Pip', () => `<p>${esc(text)}</p>${btn('Got it', closeDialog, 'Check', 'gold')}`),
    'Lightbulb',
    'compact',
  )
export function start() {
  for (const fn of ui.clean) fn()
  ui.clean = []
  ui.after = []
  actions = []
  ui.help = ''
}
export function finish() {
  for (const fn of ui.after) fn()
}
export function listen(el, type, fn) {
  el.addEventListener(type, fn)
  ui.clean.push(() => el.removeEventListener(type, fn))
}
// Follow the first finger, pen or mouse until release. A second touch must
// never take over a stroke, finish a drag or spin a character.
export function gesture(el, begin, move, finish) {
  let active = null
  listen(el, 'pointerdown', (e) => {
    if (active !== null || e.button !== 0 || (e.isTrusted && !e.isPrimary)) return
    if (begin(e) === false) return
    active = e.pointerId
    const handle = e.target.closest('button') || el
    if (e.isTrusted && handle.setPointerCapture) handle.setPointerCapture(active)
  })
  listen(el, 'pointermove', (e) => {
    if (e.pointerId === active) move(e)
  })
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    listen(el, type, (e) => {
      if (e.pointerId !== active) return
      active = null
      finish?.(e, type !== 'pointerup')
    })
  }
}
export function dialog(title, body) {
  const modal = $('#modal')
  mActions = []
  inDialog = true
  try {
    modal.innerHTML = `<div class="row between"><h2 id="dialogName">${title}</h2>${ib('Close', closeDialog, 'X')}</div>${body()}`
  } finally {
    inDialog = false
  }
  modal.setAttribute('aria-labelledby', 'dialogName')
  showDialog()
}
export function ask(title, question, yes, ok = 'Confirm') {
  dialog(
    title,
    () =>
      `<p>${esc(question)}</p><div class="row">${btn('Cancel', closeDialog)}${btn(
        ok,
        () => {
          closeDialog()
          yes()
        },
        'Check',
        'gold',
      )}</div>`,
  )
}
export function redraw() {
  ui.render()
}
export function go(w, p = 0) {
  closeDialog()
  const path = w < 0 ? '#home' : '#' + worlds[w].id + '/' + p
  if (path !== location.hash) location.hash = path
  else ui.route()
}
export function win(id, message = 'You earned a star!') {
  const key = ui.world + '-' + id
  if (db.stars.includes(key)) {
    save()
    sound(1)
    return false
  }
  db.stars.push(key)
  ui.cheer?.()
  if (save()) toast('★  ' + message)
  sound(1)
  for (const el of document.querySelectorAll('.score')) el.textContent = db.stars.length
  if (!db.settings.quiet) {
    const box = $('#confetti')
    box.innerHTML = Array.from(
      { length: 22 },
      (_, i) => `<i style="--i:${i};--c:${['#ffd534', '#66fcd4', '#fb77e9', '#65caff'][i % 4]}"></i>`,
    ).join('')
    setTimeout(() => box.replaceChildren(), 1100)
  }
  return true
}
export function download(blob, name) {
  const url = URL.createObjectURL(blob),
    a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 15000)
}
export function theme() {
  const s = db.settings
  document.body.classList.toggle('light', s.light)
  document.body.classList.toggle('quiet', s.quiet || ui.paused)
  syncAudio(s, ui.paused || document.hidden)
}
export function panel(title, description, left, right, tip = '') {
  ui.help = description + (tip ? ' ' + tip : '')
  return `<section class="playarea"><div class="intro"><h2>${title}</h2><p>${description}</p></div><div class="columns"><div class="visual">${left}</div><div class="side">${right}${tip ? hint(tip) : ''}</div></div></section>`
}
export function stage(config, label = 'Animated scene') {
  ui.after.push(() => ui.mountScene(config))
  return `<div class="stage scene${config.bg || 0}" id="stage"><span class="loading">Getting ready…</span><canvas id="scene" tabindex="0" role="img" aria-label="${esc(label)}. Drag or use left and right keys to turn."></canvas></div>`
}
for (const type of ['click', 'input', 'change']) {
  const attr = type === 'click' ? 'do' : type
  document.addEventListener(type, async (e) => {
    const target = e.target.closest('[data-' + attr + ']')
    if (!target) return
    const key = target.dataset[attr],
      fn = (key[0] === 'm' ? mActions : actions)[+key.slice(1)]
    if (type === 'click' && !ui.paused) {
      if (db.settings.music || db.settings.effects) unlock()
      if (!target.hasAttribute('data-own-sound')) sound(0)
    }
    try {
      await fn?.(e, target)
    } catch (err) {
      console.error(err)
      toast('That didn’t work here. Try again or check Settings.')
    }
  })
}
document.addEventListener('visibilitychange', theme)
$('#modal').addEventListener('click', (e) => {
  if (e.target === $('#modal') && !ui.paused) {
    const r = e.target.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeDialog()
  }
})
