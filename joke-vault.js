// Reuse the existing Joke Garden data and Studio backup format, not a second notebook.
function vaultIdeaIndices(items, query = '', stage = '', order = 'newest') {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const indices = items.flatMap((idea, index) => {
    const searchable = [idea.title, idea.observation, idea.setup, idea.punchline, idea.tags, idea.stage]
      .map(value => String(value ?? '')).join(' ').toLowerCase()
    return (!stage || idea.stage === stage) && words.every(word => searchable.includes(word)) ? [index] : []
  })
  if (order === 'oldest') indices.reverse()
  if (order === 'title') indices.sort((a, b) => String(items[a].title || '').localeCompare(String(items[b].title || '')))
  return indices
}

function ideaFromLibrary(joke) {
  return { title: joke.text, stage: '🌻 Stage Ready', observation: '', setup: joke.text,
    punchline: joke.tag, tags: joke.mode, seconds: 15 }
}

function libraryAlreadySaved(items, joke) {
  const normalize = value => String(value ?? '').trim().toLowerCase()
  return items.some(idea => normalize(idea.setup) === normalize(joke.text)
    && normalize(idea.punchline) === normalize(joke.tag))
}

function addLibraryJokeToVault(joke) {
  if (libraryAlreadySaved(ideas, joke)) {
    notifyStudio('This joke is already in your vault.')
    return false
  }
  const next = [ideaFromLibrary(joke), ...ideas]
  if (!store('laughrina-ideas', next)) return false
  ideas = next
  renderIdeas()
  refreshDashboard()
  notifyStudio('Joke saved to your vault!')
  return true
}

function bindJokeVault() {
  $('#vaultQuery').addEventListener('input', renderIdeas)
  $('#vaultStage').addEventListener('change', renderIdeas)
  $('#vaultOrder').addEventListener('change', renderIdeas)
  $('#vaultBackup').addEventListener('click', () => $('#backupStudio').click())
}
if (typeof document !== 'undefined') bindJokeVault()
