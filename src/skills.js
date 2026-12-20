import { quiz } from './quiz.js'
import { btn, go, redraw, win, esc, stage } from './ui.js'
import { range } from './data.js'
export const topics = [
  'Grocery shopping',
  'Money & change',
  'Saving & budgeting',
  'Laundry & folding',
  'Cleaning & organizing',
  'Kitchen safety',
  'Meal planning',
  'Recycling',
  'Telling time',
  'Reading calendars',
  'Personal hygiene',
  'Caring for pets',
  'Emergency awareness',
  'Pedestrian safety',
]
export const lessons = [
  [
    [
      'Your list says apples. Which aisle comes first?',
      'Fresh fruit',
      'Cleaning supplies',
      'Bakery',
      'Apples are fruit.',
    ],
    [
      'A peach costs $1. You pay $2. What change comes back?',
      '$1',
      '$2',
      '$3',
      'Take the cost away from the amount you paid.',
    ],
    ['You have $5 and save $2. What can you spend?', '$3', '$5', '$7', 'Set the savings aside first.'],
    [
      'Which clothes belong in the clean drawer?',
      'Dry, folded clothes',
      'Muddy socks',
      'Wet towels',
      'Let clothes dry before putting them away.',
    ],
    [
      'Where should your blocks go after play?',
      'In the toy bin',
      'On the stairs',
      'In a doorway',
      'Leave walking paths clear.',
    ],
    [
      'A grown-up is cooking. Where can you help?',
      'At a table away from the stove',
      'Right by the hot pan',
      'Beside the oven door',
      'Keep at least three feet away from hot cooking areas.',
    ],
    ['Which adds a vegetable to your lunch?', 'Carrots', 'Toast', 'Yogurt', 'Look for a crunchy orange root.'],
    [
      'Your bin accepts clean paper. What fits?',
      'A dry paper bag',
      'A banana peel',
      'A wet tissue',
      'Read the bin label and choose clean, dry paper.',
    ],
    [
      'The little hand points at 3, the big hand at 12. What time is it?',
      '3:00',
      '12:03',
      '3:30',
      'The long hand at 12 means a new hour.',
    ],
    ['Today is Monday. What is tomorrow?', 'Tuesday', 'Sunday', 'Friday', 'Move one day forward.'],
    [
      'Before you sit down to eat, what should you do?',
      'Wash your hands with soap and water',
      'Wipe them on a sleeve',
      'Just shake them',
      'Wash before handling food.',
    ],
    [
      'What belongs in a puppy’s water bowl?',
      'Fresh water',
      'Soda',
      'Candy',
      'Ask an adult to help refill the bowl.',
    ],
    [
      'In the U.S., which number brings help in an immediate emergency?',
      '911',
      'A pretend number',
      'A store number',
      'Call 911 in a real emergency. Never practice with a real call.',
    ],
    [
      'Who should a young child cross a street with?',
      'A trusted grown-up',
      'A toy robot',
      'A puppy alone',
      'Young children need an adult at crossings.',
    ],
  ],
  [
    ['A loaf costs $3 and apples cost $2. What is your total?', '$5', '$6', '$1', 'Add the two prices.'],
    ['You pay $5 for a $3.50 snack. What’s the change?', '$1.50', '$2.50', '50¢', 'Count up from $3.50 to $5.'],
    ['Save $3 a week for four weeks. How much is that?', '$12', '$7', '$9', 'Add four groups of three.'],
    [
      'How can you make a dry T-shirt fit neatly in a drawer?',
      'Lay it flat, fold in the sleeves, fold it in half',
      'Roll it around wet socks',
      'Tie the sleeves together',
      'Line up the edges and smooth each fold.',
    ],
    [
      'You find an unknown cleaning bottle. What do you do?',
      'Leave it alone and tell a grown-up',
      'Sniff it',
      'Try it on a shelf',
      'Let adults handle cleaners.',
    ],
    [
      'How wide should a child-free zone around a stove be?',
      'At least 3 feet',
      'One hand wide',
      'Only a few inches',
      'Give hot surfaces and pans plenty of room.',
    ],
    [
      'Which lunch combines a grain, protein and fruit?',
      'Rice, beans and an orange',
      'Bread, crackers and rice',
      'Apple, berries and pear',
      'Beans bring protein to a rice bowl.',
    ],
    [
      'A bin takes empty cans only. What belongs?',
      'An empty drink can',
      'A paper cup',
      'A plastic bottle',
      'Different bins take different materials.',
    ],
    [
      'The big hand is on 6 and the small hand is halfway from 4 to 5.',
      '4:30',
      '6:04',
      '5:30',
      'Six groups of five minutes make half an hour.',
    ],
    [
      'A trip is 7 days after Wednesday the 8th. When?',
      'Wednesday the 15th',
      'Tuesday the 14th',
      'Thursday the 16th',
      'A full week lands on the same weekday.',
    ],
    [
      'After you play in the dirt, how long should you scrub soapy hands?',
      'At least 20 seconds',
      'One second',
      'Only a quick splash',
      'Try humming a 20-second tune.',
    ],
    [
      'Your dog keeps walking away during a game. What helps?',
      'Pause and give them space',
      'Keep following',
      'Play even louder',
      'Watch for signs your pet needs a break.',
    ],
    [
      'An emergency call-taker asks where help is needed. What do you tell them?',
      'The emergency location',
      'Just a nickname',
      'Your favorite place',
      'Give the address or a clear nearby landmark if you can.',
    ],
    [
      'At a U.S. crosswalk with a grown-up, what should you look for?',
      'Traffic in both directions and a safe walk signal',
      'Only the person ahead',
      'Just your shoe laces',
      'Stop. Look left, right and left again. Keep checking as you cross.',
    ],
  ],
  [
    [
      'A 4-pack costs $6. A 6-pack costs $8. Which costs less per item?',
      'The 6-pack',
      'The 4-pack',
      'They cost the same',
      'Divide the price by the number of items.',
    ],
    [
      'You pay $20 for $12.65 of groceries. What’s the change?',
      '$7.35',
      '$8.35',
      '$7.45',
      'Add 35¢ to reach $13, then $7 to reach $20.',
    ],
    [
      'From $40, set aside $16 for supplies and save 25% of the original $40. What’s left?',
      '$14',
      '$18',
      '$24',
      'One quarter of $40 is $10. Subtract both amounts.',
    ],
    [
      'A shirt’s care tag says “lay flat to dry.” What should you choose?',
      'Reshape it flat on a drying surface',
      'Tumble it on high',
      'Fold it damp into a drawer',
      'A care label helps protect fabric and fit.',
    ],
    [
      'How can you organize a cluttered desk for daily use?',
      'Sort by use, label bins and keep daily tools close',
      'Put everything in one pile',
      'Place heavy things over the edge',
      'Give frequent items an easy-to-reach home.',
    ],
    [
      'An adult is frying lunch when a delivery arrives. What’s safest?',
      'The cook stays with the pan and lets someone else answer',
      'Leave the kitchen for a minute',
      'Let a small child watch the stove',
      'An adult should stay in the kitchen while frying.',
    ],
    [
      'You have rice and beans left to plan around. What adds variety?',
      'Broccoli and fresh pineapple',
      'A second bowl of rice',
      'More of the same beans',
      'Try adding vegetables and fruit to the plan.',
    ],
    [
      'You don’t know if a package is accepted. What helps?',
      'Check local recycling rules with a grown-up',
      'Put it in anyway',
      'Assume every symbol means yes',
      'Collection rules vary by place.',
    ],
    [
      'A movie starts at 2:45 and lasts 80 minutes. When does it end?',
      '4:05',
      '3:25',
      '4:15',
      '15 minutes to 3, then another 65 minutes.',
    ],
    [
      'Rehearsals repeat every 2 weeks from the 3rd. When is the third rehearsal?',
      'The 31st in a 31-day month',
      'The 24th',
      'The 17th',
      'Add 14 days twice to the 3rd.',
    ],
    [
      'Why keep a toothbrush in its own clean spot?',
      'It can air-dry without touching other brushes',
      'So you can share it',
      'So it stays wet in a closed bag',
      'Use your own brush and let it dry.',
    ],
    [
      'Your family is away all day. What should you plan?',
      'A trusted carer and a routine suited to the animal',
      'A single extra toy',
      'Wait until you return to plan',
      'Different pets need different care and supervision.',
    ],
    [
      'While speaking to a 911 call-taker from safety, when should you hang up?',
      'When the call-taker says to',
      'After the first sentence',
      'As soon as you hear a siren',
      'Answer questions and follow the call-taker’s guidance.',
    ],
    [
      'The walk signal lights up but a car is turning across the path. What now?',
      'Stay back until the way is clear and safe',
      'Assume the driver sees you',
      'Run in front',
      'Check turning cars even with a walk signal.',
    ],
  ],
]
let coins = 0,
  cart = 0,
  fold = 0,
  basket = []
function practice(i, p) {
  const notice =
    '<p class="muted">Practice with a grown-up. Let adults handle heat, sharp tools and cleaners. Emergency examples use U.S. rules.</p>'
  let activity = ''
  if (i < 3) {
    const amount = [3, 5, 8][p],
      current = i === 0 ? cart : coins
    const add = (n) => {
      if (i === 0) {
        cart += n
        basket.push(n)
        if (basket.length > 8) basket.shift()
      } else coins = coins + n
      if (current + n === amount) win('extra' + p + i)
      redraw()
    }
    activity = `<div class="mini"><strong>Bonus · ${i === 0 ? 'Fill your cart' : 'Count out money'} to reach $${amount}</strong><p>${i === 0 ? '🛒' : '🪙'} $${current} ${current === amount ? '· You got it!' : current > amount ? '· A little over. Clear and try again.' : ''}</p><div class="row">${btn(i === 0 ? '🍎 $1' : '+ $1', () => add(1))}${btn(i === 0 ? '🥕 $2' : '+ $2', () => add(2))}${btn(
      'Clear',
      () => {
        cart = coins = 0
        basket = []
        redraw()
      },
    )}</div></div>`
  } else if (i === 3)
    activity = `<div class="mini"><div class="shirt fold${fold}"></div>${btn(
      ['Fold left sleeve', 'Fold right sleeve', 'Fold in half', 'Unfold shirt'][fold],
      () => {
        fold = (fold + 1) % 4
        if (fold === 3) win('fold')
        redraw()
      },
      'RefreshCw',
    )}</div>`
  else if (i === 8)
    activity = `<svg viewBox="-100 -100 200 200" width="188" height="188" style="margin:auto" aria-label="Clock illustration"><circle r="97" fill="#fff" stroke="#885fe7" stroke-width="6"/>${range(
      12,
    )
      .map(
        (n) =>
          `<text x="${Math.sin((n * Math.PI) / 6) * 79}" y="${-Math.cos((n * Math.PI) / 6) * 79 + 5}" text-anchor="middle" fill="#26134b">${n || 12}</text>`,
      )
      .join(
        '',
      )}<path d="M0 0V-44" stroke="#431e90" stroke-width="8" transform="rotate(${[90, 135, 82.5][p]})"/><path d="M0 0V-65" stroke="#e73a6f" stroke-width="5" transform="rotate(${[0, 180, 270][p]})"/></svg>`
  const display =
    i === 8
      ? ''
      : i === 11
        ? stage({ mode: 'pet', pet: 0, items: [], bg: 2 }, 'Puppy')
        : stage({ mode: 'skills', topic: i, total: i === 0 ? cart : coins, basket, bg: 2 }, 'Finn the fox · ' + topics[i])
  return display + '<h3>' + esc(topics[i]) + '</h3>' + activity + notice
}
export function skills(p) {
  return quiz(
    'skill' + p,
    lessons[p],
    ['Beginner', 'Intermediate', 'Advanced'][p] + ' life skills',
    (i) => practice(i, p),
    topics,
    p < 2 ? () => go(2, p + 1) : null,
  )
}
