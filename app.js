const modes = {
  'Porch Talk': {
    emoji: '🪑',
    note: 'Everyday stories',
    jokes: [
      [
        'I cleaned one corner of the room and immediately started acting like I had my life together.',
        'suspiciously productive',
      ],
      ["I don't gossip. I provide emotionally accurate neighborhood updates.", 'community service'],
      ['Some days I am a powerful warrior. Other days I lose my phone while holding it.', 'range'],
    ],
  },
  'Read the Room': {
    emoji: '👀',
    note: 'People-watching',
    jokes: [
      ["Some people don't read the room. They skim the title and start a podcast.", 'volume one'],
      ['Nothing tests patience like ‘calm down’ from someone contributing no calm.', 'bold strategy'],
    ],
  },
  'Animal Chaos': {
    emoji: '🐾',
    note: 'Pets run the house',
    jokes: [
      [
        'I opened a snack quietly. Eight dogs appeared like a furry emergency broadcast system.',
        'they heard the cheese',
      ],
      ['My dogs bark because a leaf made a personal decision.', 'security team'],
    ],
  },
  'Truth Hits Different': {
    emoji: '✨',
    note: 'Funny but real',
    jokes: [
      ['Your ego is sometimes just a loud intern with no training.', 'revoke the badge'],
      ["Being kind doesn't mean being available for nonsense during business hours.", 'office closed'],
    ],
  },
  'RV Life': {
    emoji: '🚐',
    note: 'Tiny home, big stories',
    jokes: [
      ['RV living teaches minimalism because every object is touching three other objects.', 'open concept'],
      ['The weather said light rain. The RV park said character development.', 'waterfront property'],
    ],
  },
  'Wildflower Wit': {
    emoji: '🌻',
    note: 'Soft heart, sharp eye',
    jokes: [
      ['I am one with nature, except mosquitoes. That relationship is in litigation.', 'boundaries'],
      ['I talked to my plants. They listened better than half the people I know.', 'strong listeners'],
    ],
  },
}
// New categories are available from the first render, including offline.
Object.assign(modes, {
  'Fart Factory': { emoji: '💨', note: 'Suspicious noises and impossible denials', jokes: [
    ['My dog farted, looked at his butt, then looked at me like I had installed it wrong.', 'warranty claim'],
    ['I blamed the squeaky chair. Then I stood up and the chair squeaked again.', 'accomplice'],
    ['What do you call a fart that interrupts a meeting?', 'An air-time violation!'],
    ['I tried to sneak out a silent one. My pants held a press conference.', 'breaking news'],
    ['The elevator was full. Somebody farted. Suddenly everybody believed in taking the stairs.', 'fitness motivation'],
    ['My fart had more bass than the car parked next to me.', 'unlicensed subwoofer'],
    ['What did the polite fart say on the way out?', 'Excuse my departure!'],
    ['I opened the window after the dog farted. The dog moved closer to the window too.', 'even the suspect evacuated'],
  ] },
  'Bathroom Chronicles': { emoji: '🚽', note: 'Toilet trouble and bathroom mysteries', jokes: [
    ['Why did the toilet paper get promoted?', 'It was on a roll!'],
    ['I locked the bathroom door. The dog put his nose underneath like a tiny hostage negotiator.', 'privacy denied'],
    ['The automatic toilet flushed before I was finished. Nothing says hurry up like indoor thunder.', 'hostile plumbing'],
    ['I bought a fancy toilet brush. Somehow it still has the least glamorous job in the house.', 'luxury employment'],
    ['The bathroom fan works great at announcing that I am using the bathroom fan.', 'secret operation'],
    ['Why did the plunger need a vacation?', 'It was tired of clogged schedules!'],
    ['I ran out of toilet paper and suddenly every household object had a questionable second career.', 'emergency planning'],
    ['The cat watched me clean the litter box, then immediately scheduled an inspection.', 'management never rests'],
  ] },
  'Food Fails': { emoji: '🌮', note: 'Kitchen disasters and snack logic', jokes: [
    ['I told my microwave I only needed thirty seconds. It made me listen to the whole concert.', 'three beeps and an encore'],
    ['I bought avocados on Monday. They were ready Thursday at 2:14 p.m. for eight minutes.', 'appointment missed'],
    ['I made a sandwich so tall I needed structural approval.', 'lunch permit'],
    ['Why did the taco refuse to argue?', 'It did not want to fall apart!'],
    ['I put the leftovers in a clear container so I could watch myself ignore them.', 'live footage'],
    ['I know my oven has a timer. It is called the smell.', 'smoke signals'],
    ['My grocery list said milk. My cart said I had a birthday party for a raccoon.', 'snack decisions'],
    ['I asked for a little cheese. The waiter apparently understood the assignment better than I did.', 'mountain resort'],
  ] },
  'Tech Trouble': { emoji: '📱', note: 'Phones, computers and digital chaos', jokes: [
    ['My phone recognized my face until I made the face I make when the phone does not work.', 'access denied'],
    ['I told my computer to sleep. It waited until my presentation.', 'perfect timing'],
    ['Why did the computer bring a blanket?', 'It left too many windows open!'],
    ['My printer has two settings: no paper and emotional crisis.', 'default mode'],
    ['I updated my password. Now my password has a password.', 'security onion'],
    ['I asked my smart speaker to be quiet. It asked me to repeat the request.', 'negotiations ongoing'],
    ['My Wi-Fi works everywhere except the exact chair where I need it.', 'personal grudge'],
    ['The autocorrect changed my apology into an advertisement for potatoes.', 'sorry for the starch'],
  ] },
  'Work Shenanigans': { emoji: '🧹', note: 'Coworkers, meetings and working life', jokes: [
    ['The meeting could have been an email. The email could have been a thumbs-up.', 'three hours later'],
    ['I cleaned the floor so well someone immediately came over to test it with mud.', 'quality control'],
    ['My coworker said the job was easy. That was the hardest part of the job.', 'opening statement'],
    ['Why did the broom get employee of the month?', 'It swept the competition!'],
    ['I wore a name tag and still got called hey-you.', 'branding problem'],
    ['The office coffee is so strong it asked me for a performance review.', 'highly motivated'],
    ['My boss said think outside the box. The box was the only organized thing in the warehouse.', 'operational concern'],
    ['I clocked out mentally three hours before my time card agreed.', 'two time zones'],
  ] },
  'Awkward Moments': { emoji: '😳', note: 'Social mishaps and public confusion', jokes: [
    ['I waved back at a stranger. They were waving at someone behind me. I turned the wave into a weather report.', 'unexpected broadcast'],
    ['I said you too when the waiter said enjoy your meal.', 'dinner for everybody'],
    ['I walked through a glass door that was not open. I apologized to the door.', 'conflict resolution'],
    ['I forgot my own phone number while the person waited. For a moment I was a missing person.', 'identity pending'],
    ['I held a door for someone so far away they had to start jogging.', 'mandatory cardio'],
    ['My stomach growled during a quiet moment. I nodded like I agreed with it.', 'second opinion'],
    ['I said good morning at six in the evening. Then I committed to the bit.', 'new time zone'],
    ['I laughed before understanding the joke, then had to fake a second laugh when it ended.', 'two-drink minimum'],
  ] },
  'Dad Joke Depot': { emoji: '🥸', note: 'Puns and spectacular groaners', jokes: [
    ['What did the chair say to the table?', 'I have your back!'],
    ['Why did the calendar get nervous?', 'Its days were numbered!'],
    ['Why did the melon stay home?', 'It cantaloupe!'],
    ['What do you call a sleepy pepper?', 'A chili taking a snooze!'],
    ['Why was the ladder always calm?', 'It took things one step at a time!'],
    ['Why did the sock go to court?', 'It got caught in a laundry laundering scheme!'],
    ['What did the bean say after a long day?', 'I have bean through enough!'],
    ['Why did the tape recorder go to school?', 'It wanted to make a good impression!'],
  ] },
  'What?! Club': { emoji: '🤯', note: 'Absurd, unexpected questions', jokes: [
    ['If a snail gets a speeding ticket, does it pay in slow installments?', 'traffic court at its finest'],
    ['If tomatoes are fruit, is ketchup a smoothie with commitment issues?', 'breakfast denied'],
    ['Why is a building called a building when it is already built?', 'construction continues linguistically'],
    ['If a ghost gets cold, does it put on a second sheet?', 'layering'],
    ['If a fish gets thirsty, is it surrounded by bad decisions?', 'hydration dilemma'],
    ['If you drop a soap bar on a dirty floor, did the floor get clean or did the soap get dirty?', 'investigation pending'],
    ['If a chicken counts its eggs after they hatch, is that accounting or attendance?', 'roll call'],
    ['If a vacuum cleaner breaks, does it still suck?', 'technically complicated'],
  ] },
})

const moods = [
  ['😊', 'Need a smile', 'Porch Talk'],
  ['👀', 'I noticed something', 'Read the Room'],
  ['🐾', 'Animal chaos', 'Animal Chaos'],
  ['🔥', 'Tiny bit spicy', 'Truth Hits Different'],
  ['🎲', 'Surprise me', 'random'],
]
const roasts = {
  1: ["You're not a mess. You're a limited-edition organizational mystery."],
  2: ["You're not avoiding the task. You're giving it time to think about what it did."],
  3: ['That plan had confidence, glitter, and absolutely no adult supervision.'],
}
let lastRoast = null, toolboxJoke = null
let currentMode = 'Porch Talk',
  currentJoke = { text: modes[currentMode].jokes[0][0], tag: modes[currentMode].jokes[0][1], mode: currentMode }
let favorites = load('laughrina-favorites', []),
  ideas = load('laughrina-ideas', []),
  sets = load('laughrina-sets', []),
  workingSet = []
function showJoke(mode = currentMode) {
  currentMode = mode === 'random' ? rand(Object.keys(modes)) : mode
  const pool = modes[currentMode].jokes
  const [text, tag] = rand(pool.length > 1 ? pool.filter((j) => j[0] !== toolboxJoke?.text) : pool)
  currentJoke = { text, tag, mode: currentMode }
  $('#jokeText').textContent = text
  $('#jokeTag').textContent = `— ${tag}`
  $('#modeLabel').textContent = currentMode.toUpperCase()
  syncToolboxJoke(currentJoke)
  updateFavorite()
}
function renderControls() {
  moods.forEach(([e, l, m]) => {
    const b = document.createElement('button')
    b.className = 'mood-chip'
    b.textContent = `${e} ${l}`
    b.onclick = () => showJoke(m)
    $('#moodGrid').appendChild(b)
  })
  const select = $('#modeSelect')
  Object.entries(modes).forEach(([name, data]) => {
    const option = document.createElement('option')
    option.value = name
    option.textContent = data.emoji + ' ' + name
    select.appendChild(option)
  })
  select.onchange = () => showJoke(select.value)
  const move = delta => {
    const count = select.options.length
    select.selectedIndex = (select.selectedIndex + delta + count) % count
    showJoke(select.value)
  }
  $('#modePrevious').onclick = () => move(-1)
  $('#modeNext').onclick = () => move(1)
}
function syncToolboxJoke(joke) {
  if (!modes[joke.mode]) return
  toolboxJoke = joke
  $('#modeSelect').value = joke.mode
  $('#modeNote').textContent = modes[joke.mode].note
}
function updateFavorite() {
  const yes = toolboxJoke && favorites.some((x) => x.text === toolboxJoke.text)
  $('#favoriteButton').disabled = !toolboxJoke
  $('#favoriteButton').textContent = yes ? '♥ Saved' : '♡ Save joke'
  $('#roastSave').disabled = !lastRoast
  const roastSaved = lastRoast && favorites.some((x) => x.text === lastRoast.text)
  $('#roastSave').textContent = roastSaved ? '♥ Roast saved' : '♡ Save roast'
}
function renderFavorites() {
  $('#favoriteCount').textContent = `${favorites.length} saved`
  $('#favoritesList').innerHTML = favorites.length
    ? favorites
        .map(
          (x, i) =>
            `<div class="favorite-item"><p><strong>${safe(x.mode)}</strong><br>${safe(x.text)}</p><button aria-label="Remove favorite" data-fav="${i}">×</button></div>`,
        )
        .join('')
    : '<p class="empty-state">Your favorite jokes will wait here.</p>'
  document.querySelectorAll('[data-fav]').forEach(
    (b) =>
      (b.onclick = () => {
        favorites.splice(+b.dataset.fav, 1)
        store('laughrina-favorites', favorites)
        renderFavorites()
        updateFavorite()
      }),
  )
}
function clearIdeaForm() {
  clearDraft()
  ;['ideaTitle', 'ideaObservation', 'ideaSetup', 'ideaPunchline', 'ideaTags'].forEach(
    (id) => ($('#' + id).value = ''),
  )
  $('#ideaSeconds').value = 30
  $('#ideaStage').selectedIndex = 0
}
function renderIdeas() {
  const indices = vaultIdeaIndices(ideas, $('#vaultQuery').value, $('#vaultStage').value, $('#vaultOrder').value)
  $('#ideaCount').textContent = `${ideas.length} ideas`
  $('#vaultCount').textContent = `${indices.length} of ${ideas.length} jokes`
  $('#ideaList').innerHTML = indices.length
    ? indices
        .map(
          (i) => { const x = ideas[i]; return `<article class="idea-card"><div><strong>${safe(x.title || 'Untitled joke')}</strong><span>${safe(x.stage)}</span></div><p>${safe(x.observation || x.setup || x.punchline || 'Empty seed')}</p>${x.punchline ? `<blockquote>${safe(x.punchline)}</blockquote>` : ''}<small>${safe(x.seconds)}s ${x.tags ? `• ${safe(x.tags)}` : ''}</small><div class="mini-actions"><button data-add="${i}">Add to set</button><button data-edit="${i}">Edit</button><button data-del="${i}">Delete</button></div></article>` },
        )
        .join('')
    : (ideas.length ? '<p class="empty-state">No jokes match these filters.</p>' : '<p class="empty-state">Plant your first observation above.</p>')
  document.querySelectorAll('[data-add]').forEach(
    (b) =>
      (b.onclick = () => {
        workingSet.push(ideas[+b.dataset.add])
        renderWorkingSet()
        switchTab('sets')
      }),
  )
  document.querySelectorAll('[data-del]').forEach(
    (b) =>
      (b.onclick = () => {
        const i = +b.dataset.del
        confirmAction('Delete this joke?', ideas[i].title || 'Untitled joke', () => {
          if (ideas[i] === editing) clearIdeaForm()
          ideas.splice(i, 1)
          store('laughrina-ideas', ideas)
          renderIdeas()
        })
      }),
  )
  document.querySelectorAll('[data-edit]').forEach(
    (b) =>
      (b.onclick = () => {
        const x = (editing = ideas[+b.dataset.edit])
        $('#saveIdea').textContent = 'Save changes'
        $('#clearIdeaForm').textContent = 'Cancel edit'
        $('#ideaTitle').value = x.title
        $('#ideaStage').value = x.stage
        $('#ideaObservation').value = x.observation
        $('#ideaSetup').value = x.setup
        $('#ideaPunchline').value = x.punchline
        $('#ideaTags').value = x.tags
        $('#ideaSeconds').value = x.seconds
        $('#ideaTitle').focus()
        $('#garden').scrollIntoView()
      }),
  )
}
function fmt(s) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}
function renderWorkingSet() {
  const total = workingSet.reduce((a, x) => a + (+x.seconds || 30), 0)
  $('#setEstimate').textContent = fmt(total)
  $('#setItems').innerHTML = workingSet.length
    ? workingSet
        .map(
          (x, i) =>
            `<div class="set-row"><span>${i + 1}. <strong>${safe(x.title || 'Untitled')}</strong> <small>${safe(x.seconds)}s</small></span><div><button aria-label="Move earlier" ${i === 0 ? 'disabled' : ''} data-up="${i}">↑</button><button aria-label="Move later" ${i === workingSet.length - 1 ? 'disabled' : ''} data-down="${i}">↓</button><button aria-label="Remove joke from set" data-remove="${i}">×</button></div></div>`,
        )
        .join('')
    : '<p class="empty-state">Add jokes from the Joke Garden.</p>'
  document.querySelectorAll('[data-up]').forEach(
    (b) =>
      (b.onclick = () => {
        const i = +b.dataset.up
        if (i) {
          ;[workingSet[i - 1], workingSet[i]] = [workingSet[i], workingSet[i - 1]]
          renderWorkingSet()
        }
      }),
  )
  document.querySelectorAll('[data-down]').forEach(
    (b) =>
      (b.onclick = () => {
        const i = +b.dataset.down
        if (i < workingSet.length - 1) {
          ;[workingSet[i + 1], workingSet[i]] = [workingSet[i], workingSet[i + 1]]
          renderWorkingSet()
        }
      }),
  )
  document.querySelectorAll('[data-remove]').forEach(
    (b) =>
      (b.onclick = () => {
        workingSet.splice(+b.dataset.remove, 1)
        renderWorkingSet()
      }),
  )
}
function renderSets() {
  $('#savedSets').innerHTML = sets.length
    ? sets
        .map(
          (s, i) =>
            `<div class="set-row"><span><strong>${safe(s.name)}</strong> • ${fmt(s.items.reduce((a, x) => a + (+x.seconds || 30), 0))}</span><div><button data-loadset="${i}">Load</button><button data-practice="${i}">Practice</button><button aria-label="Delete set" data-delset="${i}">×</button></div></div>`,
        )
        .join('')
    : '<p class="empty-state">No saved sets yet.</p>'
  document.querySelectorAll('[data-loadset]').forEach(
    (b) =>
      (b.onclick = () => {
        restoreSet(sets[+b.dataset.loadset])
      }),
  )
  document.querySelectorAll('[data-practice]').forEach(
    (b) =>
      (b.onclick = () => {
        practiceSet(sets[+b.dataset.practice])
      }),
  )
  document.querySelectorAll('[data-delset]').forEach(
    (b) =>
      (b.onclick = () => {
        const i = +b.dataset.delset
        confirmAction('Delete this set?', sets[i].name, () => {
          sets.splice(i, 1)
          store('laughrina-sets', sets)
          renderSets()
        })
      }),
  )
}
let activeWorkspace = 'generator', writingTab = 'garden'
function switchTab(id) {
  const writingTools = ['garden', 'sets', 'coach']
  if (writingTools.includes(id)) writingTab = id
  const workspace = writingTools.includes(id) || id === 'writing' ? 'writing' : id
  if (!['generator', 'writing', 'practice'].includes(workspace)) return
  if (activeWorkspace === 'practice' && workspace !== 'practice') {
    if (running) pauseTimer()
    window.dispatchEvent(new Event('practice-away'))
  }
  activeWorkspace = workspace
  document.querySelectorAll('.studio-workspace').forEach(page => {
    const active = page.id === workspace
    page.hidden = !active
    page.classList.toggle('active', active)
  })
  for (const panel of document.querySelectorAll('#writing .studio-panel')) {
    panel.classList.toggle('active', panel.id === writingTab)
  }
  for (const button of document.querySelectorAll('.workspace-tab, .studio-tab')) {
    const active = button.dataset.workspace ? button.dataset.workspace === workspace : button.dataset.tab === writingTab
    button.classList.toggle('active', active)
    button.setAttribute('aria-pressed', String(active))
  }
  const artistSlot = workspace === 'practice' ? $('#practiceArtist') : $('#generatorArtist')
  if ($('#studioPerformer').parentElement !== artistSlot) artistSlot.append($('#studioPerformer'))
  if (workspace === 'practice') window.dispatchEvent(new Event('practice-enter'))
  window.dispatchEvent(new CustomEvent('studio-workspace', { detail: workspace }))
  document.querySelector('.workspace-nav').scrollIntoView({
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    block: 'start',
  })
}
let selected = 60,
  remaining = 60,
  timer = null,
  running = false
function closePracticeOptions(button) {
  const options = button.closest('details')
  options.open = false
  options.querySelector('summary').focus({ preventScroll: true })
}
function selectTimer(s) {
  selected = remaining = s
  $('#timerLength').textContent = s < 60 ? s + ' sec' : s % 60 === 0 ? s / 60 + ' min' : fmt(s)
  updateTimer()
  document.querySelectorAll('.preset').forEach((b) => {
    const active = +b.dataset.seconds === s
    b.classList.toggle('active', active)
    b.setAttribute('aria-pressed', String(active))
  })
}
function updateTimer() {
  const light = $('#timerLight')
  $('#timerDisplay').textContent = fmt(Math.max(0, remaining))
  const ratio = remaining / selected
  light.className = 'timer-light ' + (remaining <= 10 ? 'red' : ratio <= 0.25 ? 'yellow' : 'green')
  $('#timerMessage').textContent =
    remaining <= 0
      ? 'TIME! Finish strong.'
      : remaining <= 10
        ? 'The light is red—land the closer!'
        : ratio <= 0.25
          ? 'Wrap it up. Bring it home.'
          : 'Plenty of time. Find your rhythm.'
  $('#practiceState').textContent = running ? 'Live' : remaining <= 0 ? 'Time' : 'Ready'
}
function startTimer() {
  if (running) return
  if (remaining <= 0) remaining = selected
  running = true
  updateTimer()
  timer = setInterval(() => {
    remaining--
    updateTimer()
    if (remaining <= 0) {
      clearInterval(timer)
      running = false
      updateTimer()
    }
  }, 1000)
}
function pauseTimer() {
  clearInterval(timer)
  running = false
  updateTimer()
}
function resetTimer() {
  pauseTimer()
  remaining = selected
  updateTimer()
}
function initTimer() {
  ;[30, 60, 120, 180, 300, 600, 900, 1800, 2700, 3600].forEach((s) => {
    const b = document.createElement('button')
    b.className = 'preset'
    b.dataset.seconds = s
    b.setAttribute('aria-label', s < 60 ? s + ' seconds' : s === 60 ? '1 minute' : s / 60 + ' minutes')
    b.textContent = s < 60 ? `${s}s` : `${s / 60}m`
    b.onclick = () => {
      pauseTimer()
      selectTimer(s)
      closePracticeOptions(b)
    }
    $('#timerPresets').appendChild(b)
  })
  selectTimer(60)
}
$('#nextButton').onclick = () => showJoke($('#modeSelect').value)
function toggleJokeFavorite(joke) {
  if (!joke) return
  const next = favorites.some((x) => x.text === joke.text)
    ? favorites.filter((x) => x.text !== joke.text)
    : [joke, ...favorites]
  if (!store('laughrina-favorites', next)) return
  favorites = next
  renderFavorites()
  updateFavorite()
}
$('#favoriteButton').onclick = () => toggleJokeFavorite(toolboxJoke)
$('#roastSave').onclick = () => toggleJokeFavorite(lastRoast)
$('#clearFavorites').onclick = () => {
  if (!favorites.length) return notifyStudio('There are no saved laughs to clear.')
  confirmAction(
    'Clear saved laughs?',
    'This removes all favorites in this browser.',
    () => {
      favorites = []
      store('laughrina-favorites', favorites)
      renderFavorites()
      updateFavorite()
    },
    'Clear all',
  )
}
function pickRoast(pool, previous) {
  const choices = pool.filter(text => text !== previous)
  return rand(choices.length ? choices : pool)
}
function showRoast(text, heat) {
  lastRoast = currentJoke = { text, tag: 'gentle fire', mode: 'Gentle Fire' }
  $('#roastHeatLabel').textContent = ['Warm tease', 'Crispy', 'Truth glitter'][Number(heat) - 1]
  $('#roastText').textContent = text
  updateFavorite()
}
$('#roastButton').onclick = () => {
  const heat = $('#roastSlider').value
  showRoast(pickRoast(roasts[heat], lastRoast?.text), heat)
}
$('#saveIdea').onclick = saveJoke
$('#clearIdeaForm').onclick = clearIdeaForm
$('#saveSet').onclick = () => {
  if (!workingSet.length) return notifyStudio('Add at least one joke from your Joke Garden.')
  sets.unshift({
    name: $('#setName').value.trim() || 'Untitled set',
    target: +$('#targetLength').value,
    items: [...workingSet],
  })
  store('laughrina-sets', sets)
  renderSets()
}
$('#startTimer').onclick = startTimer
$('#pauseTimer').onclick = pauseTimer
$('#resetTimer').onclick = resetTimer
document.querySelectorAll('.workspace-tab, .studio-tab').forEach((b) => (b.onclick = () => switchTab(b.dataset.workspace || b.dataset.tab)))
document.querySelectorAll('#ratingButtons button').forEach(
  (b) =>
    (b.onclick = () => {
      markRating(b.textContent)
      closePracticeOptions(b)
    }),
)
$('#themeButton').onclick = () => {
  document.body.classList.toggle('light')
  writeTheme(document.body.classList.contains('light') ? 'light' : 'dark')
  $('#themeButton').textContent = document.body.classList.contains('light') ? '☀' : '☾'
}
if (readTheme() === 'light') document.body.classList.add('light')
Object.assign(modes, comedyWorkshopModes())
renderControls()
renderFavorites()
renderIdeas()
renderWorkingSet()
renderSets()
initTimer()
showJoke()
