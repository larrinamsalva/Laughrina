// The avatar has two separately produced clips. Keep their IDs stable across releases.
export const avatarTracks = { maker: 8, home: 9 }
export const isAvatarTrack = (id) => id === avatarTracks.maker || id === avatarTracks.home

// These fixed lines are the only material ever read aloud.
export const lines = [
  'Hi, I’m Laughrina! Pick a world and let’s find your funny.',
  'Welcome to the Giggle Factory! Try a silly name and put it on a poster.',
  'Welcome to Kindness Kingdom! Help a neighbor and use your coins to decorate the town.',
  'Ready for the Real World? Let’s shop, count change and try a new skill.',
  'Welcome to the Feel Better Garden. Take a breath, draw, or grow a flower.',
  'Welcome to the Little Inventors Laboratory! Try building a robot, one piece at a time.',
  'Welcome to Rescue Paws Adventure! Pick a pet and find out what makes them happy.',
  'Welcome to the Tree of Humanity! Hang a heart or make a card for someone you love.',
  'Let’s make your own character! Pick a style, choose a color and save your look.',
  'You’re the star of the show! Pick a world and let’s find your funny.',
  'Welcome to the Domistika Art Work Lab! Pick your colors and let your imagination shine.',
]

// World eight uses a new track, without moving either avatar track.
export const worldTrack = (index) => index === 7 ? 10 : index + 1
