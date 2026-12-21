// Numeric option IDs are part of the v1 backup format. Add new items at the end.
export const looks = {
  head: ['Round', 'Oval', 'Square', 'Heart', 'Wide', 'Tapered'],
  eye: ['Bright', 'Almond', 'Lashes', 'Wide', 'Sleepy', 'Joyful'],
  mouth: ['Big grin', 'Little smile', 'Tooth gap', 'Two teeth', 'Braces', 'Laugh'],
  // Original hair IDs 6, 7 and 11 now render the user-requested weave designs.
  hair: [
    'Side sweep',
    'Long waves',
    'Short curls',
    'Two buns',
    'Bob',
    'High pony',
    'Body wave weave',
    'Straight weave',
    'Spikes',
    'Buzz cut',
    'Bald',
    'Deep wave weave',
    'Double braids',
    'Box braids',
  ],
  build: ['Classic', 'Petite', 'Broad', 'Tall', 'Curvy', 'Sturdy'],
  outfit: [
    'Star hoodie',
    'Denim jacket',
    'Party dress',
    'Overalls',
    'Team jersey',
    'Suit',
    'Rainbow tee',
    'Rocker',
    'Flower dress',
    'Space suit',
    'Sweater',
    'Tracksuit',
    'Sparkle gown',
    'Varsity jacket',
    'Chef uniform',
    'Cozy pajamas',
    'Western outfit',
    'Ballet tutu',
    'Beach outfit',
    'Rainbow overalls',
  ],
  shoe: ['Sneakers', 'High tops', 'Boots', 'Flats', 'Sandals', 'Roller skates',
    'Rain boots', 'Cowboy boots', 'Platform sneakers', 'Bow pumps', 'Bunny slippers', 'Hiking boots', 'Star sneakers', 'Dress loafers'],
  hat: ['None', 'Baseball cap', 'Beanie', 'Cowboy', 'Crown', 'Sun hat', 'Top hat', 'Cat ears', 'Bow',
    'Beret', 'Bucket hat', 'Chef hat', 'Flower crown', 'Bunny ears', 'Visor', 'Fedora'],
  glasses: ['None', 'Round', 'Square', 'Cat eye', 'Sunglasses', 'Heart shades',
    'Aviator shades', 'Star shades', 'Retro round shades', 'Sport shades', 'Oversize square shades', 'Flower shades'],
  facial: ['None', 'Mustache', 'Goatee', 'Full beard', 'Chin tuft', 'Freckles'],
  earring: ['None', 'Studs', 'Hoops', 'Pearl drops', 'Heart drops', 'Star drops', 'Gem drops'],
  bow: ['None', 'Side bow', 'Big bow', 'Twin bows', 'Ribbon headband', 'Flower clips'],
}
export const palettes = {
  skin: [
    'Porcelain|ffe2ce',
    'Fair|ffd3af',
    'Peach|f9bb91',
    'Honey|e9a36c',
    'Warm tan|ce8755',
    'Caramel|ae643b',
    'Umber|834b32',
    'Walnut|653624',
    'Deep brown|49291f',
    'Espresso|351f1a',
    'Violet|b68bff',
    'Blue|71c9ff',
    'Mint|7ee1bb',
    'Rose|ff98bf',
  ],
  hairColor: [
    'Black|201724',
    'Black brown|311d20',
    'Chestnut|693222',
    'Auburn|a44125',
    'Copper|e66b2e',
    'Honey|ce8737',
    'Blond|ffdc86',
    'Platinum|fff0ce',
    'Silver|aaa9be',
    'White|f9f6ff',
    'Pink|f44992',
    'Plum|8244d8',
    'Blue|2e61ff',
    'Teal|079b9f',
  ],
  iris: [
    'Dark brown|492514',
    'Honey|b66725',
    'Hazel|758035',
    'Green|139454',
    'Teal|06939f',
    'Blue|2772e5',
    'Gray|869aad',
    'Purple|8c44d5',
  ],
  jewel: ['Gold|ffbf36', 'Silver|c4d7e8', 'Rose gold|e99f91', 'Pearl|fff4e2', 'Pink|ee639a', 'Purple|9559eb', 'Turquoise|36cfc8', 'Red|df3f60'],
  paint: [
    'Violet|8250f5',
    'Hot pink|fa408c',
    'Red|e1324b',
    'Orange|ff7739',
    'Gold|ffbd30',
    'Lime|98d839',
    'Emerald|16bc78',
    'Turquoise|17c9c6',
    'Sky|5abefa',
    'Royal blue|3658d6',
    'Navy|222755',
    'Black|231f33',
    'White|fff8ee',
    'Brown|8a4c2c',
  ],
}
for (const key of Object.keys(palettes))
  palettes[key] = palettes[key].map((s) => {
    const [name, color] = s.split('|')
    return { name, color: '#' + color }
  })
export const colors = {
  skin: 'skin',
  hairColor: 'hairColor',
  iris: 'iris',
  cloth: 'paint',
  shoes: 'paint',
  hatColor: 'paint',
  frames: 'paint',
  earringColor: 'jewel',
  bowColor: 'paint',
}
export const styleKeys = Object.keys(looks)
export const standard = () => ({
  head: 0,
  eye: 2,
  mouth: 0,
  hair: 1,
  build: 0,
  outfit: 0,
  shoe: 1,
  hat: 0,
  glasses: 0,
  facial: 0,
  skin: 3,
  hairColor: 2,
  iris: 4,
  cloth: 0,
  shoes: 1,
  hatColor: 4,
  frames: 11,
  earring: 0,
  bow: 0,
  earringColor: 0,
  bowColor: 1,
})
export const newDraft = () => ({ name: '', look: standard(), bg: 0, pose: 2 })
export function validLook(look) {
  if (!look || typeof look !== 'object' || Array.isArray(look)) return false
  const keys = Object.keys(standard())
  return (
    Object.keys(look).length === keys.length &&
    keys.every(
      (k) => Number.isInteger(look[k]) && look[k] >= 0 && look[k] < (looks[k] ?? palettes[colors[k]]).length,
    )
  )
}
// Migrate precisely the original set of keys, not a partially invalid new look.
const additions = ['earring', 'bow', 'earringColor', 'bowColor']
const legacyKeys = Object.keys(standard()).filter(k=>!additions.includes(k))
export function migrateLook(look) {
  if (!look || typeof look!=='object' || Array.isArray(look)) return look
  if (Object.keys(look).length===legacyKeys.length && legacyKeys.every(k=>Object.hasOwn(look,k))) {
    return { ...look, earring:[2,7,8].includes(look.outfit)?1:0, bow:0, earringColor:0, bowColor:1 }
  }
  return look
}
export function validDraft(item) {
  return (
    item &&
    typeof item.name === 'string' &&
    item.name.length <= 30 &&
    validLook(item.look) &&
    [0, 1, 2, 3].includes(item.bg) &&
    [0, 1, 2, 3].includes(item.pose)
  )
}
export function randomLook() {
  const a = standard()
  for (const k of Object.keys(a)) {
    const pool = looks[k] ?? palettes[colors[k]]
    a[k] = Math.floor(Math.random() * pool.length)
  }
  for (const k of ['glasses', 'facial', 'hat', 'earring', 'bow']) if (Math.random() < 0.55) a[k] = 0
  return a
}
