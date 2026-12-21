// Search the shared built-in joke rotation, not private notebook entries.
function jokeSearchIndices(query, entries) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return entries.flatMap((entry, index) => words.every(word => entry.toLowerCase().includes(word)) ? [index] : [])
}

async function jokeSearchEngine(query, entries, invoke) {
  if (typeof invoke === 'function') {
    try {
      const indices = await invoke('search_jokes', { query, entries })
      if (Array.isArray(indices) && indices.every((i) => Number.isInteger(i) && i >= 0 && i < entries.length)
        && new Set(indices).size === indices.length) {
        return { indices, engine: 'Rust search' }
      }
    } catch {
      // Local browser search remains available if native IPC is unavailable.
    }
  }
  return { indices: jokeSearchIndices(query, entries), engine: 'Local search' }
}

function initJokeLibrary() {
  const catalog = Object.entries(modes).flatMap(([mode, data]) =>
    data.jokes.map(([text, tag]) => ({ mode, text, tag })))
  for (const [heat, texts] of Object.entries(roasts)) {
    for (const text of texts) catalog.push({ mode: 'Gentle Fire', text, tag: 'gentle fire', heat })
  }
  const entries = catalog.map(j => [j.mode, j.text, j.tag].join(' | '))
  const input = document.getElementById('jokeSearch')
  const category = document.getElementById('jokeCategory')
  const results = document.getElementById('jokeResults')
  const status = document.getElementById('jokeSearchStatus')
  for (const mode of new Set(catalog.map(j => j.mode))) {
    const opt = document.createElement('option')
    opt.value = opt.textContent = mode
    category.append(opt)
  }
  let generation = 0
  async function update() {
    const id = ++generation
    const filter = category.value
    const invoke = window.__TAURI__?.core?.invoke
    const { indices, engine } = await jokeSearchEngine(input.value, entries, invoke)
    if (id !== generation) return
    const found = indices.map(i => catalog[i]).filter(j => !filter || j.mode === filter)
    status.textContent = found.length + ' joke' + (found.length === 1 ? '' : 's') + ' found · ' + engine
    results.replaceChildren()
    for (const joke of found) {
      const card = document.createElement('article')
      card.className = 'library-result'
      const mode = document.createElement('small')
      mode.textContent = joke.mode
      const text = document.createElement('p')
      text.textContent = joke.text
      const tag = document.createElement('p')
      tag.className = 'muted'
      tag.textContent = '— ' + joke.tag
      const btn = document.createElement('button')
      btn.className = 'secondary-button'
      btn.textContent = 'Show on stage'
      btn.addEventListener('click', () => {
        if (joke.heat) {
          document.getElementById('roastSlider').value = joke.heat
          store('laughrina-heat', Number(joke.heat))
          showRoast(joke.text, joke.heat)
          document.getElementById('roastPanel').scrollIntoView({ block: 'center' })
          document.getElementById('roastSave').focus({ preventScroll: true })
        } else {
          currentMode = joke.mode
          currentJoke = { mode: joke.mode, text: joke.text, tag: joke.tag }
          document.getElementById('jokeText').textContent = joke.text
          document.getElementById('jokeTag').textContent = '— ' + joke.tag
          document.getElementById('modeLabel').textContent = joke.mode.toUpperCase()
          syncToolboxJoke(currentJoke)
          updateFavorite()
          document.querySelector('.stage-card').scrollIntoView({ block: 'center' })
          document.getElementById('favoriteButton').focus({ preventScroll: true })
        }
      })
      const save = document.createElement('button')
      save.className = 'secondary-button'
      save.textContent = libraryAlreadySaved(ideas, joke) ? '✓ In your vault' : 'Save to vault'
      save.addEventListener('click', () => {
        if (addLibraryJokeToVault(joke) || libraryAlreadySaved(ideas, joke)) save.textContent = '✓ In your vault'
      })
      const actions = document.createElement('div')
      actions.className = 'mini-actions'
      actions.append(btn, save)
      card.append(mode, text, tag, actions)
      results.append(card)
    }
  }
  input.addEventListener('input', update)
  category.addEventListener('change', update)
  document.getElementById('jokeLibrary').addEventListener('toggle', (e) => {
    if (e.target.open) update()
  })
}

if (typeof document !== 'undefined') initJokeLibrary()
