import { welcome, introduction, syncGuide, speakButton, voiceName } from './guide.js'
import { worlds, random, fresh, validated } from './data.js'
import {
  ui,
  db,
  go,
  redraw,
  save,
  restore,
  theme,
  toast,
  panel,
  btn,
  ib,
  bind,
  icon,
  esc,
  start,
  finish,
  download,
  dialog,
  closeDialog,
  ask,
  $,
} from './ui.js'
import { factory, resetFactory, actorGallery } from './factory.js'
import { kingdom, restartQuiz } from './quiz.js'
import { unlock, sound } from './audio.js'
import { skills } from './skills.js'
import { garden, resetGarden } from './garden.js'
import { lab, resetLab } from './lab.js'
import { paws, resetPaws, tree, resetTree } from './friends.js'
import { avatarStudio, openAvatar, shelf } from './avatar.js'
const DOMISTIKA_URL = 'https://michaelwave369.github.io/Domistika/'
const domistikaArt = '<img class="domistika-art" src="./art/domistika-mandala.webp" width="760" height="504" alt="" />'
function worldArt(i) {
  return i === 7 ? domistikaArt : `<img alt="" src="./art/${i}.webp">`
}
function domistika() {
  return panel('Art Work Lab', 'Explore Mikey’s independent art studio, or create a picture right here in GiggleVerse.',
    '<div class="domistika-hero">' + domistikaArt + '<h3>Imagine it. Draw it. Make it yours.</h3></div>',
    `<h3>Domistika by MichaelWave369</h3><p>Open the original browser art application in a new tab. Its projects and saves are separate from GiggleVerse.</p><a class="domistika-open" href="${DOMISTIKA_URL}" target="_blank" rel="noopener noreferrer">Open Domistika Art Studio</a><h3>Draw in GiggleVerse</h3><div class="row">${btn('Drawing', () => go(3, 4), 'Pencil', 'primary')}${btn('Coloring', () => go(3, 5), 'Palette')}</div>`,
    'Return to the GiggleVerse tab when you are finished. Save or export artwork in the studio where you made it.')
}
const games = [factory, kingdom, skills, garden, lab, paws, tree, domistika]
const icons = ['Smile', 'Heart', 'ShoppingCart', 'Flower2', 'FlaskConical', 'PawPrint', 'Trees', 'Palette']
const pip = '<img class="pip" alt="" src="./pip.svg">'
const count = (i) => db.stars.filter((v) => v.startsWith(i + '-')).length
function picker() {
  dialog(
    'Choose a world',
    () =>
      `<div class="list">${worlds.map((w, i) => btn(`${worldArt(i)}${w.name}`, () => go(i), '', 'listing')).join('')}</div>`,
  )
}
function progress() {
  dialog(
    'My progress',
    () =>
      `<p>${db.stars.length} stars collected. New activities and answers earn stars. Replay for practice.</p><div class="list">${worlds.map((w, i) => btn(`${worldArt(i)}<span>${w.name}<small>${w.parts[db.bookmarks[i]]}</small></span><b>★ ${count(i)}</b>`, () => go(i, db.bookmarks[i]), '', 'listing')).join('')}</div>`,
  )
}
function collection() {
  dialog(
    'My creations',
    () =>
      `<p>Open a saved design, or visit a world to start one. Everything stays in this browser.</p>${btn('My avatar looks (' + db.avatars.length + ')', shelf, 'UserRound', 'primary')}${actorGallery()}<div class="list">${[
        ['Make a poster', 0, 0],
        ['Inventions', 4, 7],
        ['Drawings', 3, 4],
        ['Coloring', 3, 5],
        ['Garden', 3, 3],
        ['Animal habitats', 5, 2],
        ['Tree ornaments', 6, 2],
        ['Domistika Art Work Lab', 7, 0],
      ]
        .map(([s, i, p]) => btn(s, () => go(i, p), icons[i], 'listing'))
        .join('')}</div>`,
  )
}
function help() {
  dialog(
    'Hi, I’m Pip!',
    () =>
      `<img class="heroart" src="./art/7.webp" alt="Pip the smiling star"><h3>${ui.avatar ? 'Make your own character' : ui.world === -1 ? 'Learn, Laugh, Create & Care' : worlds[ui.world].parts[ui.part]}</h3><p>${esc(ui.help || 'Tap any colorful world to explore. Pick a funny name, invent something, or try a kind choice. Each new challenge can earn you a star!')}</p><p>Use Activities to switch games, My progress to return to a world, and My creations to find saved work. Tap the star logo to go home.</p><p class="muted">Use Tab and Enter to choose. Use the left and right keys to turn 3D scenes. Tap the gear for quieter motion and backups.</p>${btn('Let’s play', closeDialog, 'Play', 'gold')}`,
  )
}
function sounds() {
  dialog(
    'Sound & music',
    () =>
      `<p>Turn each sound on or off and set its volume. Music starts after a tap.</p><div class="setting row between"><strong>${voiceName()}</strong>${speakButton(true)}</div>${[
        ['music', 'Music', 'mv'],
        ['effects', 'Sound effects', 'sv'],
      ]
        .map(
          ([k, s, v]) =>
            `<div class="setting"><div class="row between"><strong>${s}</strong>${btn(
              db.settings[k] ? 'On' : 'Off',
              () => {
                if (!unlock()) return toast('Sound unavailable here.')
                db.settings[k] = !db.settings[k]
                save()
                theme()
                sounds()
                if (k === 'effects') sound(1)
              },
              db.settings[k] ? 'Volume2' : 'VolumeX',
              db.settings[k] ? 'primary' : '',
              `aria-label="${s} ${db.settings[k] ? 'on' : 'off'}"`,
            )}</div><label>${s} volume <output id="${v}">${db.settings[v]}%</output><input type="range" min="0" max="100" value="${db.settings[v]}" data-input="${bind(
              (e) => {
                db.settings[v] = Number(e.target.value)
                $('#' + v).textContent = e.target.value + '%'
                save()
                theme()
              },
            )}"></label></div>`,
        )
        .join('')}${btn(
        'Done',
        () => {
          closeDialog()
          redraw()
        },
        'Check',
        'gold',
      )}`,
  )
}
function compactMode() {
  document.body.classList.add('compact-screen')
  closeDialog()
  window.scrollTo(0, 0)
}
async function fullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
    settings()
  } catch {
    dialog(
      'Full screen unavailable',
      () =>
        '<p>This browser did not allow full screen. Hide the top bar for more space. Tap Show menu to bring it back.</p>' +
        btn('Hide top bar', compactMode, 'Maximize', 'gold'),
    )
  }
}
$('#showMenu').addEventListener('click', () => document.body.classList.remove('compact-screen'))
function settings() {
  const s = db.settings
  dialog(
    'Settings',
    () => `<div class="setting">${[
      ['light', 'Light mode'],
      ['quiet', 'Reduced motion'],
      ['lite', 'Low graphics'],
    ]
      .map(
        ([k, title]) =>
          `<label class="toggle">${title}<input type="checkbox" ${s[k] ? 'checked' : ''} data-change="${bind(
            (e) => {
              s[k] = e.target.checked
              theme()
              save()
              if (k !== 'quiet') redraw()
              else syncGuide()
            },
          )}"></label>`,
      )
      .join('')}</div>
 <div class="row">${btn('Sound & music', sounds, 'Music')}${
   document.fullscreenEnabled
     ? btn(document.fullscreenElement ? 'Exit full screen' : 'Full screen', fullscreen, 'Maximize')
     : btn('Hide top bar', compactMode, 'Maximize')
 }</div>
 <h3>Family game data</h3><p>Progress and creations stay in this browser on this device. Clearing site data removes them. A backup includes private journal entries and messages. Keep it somewhere safe.</p>
 <div class="row">${btn('Export backup', () => download(new Blob([JSON.stringify(db)], { type: 'application/json' }), 'giggleverse-backup.json'), 'Download', 'gold')}${btn('Import backup', () => $('#backup').click(), 'Upload')}<input type="file" id="backup" accept=".json,application/json" hidden data-change="${bind(importFile)}">
 ${btn('Reset progress', () => ask('Reset family games?', 'This clears family game progress, creations, journal entries and settings in this browser. Original Laughrina has separate saves. Export a backup first to keep them.', () => restore(fresh()), 'Erase all'), 'Trash2', 'danger')}</div>
 <p class="muted">Laughrina’s GiggleVerse · Learn, Laugh, Create & Care<br><a href="./guide.html" target="_blank" rel="noopener">Family guide &amp; release notes</a> · <a href="./credits.txt" target="_blank" rel="noopener">Open-source licenses</a></p>`,
  )
}
async function importFile(e) {
  const file = e.target.files[0]
  if (!file) return
  e.target.value = ''
  try {
    if (file.size > 5e6) throw Error()
    const obj = validated(JSON.parse(await file.text()))
    ask(
      'Restore your backup?',
      `This will replace current data with ${obj.stars.length} stars, ${obj.inventions.length} inventions and all other saved items in this file.`,
      () => restore(obj),
      'Restore',
    )
  } catch {
    toast('Could not read this backup. Choose an original GiggleVerse JSON file.')
  }
}
function pause() {
  ui.paused = true
  ui.pauseHost(true)
  theme()
  const resume = () => {
    ui.paused = false
    ui.pauseHost(false)
    theme()
    closeDialog()
  }
  dialog(
    'Game paused',
    () => `<p>Take your time. Everything is right where you left it.</p>${btn('Resume', resume, 'Play', 'gold')}`,
  )
  $('#modal').addEventListener(
    'close',
    () => {
      ui.paused = false
      ui.pauseHost(false)
      theme()
    },
    { once: true },
  )
}
function header() {
  const s = db.settings
  $('#top').innerHTML = `<div class="toprow">
 <button class="logo" aria-label="The GiggleVerse home" data-do="${bind(() => go(-1))}">${pip}<span class="brandtext"><small>Laughrina’s</small>Giggle<b>Verse</b></span></button>
 <nav>${btn('Worlds' + icon('ChevronDown', 16), picker, 'Orbit', 'navitem' + (ui.avatar ? '' : ' selected'))}${btn('<span><span class="navmy">My </span>avatar</span>', openAvatar, 'UserRound', 'navitem avatar-nav' + (ui.avatar ? ' selected' : ''), 'aria-label="My avatar"' + (ui.avatar ? ' aria-current="page"' : ''))}${btn('<span><span class="navmy">My </span>progress</span>', progress, 'Trophy', 'navitem', 'aria-label="My progress"')}${btn('<span><span class="navmy">My </span>creations</span>', collection, 'Images', 'navitem', 'aria-label="My creations"')}</nav>
 <div class="controls">${btn('<span class="score">' + db.stars.length + '</span>', progress, 'Star', 'counter', 'aria-label="Collected stars and progress"')}${ib('Sound & music', sounds, s.music || s.effects || s.voice ? 'Volume2' : 'VolumeX')}${ib(
   s.light ? 'Dark mode' : 'Light mode',
   () => {
     s.light = !s.light
     save()
     theme()
     redraw()
   },
   s.light ? 'Moon' : 'Sun',
   'theme',
 )}${ib('Settings', settings, 'Settings')}</div>
 </div>`
}
function hub() {
  return `<div class="hub">${welcome()}
 <div class="portals" role="group" aria-label="Family worlds">${worlds
   .map(
     (
       w,
       i,
     ) => `<button aria-label="${w.name}" class="portal world${i}" style="--rim:${w.rim};--color:${w.color};--n:${i}" data-do="${bind(() => go(i))}">
 ${i === 7 ? domistikaArt : `<img src="./art/${i}.webp" width="760" height="504" alt="" ${i < 4 ? 'fetchpriority="high"' : ''}>`}
 ${count(i) ? `<span class="earned">${icon('Star', 17)} ${count(i)}</span>` : ''}
 <span class="band">${icon(icons[i], 25)}<span>${w.name}</span></span></button>`,
   )
   .join('')}</div>
 <div class="hubfoot">${btn('Surprise me!', () => go(random(worlds.length)), 'Dices', 'gold big')}${btn('How to play', help, 'CircleHelp', 'big glass')}</div></div>`
}
function reset() {
  if (ui.quizKey) return restartQuiz()
  const fn = [resetFactory, null, null, resetGarden, resetLab, resetPaws, resetTree][ui.world]
  if (fn) return fn()
  go(ui.world, 0)
}
function world() {
  const i = ui.world,
    p = ui.part,
    w = worlds[i],
    part = w.parts[p]
  const menu = () =>
    dialog(
      w.name,
      () =>
        `<p>Choose an activity to play.</p><div class="list">${w.parts.map((s, j) => btn(s, () => go(i, j), p === j ? 'Check' : 'Play', 'listing ' + (p === j ? 'primary' : ''))).join('')}</div>`,
    )
  const game = games[i](p)
  return `<div class="world" data-world="${w.id}" style="--rim:${w.rim};--color:${w.color};--world-scene:url(./art/world-${w.id}.webp)">
 <div class="world-entrance"><div class="worldhead"><div class="row">${btn('Home', () => go(-1), 'House', 'compact')}${btn('Activities', menu, 'Menu', 'compact')}</div><h1>${w.name}</h1><div class="row">${btn('Help', help, 'CircleHelp', 'compact')}${ib('Pause', pause, 'Pause')}</div></div>
 ${introduction(i)}</div>
 <div class="tabs" aria-label="Activities">${w.parts.map((t, n) => btn(t, () => go(i, n), '', n === p ? 'active' : '', n === p ? 'aria-current="page"' : '')).join('')}</div>
 ${game}
 <div class="footnav">${btn('Back', () => (p ? go(i, p - 1) : go(-1)))}${btn('Restart', reset, 'RotateCcw')}${!ui.quizKey ? btn('Play again', () => go(i, 0), 'RefreshCw') : ''}${btn(p === w.parts.length - 1 ? 'Next world' : 'Next activity', () => (p === w.parts.length - 1 ? go((i + 1) % worlds.length) : go(i, p + 1)), 'Play', 'primary')}</div>
 <p class="under">${part} · Activity ${p + 1} of ${w.parts.length}</p></div>`
}
let mountScene
ui.mountScene = async (o) => {
  const c = $('#scene')
  try {
    mountScene ??= (await import('./scene.js')).mount
    if (c.isConnected) mountScene(o)
  } catch (e) {
    console.error(e)
    if (c.isConnected) $('#stage').innerHTML = '<p>Scene unavailable. Reload to try again.</p>'
  }
}
ui.render = () => {
  const focused = document.activeElement
  const name = focused?.getAttribute('aria-label') || focused?.textContent
  const oldSelect =
    focused?.tagName === 'SELECT' ? Array.from(document.querySelectorAll('select')).indexOf(focused) : -1
  const prev = $('.tabs')?.scrollLeft
  start()
  ui.quizKey = ''
  header()
  $('#main').innerHTML = ui.avatar ? avatarStudio(help) : ui.world < 0 ? hub() : world()
  finish()
  syncGuide()
  if (oldSelect >= 0) document.querySelectorAll('select')[oldSelect]?.focus({ preventScroll: true })
  else if (focused?.tagName === 'BUTTON' && !focused.isConnected) {
    const b = Array.from(document.querySelectorAll('header button, main button')).find(
      (el) => (el.getAttribute('aria-label') || el.textContent) === name && !el.disabled,
    )
    b?.focus({ preventScroll: true })
  }
  if ($('.tabs') && prev) $('.tabs').scrollLeft = prev
}
ui.route = () => {
  closeDialog()
  ui.paused = false
  const [key, p] = location.hash.slice(1).split('/')
  ui.avatar = key === 'avatar'
  const w = (ui.world = worlds.findIndex((a) => a.id === key))
  ui.part = worlds[w]?.parts[+p] ? +p : 0
  if (w >= 0) {
    db.bookmarks[w] = ui.part
    save()
  }
  document.title =
    (ui.avatar ? 'Make your own character' : w < 0 ? 'Learn, Laugh, Create & Care' : worlds[w].name) +
    ' · Laughrina’s GiggleVerse'
  theme()
  redraw()
  $('#main').focus({ preventScroll: true })
  const tab = $('.tabs .active')
  if (tab) $('.tabs').scrollLeft = tab.offsetLeft - $('.tabs').offsetLeft - 20
  window.scrollTo(0, 0)
  if (!db.settings.quiet)
    $('#main').animate(
      [
        { opacity: 0.55, transform: 'scale(.985)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      { duration: 260, easing: 'ease-out' },
    )
}
$('#sky').innerHTML = Array.from(
  { length: 28 },
  (_, i) =>
    `<i style="left:${(i * 37 + 5) % 100}%;top:${(i * 17 + 8) % 100}%;animation-delay:-${i * 0.236}s">✦</i>`,
).join('')
window.addEventListener('hashchange', ui.route)
window.addEventListener('error', () => toast('Something went wrong. Reopen this world using the Worlds menu.'))
ui.route()
$('.skip').addEventListener('click', (e) => {
  e.preventDefault()
  $('#main').focus()
})
