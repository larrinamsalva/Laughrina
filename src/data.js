/* global __TEST_STORAGE__ */
import { newDraft, validDraft, validLook, migrateLook } from './avatar-catalog.js'
export const storageKey = typeof __TEST_STORAGE__ === 'string' ? __TEST_STORAGE__ : 'giggleverse-v1'
export const defaultDJ = 'DJ Funky Pickle Pop'
export const worlds = [
  [
    'The Giggle Factory',
    'factory',
    '#c566ff',
    '#7221ca',
    'Funny names|Character studio|Poster maker|Joke machine|Silly stories|Soundboard|Guess who|Punchlines|Dance challenge|Comedy wheel',
  ],
  ['Kindness Kingdom', 'kindness', '#ff89bc', '#d71d77', 'Kind choices|My kingdom'],
  ['Ready for the Real World', 'skills', '#58ceff', '#1068cf', 'Beginner|Intermediate|Advanced'],
  [
    'The Feel Better Garden',
    'garden',
    '#55f3b5',
    '#00855b',
    'Mood & affirmations|Breathe|Gratitude|Plant flowers|Drawing|Coloring|Quiet space',
  ],
  [
    'Little Inventors Laboratory',
    'lab',
    '#ffcd52',
    '#d75b0f',
    'Workshop|Gears|Magnets|Circuits|Gravity|Balance|Engineering puzzles|Gallery',
  ],
  ['Rescue Paws Adventure', 'paws', '#45ebf9', '#007fa3', 'Daily care|Match a home|Decorate'],
  ['The Tree of Humanity', 'tree', '#bb91ff', '#7333c2', 'Decorate the tree|Encouragement cards|My ornaments'],
  ['Domistika Art Work Lab', 'domistika', '#ffc578', '#8e328a', 'Art Work Lab'],
].map(([name, id, rim, color, parts]) => ({ name, id, rim, color, parts: parts.split('|') }))
export const names = [
  'Disco Pickle DJ',
  'Funny Ninja',
  'Cheese',
  'Party Bus',
  'Superhero',
  'Wrestler',
  'Country Band',
  'Alien',
  'Outlaw',
  'Dance Crew',
  'Race Car',
  'Funny Pet',
  'Pirate',
  'Silly Robot',
  'Ridiculous Food',
]
export const mascots = [
  'Disco Pickle DJ',
  'Sneezing Burrito Ninja',
  'Dancing Cheese',
  'Wiggly Meatball Party Bus',
  'Laundry Nacho Wrestler',
  'Purple Toaster Country Band',
  'Coffee Slipper Race Car',
  'Captain Fuzzy Underpants',
]
export const paints = [
  '#89db26',
  '#ffb968',
  '#ffd020',
  '#ec6338',
  '#ff9e1d',
  '#ad75fa',
  '#54d1ed',
  '#fc91bb',
  '#ed335b',
  '#758cff',
]
export const scenes = ['Disco', 'Sunset', 'Mint', 'Galaxy']
export const poses = ['Dance', 'Jump', 'Wave', 'Freeze']
export const kinds = ['Robot', 'Vehicle', 'Bridge', 'House', 'Spaceship', 'Silly machine']
export const pieces = ['Block', 'Ball', 'Wheel', 'Beam', 'Roof', 'Eye', 'Cone', 'Gear']
export const animals = ['Puppy', 'Kitten', 'Rabbit', 'Bird', 'Tortoise', 'Hamster']
export const ornaments = [
  'Flower',
  'Heart',
  'Positive message',
  'Celebration',
  'Dedication',
  'Remembrance',
  'Act of kindness',
]
export const random = (n) => Math.floor(Math.random() * n)
export const pick = (a) => a[random(a.length)]
export const range = (n) => Array.from({ length: n }, (_, i) => i)
export const fresh = () => ({
  version: 1,
  settings: {
    light: false,
    quiet: false,
    lite: false,
    music: false,
    effects: true,
    nature: false,
    voice: false,
    mv: 26,
    sv: 42,
  },
  stars: [],
  bookmarks: worlds.map(() => 0),
  quiz: {},
  coins: 0,
  town: [],
  actor: { model: 0, paint: 0, pose: 0, bg: 0, style: 0, name: defaultDJ },
  djName: '',
  lastDJ: '',
  avatarDraft: newDraft(),
  avatars: [],
  homeAvatar: null,
  characters: [],
  posters: [],
  garden: [],
  journal: [],
  inventions: [],
  habitats: animals.map(() => ({ care: [], decor: [], home: false })),
  tree: [],
  drawings: [null, null],
})
export function validated(obj) {
  const fail = () => {
    throw Error('Choose an unedited GiggleVerse backup.')
  }
  const number = (n, max) => Number.isInteger(n) && n >= 0 && n < max
  const string = (s, n = 160) => typeof s === 'string' && s.length <= n
  const list = (a, test, max = 500) => Array.isArray(a) && a.length <= max && a.every(test)
  const clean = (obj, keys) => Object.fromEntries(Object.keys(keys).map((k) => [k, obj[k]]))
  if (!obj || obj.version !== 1) fail()
  const d = clean(obj, fresh())
  // Older seven-world saves gain a bookmark for the new art portal.
  if (Array.isArray(d.bookmarks) && d.bookmarks.length === 7) d.bookmarks = [...d.bookmarks, 0]
  // A spin in the game can suggest a name without replacing the one chosen for Home.
  for (const key of ['djName', 'lastDJ']) {
    if (d[key] === undefined) d[key] = ''
    if (!string(d[key], 70)) fail()
    d[key] = d[key].trim()
  }
  if (d.avatarDraft === undefined) d.avatarDraft = newDraft()
  if (d.avatars === undefined) d.avatars = []
  const upgradeDraft = a => a && typeof a === 'object' ? {...a, look:migrateLook(a.look)} : a
  const upgradeActor = a => a && typeof a === 'object' && a.avatar !== undefined ? {...a, avatar:migrateLook(a.avatar)} : a
  d.avatarDraft = upgradeDraft(d.avatarDraft)
  if(Array.isArray(d.avatars) && d.avatars.length<=100) d.avatars=d.avatars.map(upgradeDraft)
  d.actor=upgradeActor(d.actor)
  for(const k of ['characters','posters']) if(Array.isArray(d[k]) && d[k].length<=500) d[k]=d[k].map(upgradeActor)
  if (!validDraft(d.avatarDraft) || !list(d.avatars, validDraft, 100)) fail()
  // Saved looks already use unique names for updates. The gallery order changes on save.
  if (d.homeAvatar === undefined) {
    const last = d.avatars.find((a) => a.name === d.avatarDraft.name) ?? d.avatars[0]
    d.homeAvatar = last?.name ?? null
  }
  if (d.homeAvatar !== null && !d.avatars.some((a) => a.name === d.homeAvatar)) d.homeAvatar = null
  if (!d.settings) fail()
  d.settings = clean(d.settings, fresh().settings)
  if (d.settings.voice === undefined) d.settings.voice = false
  for (const [k, v] of Object.entries(d.settings))
    if (k.endsWith('v') ? !number(v, 101) : typeof v !== 'boolean') fail()
  const actor = (a) =>
    a &&
    number(a.model, 8) &&
    (a.avatar === undefined || validLook(a.avatar)) &&
    number(a.paint, 10) &&
    number(a.pose, 4) &&
    number(a.bg, 4) &&
    number(a.style, 15) &&
    string(a.name, 70) &&
    (a.snapshot === undefined ||
      (Array.isArray(a.snapshot) &&
        a.snapshot.length === 3 &&
        a.snapshot.slice(0, 2).every(Number.isFinite) &&
        typeof a.snapshot[2] === 'boolean'))
  const seq = (a, n, m = 500) => list(a, (x) => number(x, n), m)
  if (
    !actor(d.actor) ||
    !list(d.characters, actor) ||
    !list(d.posters, actor) ||
    !list(d.stars, (s) => string(s, 70)) ||
    !number(d.coins, 100000) ||
    !seq(d.town, 6, 6) ||
    !seq(d.garden, 6, 100) ||
    !list(d.journal, (s) => string(s, 800)) ||
    !seq(d.bookmarks, 10, worlds.length) ||
    d.bookmarks.length !== worlds.length ||
    d.bookmarks.some((p, i) => p >= worlds[i].parts.length)
  )
    fail()
  if (
    !list(d.habitats, (h) => seq(h.care, 5, 5) && seq(h.decor, 4, 4) && typeof h.home === 'boolean', 6) ||
    d.habitats.length !== 6 ||
    !list(d.tree, (o) => number(o.type, 7) && string(o.note))
  )
    fail()
  if (
    !list(
      d.inventions,
      (a) =>
        string(a.name, 40) &&
        number(a.kind, 6) &&
        list(a.blocks, (b) => number(b.x, 7) && number(b.y, 6) && number(b.kind, 8) && number(b.color, 10), 42),
    )
  )
    fail()
  if (
    !list(
      d.drawings,
      (s) => s === null || (string(s, 1700000) && /^data:image\/png;base64,[a-zA-Z0-9+/=]+$/.test(s)),
      2,
    ) ||
    d.drawings.length !== 2
  )
    fail()
  if (typeof d.quiz !== 'object' || !d.quiz || Array.isArray(d.quiz)) fail()
  for (const [key, q] of Object.entries(d.quiz))
    if (
      !/^[a-z0-9]+$/.test(key) ||
      !number(q.at, 50) ||
      !seq(q.order, 3, 3) ||
      new Set(q.order).size !== 3 ||
      typeof q.done !== 'boolean' ||
      !seq(q.tried, 3, 3) ||
      !seq(q.correct, 50, 50)
    )
      fail()
  return d
}
