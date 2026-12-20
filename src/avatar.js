import { looks, palettes, colors, newDraft, randomLook } from './avatar-catalog.js'
import {
  db,
  ui,
  btn,
  ib,
  esc,
  icon,
  save,
  go,
  redraw,
  ask,
  field,
  select,
  toast,
  stage,
  dialog,
  closeDialog,
  download,
  $,
} from './ui.js'
import { poses, scenes } from './data.js'

const categories = {
  head: ['Head', 'ScanFace', 'Head shape', 'skin', 'Skin color'],
  eye: ['Eyes', 'Eye', 'Eye shape', 'iris', 'Eye color'],
  mouth: ['Teeth', 'Smile', 'Teeth & smile'],
  hair: ['Hair', 'Scissors', 'Hairstyle', 'hairColor', 'Hair color'],
  build: ['Body', 'PersonStanding', 'Body shape', 'skin', 'Skin color'],
  outfit: ['Outfits', 'Shirt', 'Outfit', 'cloth', 'Outfit color'],
  shoe: ['Shoes', 'Footprints', 'Shoes', 'shoes', 'Shoe color'],
  hat: ['Hats', 'Crown', 'Headwear', 'hatColor', 'Hat color'],
  glasses: ['Glasses', 'Glasses', 'Glasses & sunglasses', 'frames', 'Frame color'],
  earring: ['Earrings', 'Gem', 'Earrings', 'earringColor', 'Jewelry color'],
  bow: ['Hair bows', 'Ribbon', 'Hair bows & clips', 'bowColor', 'Bow color'],
  facial: ['Extras', 'Sparkles', 'Facial hair & freckles', 'hairColor', 'Hair color'],
}
const portrait = ['head', 'eye', 'mouth', 'hair', 'glasses', 'hat', 'facial', 'earring', 'bow']
let tab = 'head',
  zoom = false,
  angle = 0
const undo = [],
  redo = []
const copy = (d) => ({ name: d.name, look: { ...d.look }, bg: d.bg, pose: d.pose })
export function openAvatar() {
  closeDialog()
  if (location.hash === '#avatar') ui.route()
  else location.hash = '#avatar'
}
function change(d) {
  undo.push(copy(db.avatarDraft))
  if (undo.length > 80) undo.shift()
  redo.length = 0
  db.avatarDraft = copy(d)
  save()
  redraw()
}
function move(from, to) {
  if (!from.length) return
  to.push(copy(db.avatarDraft))
  db.avatarDraft = from.pop()
  save()
  redraw()
}
function wear(k, n) {
  if (db.avatarDraft.look[k] === n) return
  const d = copy(db.avatarDraft)
  d.look[k] = n
  change(d)
}
function resetView() {
  tab = 'head'
  zoom = false
  angle = 0
}
function edit(d) {
  resetView()
  closeDialog()
  change(d)
  openAvatar()
}
export function editActor() {
  const a = db.actor
  if (!a.avatar) return openAvatar()
  const d = db.avatarDraft
  const same = Object.keys(a.avatar).every((k) => a.avatar[k] === d.look[k])
  edit({ name: same ? d.name : '', look: a.avatar, bg: a.bg, pose: a.pose })
}
function useAvatar(p) {
  const d = db.avatarDraft
  Object.assign(db.actor, { avatar: { ...d.look }, bg: d.bg, pose: d.pose })
  delete db.actor.snapshot
  save()
  go(0, p)
}

function keep() {
  const d = db.avatarDraft
  const commit = () => {
    const name = $('#avatarName').value.trim() || 'Look ' + (db.avatars.length + 1)
    const onStage = $('#onStage').checked
    const store = (i) => {
      if (i < 0 && db.avatars.length >= 100) return toast('My looks is full. Remove a saved look to make room.')
      d.name = name
      if (i < 0) db.avatars.unshift(copy(d))
      else db.avatars.splice(i, 1, copy(d))
      if (onStage) db.homeAvatar = name
      else if (db.homeAvatar === name) db.homeAvatar = null
      closeDialog()
      redraw()
      if (save())
        toast(onStage ? 'Saved! Tap Home to see your avatar on stage.' : 'Saved in My looks on this device.')
    }
    const i = db.avatars.findIndex((s) => s.name === name)
    if (i >= 0)
      return ask(
        'Update this look?',
        `Replace “${name}” in My looks? Your saved posters will stay the same.`,
        () => store(i),
        'Update look',
      )
    store(-1)
  }
  dialog(
    'Save avatar',
    () =>
      `<p>Give this look a fun nickname. It stays in this browser on this device.</p>${field('Nickname (optional)', 'avatarName', d.name, 30)}<label class="toggle">Show on home page<input type="checkbox" id="onStage" checked></label><div class="row">${btn('Cancel', closeDialog)}${btn('Save look', commit, 'Save', 'gold')}</div>`,
  )
  $('#avatarName').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.isComposing) commit()
  })
}
export function shelf() {
  const list = db.avatars
  dialog(
    'My looks',
    () => `<p>${list.length ? 'Choose a look to keep styling it. You can undo the switch.' : 'Save your first avatar to see it here.'}</p>
 ${list
   .map(
     (a, i) =>
       `<div class="lookrow">${btn(`<canvas width="88" height="88" data-thumb="${i}" aria-hidden="true"></canvas><span>${esc(a.name)}</span>`, () => edit(a), '', 'openlook')}${ib(
         'Delete ' + a.name,
         () =>
           ask(
             'Delete this saved look?',
             `Remove “${a.name}” from My looks? Saved posters stay in My creations.`,
             () => {
               if (db.homeAvatar === a.name) db.homeAvatar = null
               list.splice(i, 1)
               save()
               redraw()
               shelf()
             },
             'Delete',
           ),
         'Trash2',
       )} </div>`,
   )
   .join('')}
 ${btn('New avatar', () => edit(newDraft()), 'Plus', 'primary')}`,
  )
  if (list.length) import('./laughrina.js').then(({ thumbnails }) => thumbnails(list)).catch(() => {})
}
function picture() {
  const source = $('#scene')
  if (!source?.dataset.ready) return toast('Your avatar is loading. Try again in a moment.')
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1080
  const ctx = canvas.getContext('2d')
  const bg = db.avatarDraft.bg
  const g = ctx.createRadialGradient(540, 490, 10, 540, 490, 750)
  const [light, dark] = [
    ['#ffe3fb', '#7c48e6'],
    ['#ffe8b1', '#ef4b80'],
    ['#c4ffef', '#00a5c7'],
    ['#8a70eb', '#211753'],
  ][bg]
  g.addColorStop(0, light)
  g.addColorStop(1, dark)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 1080, 1080)
  ctx.fillStyle = '#ffffffad'
  for (let i = 0; i < 39; i++) {
    const x = (71 + i * 263) % 1070,
      y = (55 + 151 * i) % 1060,
      s = i % 4 === 0 ? 24 : 7
    ctx.beginPath()
    ctx.moveTo(x - s, y)
    for (const [u, v] of [
      [-1, -1],
      [0, -4],
      [1, -1],
      [4, 0],
      [1, 1],
      [0, 4],
      [-1, 1],
    ])
      ctx.lineTo(x + (s * u) / 4, y + (s * v) / 4)
    ctx.fill()
  }
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(ui.avatarPhoto?.() || source, 0, 0, 1080, 1080)
  canvas.toBlob((blob) => {
    if (!blob) return toast('Could not make the picture on this device.')
    const url = URL.createObjectURL(blob)
    dialog(
      'My avatar picture',
      () =>
        `<img class="result" src="${url}" alt="Your avatar"><div class="row">${btn('Download PNG', () => download(blob, 'my-giggleverse-avatar.png'), 'Download', 'gold')}${btn('Done', closeDialog, 'Check')}</div>`,
    )
    $('#modal').addEventListener('close', () => URL.revokeObjectURL(url), { once: true })
  })
}
function colorBar(d, k, label) {
  if (
    !k ||
    (k === 'iris' && d.look.eye === 5) ||
    (k === 'hatColor' && !d.look.hat) ||
    (k === 'frames' && !d.look.glasses) ||
    (k === 'earringColor' && !d.look.earring) ||
    (k === 'bowColor' && !d.look.bow) ||
    (tab === 'facial' && ![1, 2, 3, 4].includes(d.look.facial))
  )
    return ''
  const paint = palettes[colors[k]]
  return `<div class="colorset"><div class="choicehead"><strong>${label}</strong><span>${paint[d.look[k]].name}</span></div>
 <div class="avcolors" role="group" aria-label="${label}">${paint.map(({ name, color }, i) => btn(d.look[k] === i ? icon('Check', 16) : '', () => wear(k, i), '', 'tint', `data-tint="${k}" style="--chip:${color}" title="${name}" aria-label="${label} • ${name}" aria-pressed="${d.look[k] === i}"`)).join('')}</div></div>`
}
function controls(d) {
  const [, , title, color, label] = categories[tab]
  return `<section class="atelier" aria-label="Customize your character"><div class="avtabs" role="group" aria-label="Choose a feature">
 ${Object.keys(categories)
   .map((k) =>
     btn(
       categories[k][0],
       () => {
         if (tab !== k) {
           tab = k
           zoom = portrait.includes(tab)
           angle = 0
           redraw()
         } else if (tab === 'head' && !zoom) {
           zoom = true
           redraw()
         }
       },
       categories[k][1],
       'avtab',
       `data-feature="${k}" aria-pressed="${tab === k}"`,
     ),
   )
   .join('')}</div>
 <div class="feature">
 <div class="choicehead"><h2>${title}</h2><span>${looks[tab][d.look[tab]]}</span></div>
 <div class="avgrid" role="group" aria-label="${title}">${looks[tab].map((name, i) => btn(`<span class="sample"><img src="./looks/${tab}${i}.webp" alt="" width="172" height="172">${d.look[tab] === i ? icon('Check', 17) : ''}</span><span>${name}</span>`, () => wear(tab, i), '', 'avitem', `data-style="${tab}" aria-pressed="${d.look[tab] === i}"`)).join('')}</div>
 ${colorBar(d, color, label)}
 </div></section>`
}
export function avatarStudio(help) {
  ui.help =
    'Pick a feature and tap a picture or color. Drag to turn your 3D character. Zoom in on the face or show the whole outfit. Tap Save avatar and leave Show on home page checked to put your character on stage. Switch between your looks and Laughrina with Change host on the home page. Choose Play name games or Make a poster to use your design in the Giggle Factory.'
  const d = db.avatarDraft
  const turn = (a) => {
    angle += a
    redraw()
  }
  const preview = stage(
    {
      mode: 'actor',
      avatar: d.look,
      pose: d.pose,
      bg: d.bg,
      editor: true,
      closeUp: zoom,
      angle,
      onTurn: (v) => (angle = v),
    },
    'My 3D avatar',
  )
  return `<div id="studio">
 <div class="avhead">
 ${btn('Home', () => go(-1), 'House', 'compact ahome')}
 <h1>Make your own <em>character!</em></h1>
 <div class="row">${btn('My looks (' + db.avatars.length + ')', shelf, 'FolderOpen', 'compact', 'aria-label="My looks"')}${ib('Help', help, 'CircleHelp')}</div></div>
 <div class="avworkspace"><aside class="mirror" aria-label="Character preview">
 <div class="avview backdrop${d.bg}">${preview}
 <div class="cornerbar">
 ${btn(
   zoom ? 'Full body' : 'Face',
   () => {
     zoom = !zoom
     redraw()
   },
   zoom ? 'ZoomOut' : 'ZoomIn',
   'compact',
 )}${ib('Avatar picture', picture, 'Camera')}</div>
 <div class="turnbar">${ib('Turn left', () => turn(-Math.PI / 5), 'RotateCcw')}${ib('Turn right', () => turn(Math.PI / 5), 'RotateCw')}</div>
 <div class="stagehint">${icon('ArrowLeftRight', 16)} Drag to turn</div>
 </div>
 <div class="dressbar">
 ${btn(
   'Shuffle',
   () => {
     zoom = false
     angle = 0
     change({ ...d, look: randomLook() })
   },
   'Shuffle',
   'compact',
 )}
 ${btn('', () => move(undo, redo), 'Undo2', 'icon', `aria-label="Undo" title="Undo" ${undo.length ? '' : 'disabled'}`)}
 ${btn('', () => move(redo, undo), 'Redo2', 'icon', `aria-label="Redo" title="Redo" ${redo.length ? '' : 'disabled'}`)}
 ${ib(
   'Start over',
   () =>
     ask(
       'Start a new avatar?',
       'Your saved looks will stay here. You can undo this change.',
       () => {
         resetView()
         change(newDraft())
       },
       'Start over',
     ),
   'RefreshCw',
 )}</div>
 <div class="avselect">${select('Pose', poses, d.pose, (pose) => change({ ...d, pose }))}${select('Backdrop', scenes, d.bg, (bg) => change({ ...d, bg }))}</div>
 </aside>
 ${controls(d)}
 <div class="avtools">${btn('Save avatar', keep, 'Save', 'gold')}${btn('Make a poster', () => useAvatar(2), 'Images', 'primary')}${btn('Play name games', () => useAvatar(0), 'Play')}</div>
 </div></div>`
}
