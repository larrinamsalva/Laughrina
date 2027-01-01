import { defaultDJ } from './data.js'
import { $, db, ui, btn, icon, field, esc, save, toast, dialog, closeDialog, redraw, go } from './ui.js'

export function useDJName(name) {
  db.djName = name.trim()
  closeDialog()
  const saved = save()
  if (ui.world === -1) {
    redraw()
    $('#djBadge').focus({ preventScroll: true })
  } else go(-1)
  if (saved) toast(db.djName ? 'Your DJ name is on the home page!' : 'DJ name removed from the home page.')
}

function playDJ() {
  // A player can come here from any of the 15 games. Keep their avatar and saved creations.
  if (db.actor.style !== 0) {
    delete db.actor.snapshot
    Object.assign(db.actor, { style: 0, model: 0, paint: 0, name: db.lastDJ || defaultDJ })
  }
  go(0, 0)
}

function editDJ() {
  const recent = db.actor.style === 0 ? db.actor.name : db.lastDJ
  const suggestion = recent && recent !== db.djName
  const submit = () => {
    const input = $('#djName')
    if (input.value.trim()) return useDJName(input.value)
    $('#djError').textContent = 'Type a nickname or pick one from the game.'
    input.focus()
  }
  dialog(
    'Your DJ name',
    () => `
      <p>Pick a fun nickname for your home page. Leave out your real name.</p>
      ${field('DJ name', 'djName', db.djName, 70)}
      <p id="djError" role="alert"></p>
      <div class="row">${btn('Save DJ name', submit, 'Check', 'gold')}
        ${db.djName ? btn('Remove name', () => useDJName(''), 'X') : ''}</div>
      <section class="setting dj-pick">
        <strong>${icon('Music', 20)} Disco Pickle DJ</strong>
        ${suggestion ? `<bdi>${esc(recent)}</bdi>` : ''}
        <div class="row">
          ${suggestion ? btn('Use this name', () => useDJName(recent), 'House', 'primary') : ''}
          ${btn('Play Disco Pickle DJ', playDJ, 'Dices')}
        </div>
      </section>`,
  )
  $('#djName').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.isComposing) submit()
  })
}

export function djBadge() {
  const title = db.djName ? 'Edit DJ name' : 'Add DJ name'
  const label = db.djName ? `<bdi>${esc(db.djName)}</bdi>${icon('Pencil', 16)}` : title
  return btn(
    label,
    editDJ,
    'Music',
    'dj-badge',
    `id="djBadge" aria-haspopup="dialog" title="${title}" aria-label="${title}${db.djName ? ', ' + esc(db.djName) : ''}"`,
  )
}
