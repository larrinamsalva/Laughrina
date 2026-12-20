import { useDJName } from './dj.js'
import { names, mascots, paints, scenes, poses, random, pick, range, defaultDJ } from './data.js'
import {
  ui,
  db,
  btn,
  select,
  stage,
  save,
  redraw,
  panel,
  win,
  go,
  toast,
  dialog,
  closeDialog,
  esc,
  download,
  $,
  ask,
} from './ui.js'
import { sound, unlock, syncAudio } from './audio.js'
import { openAvatar, editActor } from './avatar.js'
import { quiz } from './quiz.js'
const themes = [
  ['DJ', 'Pickle|Boogie|Disco|Remix|Bass'],
  ['Ninja', 'Sneezekick|Sockshadow|Burrito|Moonflip|Muffin'],
  ['Professor', 'Cheddar|Gouda|Brie|Mozzarella|Parmesan'],
  ['The', 'Party Wagon|Boogie Bus|Snack Shuttle|Meatball Express|Wiggle Van'],
  ['Captain', 'Thunderpants|Super Sock|Wonder Muffin|Waffle Shield|Zoom Boots'],
  ['The', 'Elbow|Nacho Champ|Laundry Slam|Suplex|Belly Flop'],
  ['The', 'Banjo Bunch|Boots|Biscuit Boys|Cowbells|Porch Pickers'],
  ['Zorb', 'Blipton|Goobloon|Mars McGee|Orbitron|Zigzap'],
  ['Kid', 'Sundown|Dustboots|Spurs|Tumbleweed|Bandana'],
  ['Team', 'Shuffle|Bounce|Moonwalkers|Spinners|Shakers'],
  ['Turbo', 'Speedster|Slipstream|Roadster|Pitstop|Burnout'],
  ['Sir', 'Wagglepaws|Fluffball|Whiskers|Zoomie|Droolington'],
  ['Admiral', 'Pegleg|Barnacle|Salty Socks|Sea Biscuit|Plankwalker'],
  ['Bot', 'Beep Boop|Sparkplug|Byte|Whirr|Circuit'],
  ['Chef', 'Surprise|Casserole|Soup|Sundae|Bites'],
]
const adj =
  'Groovy Bouncy Cheeky Dizzy Electric Funky Goofy Happy Icy Jumpy Kickin Lucky Mighty Nifty Oinky Puffy Quirky Rowdy Silly Twirly Upside-down Velvet Wiggly X‑treme Yodeling Zippy'.split(
    ' ',
  )
const suffix = 'Pop Pancake Wiggle McGee Boom Doodle Jelly Socks Twinkle Bubbles Crunch Sprinkles'.split(' ')
const months = 'January February March April May June July August September October November December'.split(' ')
const colors = ['Blue', 'Gold', 'Purple', 'Pink', 'Green', 'Rainbow'],
  moods = ['Sleepy', 'Giggly', 'Grumpy', 'Sassy', 'Wild', 'Chill'],
  food = ['Taco', 'Fries', 'Pickle', 'Waffle', 'Nacho', 'Pizza', 'Peach', 'Bagel']
const opts = [
  ['First letter', Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ')],
  ['Middle letter', Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ')],
  ['Month', months],
  ['Color', colors],
  ['Mood', moods],
  ['Food', food],
]
const jokes = [
  ['Why did the pickle wear headphones?', 'It was in a real jam.'],
  ['What did the shy toaster say on stage?', 'I’m just here to warm up the crowd.'],
  ['Why did the socks form a rock band?', 'They kept losing their sole mates.'],
  ['Why was the party bus late?', 'It stopped at every beat.'],
  ['How does a burrito say good night?', 'That’s a wrap!'],
  ['What does the moon order for lunch?', 'A little launch meat.'],
]
const guesses = [
  ['I have keys but no locks. Play me to start a singalong.', 'A piano', 'A map', 'A bell', 'My keys make music.'],
  ['I have hands and a face, but never clap.', 'A clock', 'A glove', 'A statue of a foot', 'My hands show time.'],
  ['I get wetter as I dry you.', 'A towel', 'A sunny day', 'A hair dryer', 'I soak up water.'],
  [
    'I carry my home and leave a shiny trail.',
    'A snail',
    'A bird',
    'A crab in a tank',
    'I glide on a single foot.',
  ],
]
const punchlines = [
  [
    'What is a cheese DJ’s favorite track?',
    'The grate-est hits!',
    'A silent sandwich',
    'The long way home',
    'A cheese grater shreds cheese.',
  ],
  [
    'What did the pancake shout on the trampoline?',
    'Flip me again!',
    'Hold the lettuce!',
    'I lost my hat!',
    'A cook flips pancakes.',
  ],
  [
    'Why did the banana get stage fright?',
    'It slipped up at rehearsal!',
    'It had piano lessons.',
    'It liked hats.',
    'Think about a banana peel.',
  ],
  ['How did the socks leave the theater?', 'In pairs!', 'With wings!', 'On a pickle!', 'Two socks make a set.'],
]
let choices = Array(6).fill(0),
  j = 0,
  show = false,
  story = '',
  dance = [],
  index = 0,
  wheel = 0,
  spin = 0,
  slip = false,
  lastSound = ''
const moves = ['Dance', 'Jump', 'Wave', 'Freeze']
const soundLabels = ['Boing!', 'Raspberry', 'Giggle', 'Chirps', 'Slide whistle', 'Ta-da!']
const preferred = [0, 1, 2, 3, 7, 4, 5, 1, 7, 2, 6, 7, 7, 5, 1]
function makeName(all) {
  delete db.actor.snapshot
  const a = db.actor,
    t = themes[a.style]
  const [x, y, z, c, m, f] = choices.map((n, i) => (all || !n ? random(opts[i][1].length) : n - 1))
  const extra = [
    !all && choices[3] ? colors[c] : '',
    !all && choices[4] ? moods[m] : '',
    !all && choices[5] ? food[f] : '',
  ]
  a.name = [t[0], adj[x], ...extra, t[1].split('|')[y % 5], suffix[z]].filter(Boolean).join(' ')
  if (a.style === 0) db.lastDJ = a.name
  win('name' + a.style)
  redraw()
}
const caption = (a) => `My ${names[a.style]} name is ${a.name}! What’s yours? ✨ #LaughrinasGiggleVerse`
function keep(key) {
  const a = { ...db.actor },
    list = db[key]
  if (key === 'posters') {
    const c = $('#scene')
    if (!c.dataset.ready) return toast('Your character is loading. Try again in a moment.')
    a.snapshot = JSON.parse(c.dataset.snapshot)
  } else delete a.snapshot
  if (!list.some((v) => JSON.stringify(v) === JSON.stringify(a))) list.unshift(a)
  if (list.length > 500) list.pop()
  if (save()) {
    win(key)
    toast('Saved in My creations on this device.')
  }
}
function wrap(ctx, text, width) {
  const lines = ['']
  for (const word of text.split(' ')) {
    const test = (lines.at(-1) + ' ' + word).trim()
    if (ctx.measureText(test).width > width && lines.at(-1)) lines.push(word)
    else lines[lines.length - 1] = test
  }
  return lines
}
export async function poster(action) {
  const a = { ...db.actor }
  const scene = $('#scene')
  if (!scene.dataset.ready) return toast('The character is still loading. Try again in a moment.')
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1080
  const c = canvas.getContext('2d'),
    gradient = c.createLinearGradient(0, 0, 580, 1120)
  const colors = [
    ['#210257', '#ae19d8'],
    ['#b43270', '#ff8439'],
    ['#005267', '#08a673'],
    ['#051252', '#6840d4'],
  ][a.bg]
  gradient.addColorStop(0, colors[0])
  gradient.addColorStop(1, colors[1])
  c.fillStyle = gradient
  c.fillRect(0, 0, 1080, 1080)
  for (let i = 0; i < 100; i++) {
    c.fillStyle = ['#ffffff66', '#ffc430aa', '#65e8ff99'][i % 3]
    c.beginPath()
    c.arc(42 + ((i * 241) % 1000), 34 + ((i * 174) % 1000), 2 + (i % 6), 0, Math.PI * 2)
    c.fill()
  }
  c.lineWidth = 10
  c.strokeStyle = '#ffffff80'
  c.beginPath()
  c.roundRect(25, 25, 1030, 1030, 52)
  c.stroke()
  c.textAlign = 'center'
  c.fillStyle = '#fff'
  c.font = '900 42px Nunito'
  c.fillText('MY ' + names[a.style].toUpperCase() + ' NAME', 540, 105, 940)
  c.drawImage(scene, 120, 100, 840, 650)
  await document.fonts.ready
  let lines
  for (let size = 94; size >= 44; size -= 2) {
    c.font = size + 'px Lilita'
    lines = wrap(c, a.name, 948)
    if (lines.length <= 2) break
  }
  c.fillStyle = '#ffed66'
  c.strokeStyle = '#4a165c'
  c.lineWidth = 12
  c.lineJoin = 'round'
  lines.forEach((l, i) => {
    const y = (lines.length === 1 ? 855 : 810) + i * 95
    c.strokeText(l, 540, y, 960)
    c.fillText(l, 540, y, 960)
  })
  c.fillStyle = '#fff'
  c.font = '900 34px Nunito'
  c.fillText('LAUGHRINA’S GIGGLEVERSE   ★   LEARN, LAUGH, CREATE & CARE', 540, 1001, 932)
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) return toast('The image could not be made on this device.')
  const file = new File([blob], 'giggleverse-poster.png', { type: 'image/png' })
  const canShare = !!navigator.canShare?.({ files: [file] })
  if (action === 'download') {
    download(blob, file.name)
    win('download')
    return
  }
  if (action === 'share' && canShare) {
    try {
      await navigator.share({ files: [file], text: caption(a) })
      return
    } catch (e) {
      if (e.name === 'AbortError') return
    }
  }
  const url = URL.createObjectURL(blob)
  dialog(
    'Your poster',
    () =>
      `<img class="result" src="${url}" alt="${esc(a.name)}">${action === 'share' ? '<p>File sharing isn’t available here. Download the image, then share it from Photos or Files.</p>' : ''}<div class="row">${btn('Download image', () => download(blob, file.name), 'Download', 'gold')}${btn('Copy caption', copyCaption, 'Copy')}${btn('Done', closeDialog, 'Check')}</div>`,
  )
  $('#modal').addEventListener('close', () => URL.revokeObjectURL(url), { once: true })
}
async function copyCaption() {
  const str = caption(db.actor)
  try {
    await navigator.clipboard.writeText(str)
    toast('Caption copied.')
    if ($('#copyStatus')) $('#copyStatus').textContent = 'Caption copied. You can also select the text below.'
  } catch {
    dialog(
      'Copy your caption',
      () => `<p>Select the text and choose Copy.</p><textarea readonly>${esc(str)}</textarea>`,
    )
    $('#modal textarea').select()
  }
}
function character(pose) {
  const a = db.actor
  return (
    stage(
      {
        model: a.model,
        paint: a.paint,
        bg: a.bg,
        avatar: a.avatar,
        snapshot: ui.part === 2 ? a.snapshot : null,
        pose: pose ?? a.pose,
        mode: 'actor',
      },
      a.avatar ? 'My avatar' : mascots[a.model],
    ) + `<h3 class="funname">${esc(a.name)}</h3>`
  )
}
export function swatches(at, fn) {
  return `<div class="swatches">${paints.map((c, i) => btn(at === i ? '✓' : '', () => fn(i), '', 'swatch', `style="--paint:${c}" aria-label="${['Lime', 'Peach', 'Gold', 'Orange', 'Amber', 'Violet', 'Sky', 'Pink', 'Red', 'Blue'][i]}" aria-pressed="${at === i}"`)).join('')}</div>`
}
function setActor(key, n) {
  delete db.actor.snapshot
  db.actor[key] = n
  save()
  redraw()
}
function dressUp(a) {
  return btn(
    a.avatar ? 'Edit my avatar' : 'Make your own character',
    a.avatar ? editActor : openAvatar,
    'UserRound',
    'primary',
  )
}
export function factory(p) {
  const a = db.actor
  if (p === 0)
    return panel(
      'What’s your funny name?',
      'Pick a game. Choose any pretend letters or favorites, or let the dice decide.',
      character() +
        (a.style === 0
          ? btn('Use on home page', () => useDJName(a.name), 'House', 'primary dj-send')
          : ''),
      select('Name game', names, a.style, (i) => {
        a.style = i
        a.model = preferred[i]
        a.paint = a.model
        makeName(false)
      }) +
        `<div class="fields">${opts.map(([name, items], i) => select(name, ['Surprise me', ...items], choices[i], (n) => (choices[i] = n))).join('')}</div>
  <div class="row">${btn('Make my name', () => makeName(false), 'Sparkles', 'gold')}${btn('Random name', () => makeName(true), 'Dices')}</div>
  <div class="row">${dressUp(a)}${btn('Customize', () => go(0, 1), 'Palette')}${btn('Make a poster', () => go(0, 2), 'Images', 'primary')}</div>`,
      'Try a different month to change the last word. No real names or birthdays needed.',
    )
  if (p === 1)
    return panel(
      'Character studio',
      'Pick a friend and a look. Drag the scene to turn your character.',
      character(),
      dressUp(a) +
        select(
          'Mascot',
          a.avatar ? [...mascots, 'My avatar'] : mascots,
          a.avatar ? mascots.length : a.model,
          (i) => {
            if (i === mascots.length) return
            delete a.avatar
            a.paint = i
            setActor('model', i)
          },
        ) +
        (a.avatar ? '' : '<strong>Body color</strong>' + swatches(a.paint, (i) => setActor('paint', i))) +
        select('Pose', poses, a.pose, (i) => setActor('pose', i)) +
        select('Backdrop', scenes, a.bg, (i) => setActor('bg', i)) +
        `<div class="row">${btn('Save character', () => keep('characters'), 'Save', 'gold')}${btn('Make a poster', () => go(0, 2), 'Images')}</div>`,
    )
  if (p === 2)
    return panel(
      'Funny poster maker',
      'Preview the square image. Save a copy here, download it or choose where to share.',
      character(),
      `<p id="copyStatus" class="notice" role="status"></p><label>Caption · Select to copy manually<textarea readonly>${esc(caption(a))}</textarea></label><div class="row">${btn('Preview poster', () => poster('preview'), 'Eye', 'primary')}${btn('Save image', () => keep('posters'), 'Save')}${btn('Download image', () => poster('download'), 'Download', 'gold')}${btn('Copy caption', copyCaption, 'Copy')}${btn('Share', () => poster('share'), 'Share2')}${btn('Edit character', a.avatar ? editActor : () => go(0, 1), 'Palette')}</div><p class="muted">Saved designs reopen in My creations. Nothing is posted automatically.</p>`,
    )
  if (p === 3)
    return panel(
      'Joke machine',
      'Say the question out loud. Give everyone a guess before the big reveal.',
      character(show ? 1 : 2),
      `<h3>${jokes[j][0]}</h3>${
        show
          ? `<p class="answer">${jokes[j][1]}</p>` +
            btn(
              'Next joke',
              () => {
                show = false
                j = (j + 1) % jokes.length
                redraw()
              },
              'Smile',
              'gold',
            )
          : btn(
              'Reveal punchline',
              () => {
                show = true
                win('jokes')
                redraw()
              },
              'Sparkles',
              'gold',
            )
      }`,
    )
  if (p === 4)
    return panel(
      'Silly story generator',
      'Use your funny name as the star. Read the story in your silliest voice.',
      character(),
      `<h3>${esc(story || 'Where will your character end up?')}</h3>` +
        btn(
          'Make a story',
          () => {
            story = `${a.name} ${pick(['tiptoed into', 'flew a waffle to', 'roller-skated into'])} ${pick(['the world’s quietest library', 'a disco on the moon', 'a bathtub full of spaghetti', 'a fancy penguin party'])} carrying ${pick(['a suitcase of sneezes', 'an invisible tuba', 'two left shoes', 'a sleepy volcano'])}. ${pick(['Suddenly the floor shouted, “Who tickled my toes?”', 'A tiny potato called, “Cut! Let’s try that again with more gravy!”', 'The whole place started to wiggle. Even the furniture got a standing ovation.', 'By lunchtime, everyone was speaking fluent banana.'])}`
            win('story')
            redraw()
          },
          'Dices',
          'gold',
        ),
    )
  if (p === 5)
    return panel(
      'Funny soundboard',
      'Tap a pad to hear it. These pads turn sound effects on. Adjust the volume at the top.',
      character(),
      '<div class="fields">' +
        soundLabels
          .map((s, i) =>
            btn(
              s,
              () => {
                db.settings.effects = true
                if (!db.settings.sv) db.settings.sv = 42
                if (!unlock()) return toast('Audio unavailable here.')
                syncAudio(db.settings)
                if (!db.stars.includes('0-sound')) win('sound')
                sound(i + 2)
                lastSound = s
                redraw()
              },
              'Music',
              'bright sound-pad' + (lastSound === s && db.settings.effects ? ' last-pad' : ''),
            ),
          )
          .join('') +
        '</div>' +
        `<p class="sound-feedback" role="status">${!db.settings.effects ? 'Effects stopped.' : lastSound ? 'Last sound: ' + esc(lastSound) : 'Choose a sound.'}</p>` +
        btn(
          'Stop effects',
          () => {
            db.settings.effects = false
            lastSound = ''
            save()
            syncAudio(db.settings)
            redraw()
          },
          'VolumeX',
        ),
    )
  if (p === 6 || p === 7)
    return quiz(
      p === 6 ? 'guess' : 'punch',
      p === 6 ? guesses : punchlines,
      p === 6 ? 'Guess who' : 'Pick the punchline',
      () => character(2),
    )
  if (p === 8) {
    if (!dance.length) dance = range(4).map(() => random(4))
    return panel(
      'Copy the dance',
      'Press the moves in order, then try them on your feet if you have room.',
      character(dance[index] ?? 0),
      `<div class="row">${dance.map((m, i) => `<span class="token ${i === index ? 'current' : ''}">${i < index ? '✓ ' : ''}${moves[m]}</span>`).join('')}</div>${
        index === 4
          ? '<h3>Great groove!</h3>' +
            btn(
              'Play again',
              () => {
                dance = []
                index = 0
                redraw()
              },
              'Play',
              'gold',
            )
          : `<div class="fields">${moves
              .map((v, i) =>
                btn(
                  v,
                  () => {
                    slip = dance[index] !== i
                    if (!slip && ++index === 4) win('dance')
                    redraw()
                  },
                  'Music',
                ),
              )
              .join(
                '',
              )}</div><p>${slip ? 'Almost! Look at the highlighted move.' : 'Move ' + (index + 1) + ' of 4'}</p>`
      }`,
    )
  }
  const challenges = [
    'Sing like a robot',
    'Walk like a penguin',
    'Roar like a mouse',
    'Invent a sandwich dance',
    'Make a fish face',
    'Giggle like a pirate',
  ]
  return panel(
    'Random comedy wheel',
    'Spin, then try the challenge with a friend or on your own.',
    `<div class="wheelbox"><div class="wheel${db.settings.quiet ? ' still-wheel' : ''}" style="--angle:${wheel * 60}deg">${['🤖', '🐧', '🐭', '🥪', '🐟', '🏴‍☠️'].map((s, i) => `<span style="--n:${i}">${s}</span>`).join('')}</div></div>`,
    `<h3 id="challenge" aria-live="polite">${spin ? challenges[wheel] : 'What will you get?'}</h3>` +
      btn(
        'Spin the wheel',
        (e, b) => {
          const next = random(6)
          const el = $('.wheel')
          el.style.transform = `rotate(${1080 - next * 60}deg)`
          wheel = next
          spin++
          b.disabled = true
          $('#challenge').textContent = 'Spinning…'
          const id = setTimeout(
            () => {
              win('wheel')
              redraw()
            },
            db.settings.quiet ? 30 : 1400,
          )
          ui.clean.push(() => clearTimeout(id))
        },
        'RefreshCw',
        'gold',
      ),
  )
}
export function resetFactory() {
  j = index = spin = wheel = 0
  show = slip = false
  lastSound = ''
  story = ''
  dance = []
  choices.fill(0)
  if (ui.part < 3)
    ask(
      'Start a new character?',
      'Your saved posters and characters will stay in My creations.',
      () => {
        delete db.actor.snapshot
        delete db.actor.avatar
        Object.assign(db.actor, { model: 0, paint: 0, pose: 0, bg: 0, style: 0, name: defaultDJ })
        save()
        redraw()
      },
      'Restart',
    )
  else redraw()
}
export function actorGallery() {
  return ['characters', 'posters']
    .map(
      (k) =>
        `<h3>${k === 'posters' ? 'Posters' : 'Characters'} (${db[k].length})</h3>${db[k]
          .map(
            (a, i) =>
              `<div class="row shelf">${btn(
                esc(a.name),
                () => {
                  db.actor = { ...a }
                  save()
                  go(0, k === 'posters' ? 2 : 1)
                },
                'FolderOpen',
                'grow',
              )}${btn(
                'Delete',
                () =>
                  ask(
                    'Remove this copy?',
                    a.name,
                    () => {
                      db[k].splice(i, 1)
                      save()
                      redraw()
                    },
                    'Delete',
                  ),
                'Trash2',
                'compact',
              )}</div>`,
          )
          .join('')}`,
    )
    .join('')
}
