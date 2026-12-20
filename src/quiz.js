import { ui, db, btn, select, win, redraw, go, save, panel, esc, stage, toast } from './ui.js'
import { range, random } from './data.js'
import { sound } from './audio.js'
function question(at, correct = []) {
  const order = range(3)
  for (let n = 2; n > 0; n--) {
    const k = random(n + 1)
    ;[order[n], order[k]] = [order[k], order[n]]
  }
  return { at, order, tried: [], done: false, correct }
}
export function restartQuiz() {
  if (ui.quizKey) {
    delete db.quiz[ui.quizKey]
    save()
    redraw()
  }
}
export function quiz(key, qs, title, art, labels = null, next = null) {
  ui.quizKey = key
  if (!db.quiz[key] || db.quiz[key].at >= qs.length) db.quiz[key] = question(0)
  const q = db.quiz[key],
    i = q.at,
    [prompt, , , , why] = qs[i]
  const answered = q.tried.includes(0)
  const move = (at) => {
    db.quiz[key] = question(at, q.correct)
    save()
    redraw()
  }
  if (q.done)
    return panel(
      'Round complete!',
      `You solved ${q.correct.length} of ${qs.length}. Replay any time to practice the others.`,
      art(i),
      `<h3>${title}</h3><progress value="${q.correct.length}" max="${qs.length}"></progress><div class="row">${btn('Play again', restartQuiz, 'RotateCcw', 'gold')}${next ? btn('Next level', next, 'Play', 'primary') : btn('Choose a world', () => go(-1), 'Orbit')}</div>`,
    )
  const answer = (n) => {
    if (q.tried.includes(n) || answered) return
    q.tried.push(n)
    if (n === 0) {
      if (!q.correct.includes(i)) q.correct.push(i)
      const fresh = !db.stars.includes(ui.world + '-' + key + i)
      if (fresh && key === 'kind') db.coins += 2
      win(key + i, key === 'kind' ? 'Two kindness coins and a star!' : 'You earned a star!')
    } else {
      save()
      sound(2)
    }
    redraw()
  }
  const jump = labels ? select('Choose a topic', labels, i, move) : ''
  const advance = () => {
    if (i === qs.length - 1) {
      q.done = true
      save()
      redraw()
    } else move(i + 1)
  }
  return panel(
    title,
    'Pick an answer. You can try again or move on whenever you like.',
    art(i),
    jump +
      `<div class="row between muted"><span>Question ${i + 1} of ${qs.length}</span><span>${q.correct.length} solved</span></div><progress value="${i + 1}" max="${qs.length}"></progress><h3>${esc(prompt)}</h3>
 <div class="choices">${q.order.map((n) => btn(esc(qs[i][n + 1]), () => answer(n), q.tried.includes(n) && !n ? 'Check' : '', q.tried.includes(n) ? (n ? 'miss' : 'right') : '', answered || q.tried.includes(n) ? 'disabled' : '')).join('')}</div>
 <div class="feedback" role="status">${answered ? 'Nice work! ' + esc(why) : q.tried.length ? 'Try another idea. ' + esc(why) : ''}</div>
 <div class="row">${i ? btn('Previous question', () => move(i - 1), '', 'compact') : ''}${btn(i === qs.length - 1 ? 'Finish round' : 'Next question', advance, 'Play', 'gold')}</div>`,
    why,
  )
}
const kindness = [
  [
    'A neighbor is carrying grocery bags. How can you help?',
    'Ask if they’d like a hand',
    'Take a bag without asking',
    'Rush past them',
    'Asking first gives your neighbor a choice.',
  ],
  [
    'A new student looks lost. What could you say?',
    'Hi! Want me to show you around?',
    'Find your own way.',
    'Everyone knows that!',
    'A friendly hello makes new places easier.',
  ],
  [
    'One child is watching your game alone. What can you try?',
    'Invite them and explain the rules',
    'Make the circle smaller',
    'Choose teams without them',
    'An invitation lets them decide whether to join.',
  ],
  [
    'A clean paper cup blew into the park. You’re with a grown-up.',
    'Ask to put it in the right bin',
    'Kick it into the creek',
    'Hide it under flowers',
    'Keep parks clean. Leave sharp or unknown things for adults.',
  ],
  [
    'The town wants a flower patch. What should the team do first?',
    'Ask where it is okay to plant',
    'Dig up a neighbor’s roses',
    'Block the path with pots',
    'Check with the person caring for the space.',
  ],
  [
    'Two friends disagree about the rules. What helps?',
    'Listen to both, then agree together',
    'Give the louder one the win',
    'End the friendship',
    'Each friend deserves a turn to explain.',
  ],
  [
    'You find a backpack at school. What now?',
    'Bring it to the school office',
    'Keep it for a week',
    'Look through the pockets',
    'Lost and found protects privacy.',
  ],
  [
    'You both want the same swing. What’s fair?',
    'Set a timer and trade turns',
    'Keep it until lunch',
    'Push in front',
    'Agree together on a short turn for each person.',
  ],
  [
    'An unfamiliar dog looks lost. What is a kind step?',
    'Stay back and tell a trusted adult',
    'Chase it',
    'Give it your snack',
    'A grown-up can contact a shelter safely.',
  ],
  [
    'A friend holds the door. What could you say?',
    'Thank you!',
    'Hurry up!',
    'Do that every day.',
    'A small thank-you shows you noticed.',
  ],
]
const town = ['Daisy beds', 'Rose garden', 'Heart sign', 'Lanterns', 'Rainbow', 'Balloons']
let newDecoration = -1
export function kingdom(p) {
  const art = () => {
    const added = newDecoration
    newDecoration = -1
    return stage({ mode: 'town', bg: 1, items: db.town, newDecoration: added }, 'Your fairytale kindness castle and garden') +
      `<h3 class="funname">${db.coins} kindness coins</h3><p>${db.town.length} of 6 decorations collected</p>`
  }
  if (!p)
    return quiz(
      'kind',
      kindness,
      'Kind choices',
      art,
      [
        'Help a neighbor',
        'Welcome a student',
        'Include someone',
        'Pick up litter',
        'Plant flowers',
        'Disagreements',
        'Lost belongings',
        'Take turns',
        'Help animals',
        'Good manners',
      ],
      () => go(1, 1),
    )
  return panel(
    'My kingdom',
    'Earn two coins for each new kind choice. Spend two to add a permanent decoration.',
    art(),
    `<div class="fields">${town
      .map((s, i) =>
        btn(
          s + (db.town.includes(i) ? ' ✓' : ' · 2'),
          () => {
            if (db.coins < 2) return toast('Try another Kind choice to earn coins.')
            if (db.town.includes(i)) return
            db.town.push(i)
            newDecoration = i
            db.coins -= 2
            win('town' + i)
            redraw()
          },
          '',
          '',
          db.town.includes(i) ? 'disabled' : '',
        ),
      )
      .join('')}</div>` + btn('Earn coins', () => go(1, 0), 'Heart', 'gold'),
  )
}
