import {
  db,
  ui,
  btn,
  stage,
  select,
  esc,
  redraw,
  go,
  ask,
  save,
  win,
  toast,
  panel,
  download,
  bind,
  $,
} from './ui.js'
import { animals, ornaments } from './data.js'
const pets = ['Mochi', 'Pippin', 'Clover', 'Skye', 'Pebble', 'Squeak']
const diets = [
  'puppy food',
  'kitten food',
  'hay and appropriate greens',
  'food suited to this bird',
  'food suited to this tortoise',
  'hamster food',
]
const homes = [
  'A family ready for walks, training and daily play',
  'A quiet indoor space with a scratching post and a litter tray',
  'A roomy bunny-proof space with hay and hiding places',
  'A secure space for flight, perches and bird-safe toys',
  'A species-appropriate enclosure with the right warmth and lighting',
  'A secure enclosure with deep bedding for burrowing',
]
const tips = [
  'Puppies need kind, patient training.',
  'Kittens need safe places to climb and scratch.',
  'Rabbits like space to hop and hide.',
  'Birds need room to spread their wings.',
  'Different tortoises have different habitat needs.',
  'Hamsters like to dig and hide.',
]
const games = ['Roll a ball', 'Wave a wand toy', 'Hide a toy', 'Play a tune', 'Explore a tunnel', 'Explore a maze']
const decor = ['Toy ball', 'Flower', 'Soft mat', 'Heart flags']
let pet = 0,
  reaction = '',
  liked = false,
  petAction = '',
  wrong = -1,
  kind = 0,
  draft = '',
  card = 'One kind word can change a whole day.',
  scheme = 0
function switchPet(i) {
  pet = i
  reaction = ''
  liked = false
  petAction = ''
  wrong = -1
  redraw()
}
export function paws(p) {
  const h = db.habitats[pet],
    name = pets[pet],
    label = name + ' the ' + animals[pet].toLowerCase(),
    m = h.care.length
  const chooser = select(
    'Choose a friend',
    animals.map((v, i) => pets[i] + ' · ' + v),
    pet,
    switchPet,
  )
  const art =
    stage({ mode: 'pet', pet, items: h.decor, bg: 2, react: liked, action: petAction }, label) +
    `<h3>${label}</h3><p>${tips[pet]}</p>`
  // One care action creates one brief reaction, not a permanent jump loop.
  liked = false
  petAction = ''
  const next = btn('Next animal', () => switchPet((pet + 1) % 6), 'PawPrint')
  if (p === 0) {
    const care = ['Feed', 'Fresh water', 'Clean home', pet < 3 ? 'Brush gently' : 'Care check', games[pet]]
    const comments = [
      name + ' enjoyed ' + diets[pet] + '.',
      'Fresh, clean water is ready.',
      'All tidy. Wash your hands after helping.',
      pet < 3 ? 'Gentle strokes and breaks keep this cozy.' : 'You checked the habitat with a grown-up.',
      name + ' had fun! Now it’s time for a little rest.',
    ]
    return panel(
      'Daily care',
      'Choose an animal and try each care task. These are virtual pets. Ask a grown-up about real animal care.',
      art,
      chooser +
        `<strong>${m === 5 ? 'All cared for!' : m + ' of 5 care tasks'}</strong><progress max="5" value="${m}"></progress><div class="fields">${care
          .map((s, i) =>
            btn(
              s,
              () => {
                if (!h.care.includes(i)) h.care.push(i)
                reaction = comments[i]
                liked = true
                petAction = ['feed', 'water', 'clean', 'brush', 'play'][i]
                win('pet' + pet + i)
                redraw()
              },
              h.care.includes(i) ? 'Check' : '',
              h.care.includes(i) ? 'right' : '',
            ),
          )
          .join(
            '',
          )}</div><p class="feedback" aria-live="polite">${esc(reaction)}</p><div class="row">${next}${btn('Find a home', () => go(5, 1), 'House', 'gold')}</div>`,
    )
  }
  if (p === 1) {
    const choices = [pet, (pet + 1) % 6, (pet + 3) % 6]
    for (let i = 0; i < (pet + 1) % 3; i++) choices.push(choices.shift())
    return panel(
      'Find a happy home',
      'Which home is best for this friend? Each animal has different needs.',
      art,
      chooser +
        `<div class="choices">${choices
          .map((n) =>
            btn(
              homes[n],
              () => {
                if (n === pet) {
                  h.home = true
                  wrong = -1
                  liked = true
                  petAction = 'home'
                  win('home' + pet)
                } else wrong = n
                redraw()
              },
              h.home && n === pet ? 'Check' : '',
              h.home && n === pet ? 'right' : wrong === n ? 'miss' : '',
              h.home ? 'disabled' : '',
            ),
          )
          .join(
            '',
          )}</div><p class="feedback">${h.home ? name + ' has a match!' : wrong >= 0 ? 'That could suit another friend. ' + tips[pet] : 'Find a space that fits.'}</p><p>${db.habitats.filter((h) => h.home).length} of 6 homes matched</p>` +
        next,
      tips[pet],
    )
  }
  return panel(
    'Habitat decorator',
    'Tap a decoration to add it. Tap it again to put it away. Each animal has its own space.',
    art,
    chooser +
      `<div class="fields">${decor
        .map((s, i) =>
          btn(
            s,
            () => {
              if (h.decor.includes(i)) {
                h.decor = h.decor.filter((n) => n !== i)
                save()
              } else {
                h.decor.push(i)
                win('decor' + pet)
              }
              redraw()
            },
            h.decor.includes(i) ? 'Check' : 'Plus',
            h.decor.includes(i) ? 'active' : '',
          ),
        )
        .join('')}</div>` +
      next,
  )
}
export function resetPaws() {
  const p = ui.part,
    h = db.habitats[pet]
  ask(
    'Restart this activity?',
    'Reset ' + ['care tasks', 'the home match', 'decorations'][p] + ' for ' + pets[pet] + '? Your stars stay.',
    () => {
      if (p === 0) h.care = []
      if (p === 1) h.home = false
      if (p === 2) h.decor = []
      save()
      switchPet(pet)
    },
    'Restart',
  )
}
const defaults = [
  'A little joy for today',
  'You are loved',
  'There is room for you here.',
  'I kept trying and I did it!',
  'For someone who makes me smile',
  'Always in my heart',
  'I made time to listen.',
]
const starters = [
  'A flower for…',
  'Hang a heart for…',
  'Your positive message',
  'What are you proud of?',
  'Who is this flower for?',
  'What would you like to remember?',
  'What kindness did you share?',
]
const cards = [
  'One kind word can change a whole day.',
  'I see how hard you’re trying. I’m proud of you!',
  'There’s room for you here.',
  'Thank you for making my world a little brighter.',
]
const designs = ['Twilight', 'Rose', 'Sunshine']
function drawCard() {
  const canvas = $('#card')
  if (!canvas) return
  const c = canvas.getContext('2d')
  const [bg, ink, accent] = [
    ['#231446', '#fff7ff', '#f8bd37'],
    ['#ffe6f2', '#6d1c54', '#bc3477'],
    ['#fff5c3', '#402568', '#873bbd'],
  ][scheme]
  const wash = c.createLinearGradient(0, 0, 1200, 840)
  wash.addColorStop(0, bg)
  wash.addColorStop(1, ['#39245e', '#fff4f7', '#ffdfaf'][scheme])
  c.fillStyle = wash
  c.fillRect(0, 0, 1200, 840)
  c.strokeStyle = accent
  c.lineWidth = 7
  c.beginPath()
  c.roundRect(23, 23, 1154, 794, 42)
  c.stroke()
  // Small botanical corners leave the entire message area open.
  for (const x of [76,1124]) for (const y of [76,764]) {
    c.save()
    c.translate(x,y)
    c.rotate(x>600?Math.PI/2:0)
    c.fillStyle = accent
    for(let i=0;i<3;i++){
      c.beginPath()
      c.ellipse(Math.sin(i*1.1)*24,Math.cos(i*1.1)*24,9,19,i*1.1,0,Math.PI*2)
      c.fill()
    }
    c.restore()
  }
  c.fillStyle = accent
  c.font = '900 37px Nunito'
  c.textAlign = 'center'
  c.fillText('★   A LITTLE ENCOURAGEMENT   ★', 600, 126)
  const message = card.trim() || cards[0]
  const wrap = (n) => {
    c.font = n + 'px Lilita'
    const lines = ['']
    for (const word of message.split(/\s+/)) {
      const line = lines.at(-1)
      if (c.measureText(line + ' ' + word).width < 1030) lines[lines.length - 1] = (line + ' ' + word).trim()
      else if (c.measureText(word).width < 1030) lines.push(word)
      else {
        for (const ch of word) {
          if (c.measureText(lines.at(-1) + ch).width > 1030) lines.push('')
          lines[lines.length - 1] += ch
        }
      }
    }
    return lines
  }
  let lines,
    n = 83
  do {
    lines = wrap(n)
    if (lines.length * n < 432) break
    n -= 4
  } while (n > 33)
  c.fillStyle = ink
  lines.forEach((v, i) => c.fillText(v, 600, 419 + (i - (lines.length - 1) / 2) * n * 1.13, 1050))
  c.fillStyle = accent
  c.font = '900 35px Nunito'
  c.fillText('♥    THE TREE OF HUMANITY    ♥', 600, 744)
}
function saveCard(print) {
  drawCard()
  const c = $('#card')
  if (print) {
    const img = new Image()
    img.alt = 'Encouragement card'
    img.onload = () => {
      window.print()
      $('#print').replaceChildren()
    }
    $('#print').replaceChildren(img)
    img.src = c.toDataURL()
  } else
    c.toBlob((blob) => {
      if (blob) download(blob, 'encouragement.png')
    })
  win('card')
}
function fromOrnament(item) {
  card = item.note
  go(6, 1)
}
let newOrnament = false
export function tree(p) {
  const art = () => {
    const added = newOrnament
    newOrnament = false
    return stage({ mode: 'tree', items: db.tree, bg: 3, newOrnament: added }, 'Flowering Tree of Humanity with hanging keepsake ornaments') +
      `<h3>${db.tree.length} ornament${db.tree.length === 1 ? '' : 's'}</h3><p>${db.tree.length > 24 ? 'The newest 24 are on display. ' : ''}Your tree stays in this browser. Anyone with access to it can read your messages.</p>`
  }
  if (p === 0)
    return panel(
      'Grow the Tree of Humanity',
      'Choose an ornament. Use the suggested message or write your own without private details.',
      art(),
      select('Ornament', ornaments, kind, (n) => {
        kind = n
        draft = ''
        redraw()
      }) +
        `<label>${starters[kind]}<textarea id="message" maxlength="160" data-input="${bind((e) => (draft = e.target.value))}" placeholder="${esc(defaults[kind])}">${esc(draft)}</textarea></label>` +
        btn(
          'Add to tree',
          () => {
            if (db.tree.length >= 500)
              return toast('Your tree is full. Export a backup before removing old ornaments.')
            db.tree.unshift({ note: $('#message').value.trim() || defaults[kind], type: kind })
            newOrnament = true
            draft = ''
            win('tree' + kind)
            redraw()
          },
          'Heart',
          'gold',
        ) +
        (db.tree.length
          ? `<div class="setting"><strong>Latest · ${ornaments[db.tree[0].type]}</strong><p>${esc(db.tree[0].note)}</p>${btn('Make this a card', () => fromOrnament(db.tree[0]), 'Gift')}</div>`
          : '') +
        btn('View all ornaments', () => go(6, 2), 'Trees'),
    )
  if (p === 1) {
    ui.after.push(() => {
      drawCard()
      document.fonts.ready.then(drawCard)
    })
    return panel(
      'Encouragement cards',
      'Choose a message or write a few words. Preview your card before printing or saving.',
      '<canvas id="card" class="drawing" width="1200" height="840" aria-label="Encouragement card preview"></canvas>',
      select('Suggested messages', ['My own message', ...cards], cards.indexOf(card) + 1, (n) => {
        card = n ? cards[n - 1] : ''
        redraw()
        $('#cardText').focus()
      }) +
        `<label>Card message<textarea id="cardText" maxlength="160" data-input="${bind((e) => {
          card = e.target.value
          drawCard()
        })}">${esc(card)}</textarea></label>` +
        select('Colors', designs, scheme, (n) => {
          scheme = n
          drawCard()
        }) +
        `<div class="row">${btn('Print card', () => saveCard(true), 'Printer', 'gold')}${btn('Download card', () => saveCard(false), 'Download')}</div>`,
    )
  }
  return panel(
    'My ornaments',
    'Read a message, turn it into a card or remove it from this browser.',
    art(),
    btn('New ornament', () => go(6, 0), 'Plus', 'gold') +
      (db.tree.length
        ? db.tree
            .map(
              (item, i) =>
                `<div class="setting"><strong>${ornaments[item.type]}</strong><p class="preserve">${esc(item.note)}</p><div class="row">${btn('Make a card', () => fromOrnament(item), 'Gift')}${btn(
                  'Delete',
                  () =>
                    ask(
                      'Remove ornament?',
                      'This removes the ornament and its message from this browser.',
                      () => {
                        db.tree.splice(i, 1)
                        save()
                        redraw()
                      },
                      'Delete',
                    ),
                  'Trash2',
                )}</div></div>`,
            )
            .join('')
        : '<p>Grow the tree with your first flower or heart.</p>'),
  )
}
export function resetTree() {
  draft = ''
  kind = 0
  scheme = 0
  card = cards[0]
  if (ui.part === 2) go(6, 0)
  else {
    redraw()
    toast('Started fresh. Saved ornaments are safe.')
  }
}
