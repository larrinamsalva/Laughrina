// Original, local-only material. Each setup has multiple matching punchlines.
const comedyWorkshop = {
  'Quick Crowd Roasts': {
    emoji: '🎯', note: 'Fast, punchy crowd-work jokes. Roast the habit, not the person.',
    bits: [
      ["You said you were a morning person.", "It's noon and your coffee is still doing all the talking.", "Turns out the morning you meant was tomorrow."],
      ["You brought a ring light to game night.", "We're playing Uno, not announcing your divorce.", "Lose a hand and suddenly we're watching an apology video."],
      ["You put 'CEO' in your bio.", "Your company is a group chat and you didn't even start it.", "Of what, an unopened email?"],
      ["You said you travel light.", "You packed a backup suitcase for the suitcase.", "Your carry-on needed its own zip code."],
      ["You said you knew a shortcut.", "We passed the same goat twice. The second time it waved.", "The GPS stopped giving directions and started asking questions."],
      ["You told everybody you were doing a digital detox.", "You gave it a launch date and posted a countdown.", "You turned off one notification and called it a sabbatical."],
      ["You said you keep your circle small.", "It's you and three delivery apps.", "The only witness at your birthday was an air fryer."],
      ["You said you're good under pressure.", "Your fitted sheet got you to raise a white flag.", "The toaster popped and you negotiated with it."],
    ],
  },
  'Deadpan Storytelling': {
    emoji: '😐', note: 'Start with a small, true-feeling detail. Let the ridiculous part sneak up on you.',
    bits: [
      ["I offered to help my neighbor assemble a shed. By dark, we had one wall.", "We put a wreath on it. Now it's seasonal.", "We agreed it was a windbreak and charged ourselves less."],
      ["I tried a gym that advertised zero judgment. They gave me a tour.", "At one point the trainer said, 'You can just keep the water bottle.'", "He wrote 'arrived' on my chart and circled it twice."],
      ["I joined a neighborhood watch. First meeting, we watched a guy back up a trailer.", "Second meeting, it was still him.", "They voted me treasurer. I think it was because I stayed to see how it ended."],
      ["My uncle got a smart thermostat and refused to connect it to Wi-Fi.", "He wanted to win at least one argument in the house.", "He said the old one got along fine without friends."],
      ["I bought an RV from a guy who said it had recently been winterized.", "He meant he took his jacket out.", "I found the directions under a bag of frozen peas. Neither had been opened."],
      ["I went to a yard sale and bought a chair for five bucks.", "The guy asked if I could leave it there until his shift was over.", "He threw in the cushion but said I had to earn his dog's trust on my own."],
      ["My dad and I fixed the porch light. It took three hours and two trips to the store.", "My mom got home and flipped the switch we hadn't tried.", "We left the ladder out so there'd be evidence."],
      ["I told the barber to do whatever he thought looked best.", "He sat quiet a long time. Then he asked if I owned a hat.", "He spun the chair away from the mirror. I appreciated the suspense."],
    ],
  },
  'Goofy Characters': {
    emoji: '🎭', note: 'Give an ordinary object a big personality. Silly voices are optional.',
    bits: [
      ["The microwave hired a tiny lawyer to explain why the leftovers were cold in the middle.", "He said the outside had already served its time.", "He called it a split decision and billed me for the popcorn."],
      ["My sock came back from the dryer wearing a little necktie.", "Apparently it got promoted to assistant lint manager.", "It said the other sock had gone into business for itself."],
      ["I put a cowboy hat on the vacuum.", "It said, 'This floor ain't big enough for the both of us,' directly to a Cheerio.", "It cleaned the living room and refused to leave until somebody dueled it."],
      ["My grocery cart had one bad wheel and a big dream.", "It wanted to do figure eights in produce. I wanted onions. We compromised badly.", "It insisted on drifting past the frozen peas like it had sponsors."],
      ["The rubber duck took over the hotel front desk.", "It upgraded me to a suite with a tub and strongly recommended I skip the shower.", "Checkout was at quack-thirty. Nobody could tell me what that meant."],
      ["My houseplant started a motivational podcast.", "Every episode was called 'Put Me by the Window.'", "It had one guest, a fern. They sat in silence and called it a growth episode."],
      ["My burrito applied for a job as a security guard.", "On day one it fell apart under questioning.", "It showed me its references. They were all wrapped up in something."],
      ["A squirrel opened a tiny bank in my bird feeder.", "It had one service: withdrawals.", "It told the blue jay its credit score was 'shiny rock.'"],
    ],
  },
}

function comedyWorkshopModes() {
  return Object.fromEntries(Object.entries(comedyWorkshop).map(([name, {emoji, note, bits}]) => [
    name, { emoji, note, jokes: bits.flatMap(([setup, ...punchlines]) => punchlines.map(punchline => [setup + ' ' + punchline, name])) },
  ]))
}

const writingPrompts = {
  'Porch Talk': [
    'What everyday chore turns into an event at your house? Describe it like the neighbors bought tickets.',
    'Write the actual conversation you have with the snooze button.',
    'What object in your house have you sworn to organize for three years? Give it an acceptance speech.',
  ],
  'Read the Room': [
    'When did you realize you were the only one who misunderstood the plan? Write the exact moment it clicked.',
    'A group chat gets one new member who takes every message literally. What happens?',
    'Write two meanings for “We should do this again sometime.” Which one would you risk saying out loud?',
  ],
  'Animal Chaos': [
    'What would your pet put in a formal complaint about you?',
    'Which animal would be the least helpful at a self-checkout, and what would it argue with?',
    'Give the animal that wakes you up early a very official job title.',
  ],
  'Truth Hits Different': [
    'What advice did you ignore until you accidentally became the person giving it?',
    'Write the honest version of a polite excuse you use all the time.',
    'Give your past self a refund policy for a lesson you learned the hard way.',
  ],
  'RV Life': [
    'Describe something normal in a house that becomes an Olympic event in an RV.',
    'Write two versions of a campsite review: yours and your dog’s.',
    'What possession gets its own seat belt in your RV, and what does that say about your priorities?',
  ],
  'Wildflower Wit': [
    'Tell a minor gardening disaster from the point of view of the weed that survived.',
    'Imagine a bird leaves you a one-star review. What is it mad about?',
    'Give a stubborn flower the exact confidence you wish you had at a job interview.',
  ],
  'Fart Factory': [
    'Give the strangest sound you’ve ever heard an alibi.',
    'A very serious detective investigates a noise in a quiet room. What’s the first clue?',
    'Write the same suspicious sound as a weather report and as a sports replay.',
  ],
  'Bathroom Chronicles': [
    'What is the weirdest possible sentence to hear from the next bathroom stall?',
    'Make a fake luxury ad for an embarrassingly ordinary bathroom item.',
    'Tell a tiny bathroom disaster like an explorer reading from an expedition journal.',
  ],
  'Food Fails': [
    'What would the smoke alarm write in a review of your cooking?',
    'Describe a terrible snack combination as if you are defending it on a cooking show.',
    'Turn your most ridiculous kitchen substitution into a family tradition nobody agreed to.',
  ],
  'Tech Trouble': [
    'What would your phone say if it finally got to complain about you?',
    'Write the password reset process as a breakup conversation.',
    'Describe a device that solves a tiny problem by creating a bigger one.',
  ],
  'Work Shenanigans': [
    'Translate three workplace phrases into what people actually mean. End with the most honest one.',
    'Write a job posting for the unofficial task everybody avoids.',
    'Describe the weirdest thing you’ve cleaned like a nature documentary.',
  ],
  'Awkward Moments': [
    'Write about a greeting that went wrong. What did you do to pretend it was on purpose?',
    'Give a long, uncomfortable silence a perfectly normal reason for being there.',
    'Tell an embarrassing moment from the perspective of someone who thought you nailed it.',
  ],
  'Dad Joke Depot': [
    'Pick something on your desk. Give it a job that turns its name into a pun.',
    'Find a word with two meanings. Write a question that points to one and an answer that uses the other.',
    'Write a groaner that starts with an animal you’ve actually seen this week.',
  ],
  'What?! Club': [
    'Pick a silly “what if” question and take it completely seriously for three sentences.',
    'Invent an everyday rule that only makes sense in a town run by geese.',
    'Name a tiny mystery you’d watch a six-part documentary about.',
  ],
  'Gentle Fire': [
    'Roast your own worst harmless habit in one sentence.',
    'Roast an object that let you down. Leave its owner out of it.',
    'Write three tags for a friend who says “two minutes” while still looking for their keys.',
  ],
  'Quick Crowd Roasts': [
    'Imagine someone in the front row says they have eight alarms. Write one unexpected comeback.',
    'Start with a harmless brag, then undercut it with one specific detail.',
    'Turn a habit into a fake résumé entry. Keep the punchline under twelve words.',
  ],
  'Deadpan Storytelling': [
    'Tell a real errand gone wrong. Save the oddest detail for the last sentence.',
    'Describe one small mistake without admitting it was a mistake until the end.',
    'Describe a ridiculous moment without using adjectives. Let the details do the work.',
  ],
  'Goofy Characters': [
    'Give your least favorite kitchen utensil a grudge and a line of dialogue.',
    'Invent a tiny official whose entire job is inspecting snacks.',
    'Write an argument between two household objects that have wildly different priorities.',
  ],
}

function nextWritingPrompt(category, previous, random = Math.random) {
  const pool = writingPrompts[category] || Object.values(writingPrompts).flat()
  const choices = pool.filter((prompt) => prompt !== previous)
  return choices[Math.floor(random() * choices.length)]
}
