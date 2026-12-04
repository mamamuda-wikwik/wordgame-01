// SOUNDALIKE — the homophone word list.
// Each group is a set of English words that sound the same but are spelled
// differently. The game shows one word from a group and the player must type
// a different word from the same group. All words are lowercase here; the
// game displays them in upper case.

export const GROUPS = [
  ['to', 'too', 'two'],
  ['there', 'their', "they're"],
  ['hear', 'here'],
  ['see', 'sea'],
  ['knight', 'night'],
  ['write', 'right', 'rite'],
  ['flour', 'flower'],
  ['pair', 'pear'],
  ['bare', 'bear'],
  ['week', 'weak'],
  ['sun', 'son'],
  ['stair', 'stare'],
  ['steal', 'steel'],
  ['whole', 'hole'],
  ['your', "you're"],
  ['know', 'no'],
  ['new', 'knew'],
  ['threw', 'through'],
  ['by', 'buy', 'bye'],
  ['cell', 'sell'],
  ['sent', 'scent', 'cent'],
  ['rain', 'reign', 'rein'],
  ['meat', 'meet'],
  ['mail', 'male'],
  ['plain', 'plane'],
  ['peace', 'piece'],
  ['weather', 'whether'],
  ['waist', 'waste'],
  ['wait', 'weight'],
  ['wood', 'would'],
  ['wear', 'where'],
  ['won', 'one'],
  ['wrap', 'rap'],
  ['wring', 'ring'],
  ['road', 'rode'],
  ['sail', 'sale'],
  ['scene', 'seen'],
  ['sew', 'so', 'sow'],
  ['sole', 'soul'],
  ['steak', 'stake'],
  ['tail', 'tale'],
  ['tea', 'tee'],
  ['vain', 'vane', 'vein'],
  ['wail', 'whale'],
  ['way', 'weigh'],
  ['aloud', 'allowed'],
  ['altar', 'alter'],
  ['ate', 'eight'],
  ['bale', 'bail'],
  ['band', 'banned'],
  ['base', 'bass'],
  ['bean', 'been'],
  ['blew', 'blue'],
  ['board', 'bored'],
  ['brake', 'break'],
  ['bread', 'bred'],
  ['bridal', 'bridle'],
  ['capital', 'capitol'],
  ['ceiling', 'sealing'],
  ['cellar', 'seller'],
  ['cereal', 'serial'],
  ['chord', 'cord'],
  ['cite', 'sight', 'site'],
  ['coarse', 'course'],
  ['creek', 'creak'],
  ['cue', 'queue'],
  ['dear', 'deer'],
  ['die', 'dye'],
  ['doe', 'dough'],
  ['dual', 'duel'],
  ['earn', 'urn'],
  ['ewe', 'yew', 'you'],
  ['fair', 'fare'],
  ['feat', 'feet'],
  ['flea', 'flee'],
  ['flew', 'flu'],
  ['for', 'fore', 'four'],
  ['foul', 'fowl'],
  ['genes', 'jeans'],
  ['groan', 'grown'],
  ['hail', 'hale'],
  ['hair', 'hare'],
  ['hall', 'haul'],
  ['heal', 'heel', "he'll"],
  ['heard', 'herd'],
  ['hi', 'high'],
  ['hoarse', 'horse'],
  ['holy', 'wholly'],
  ['hour', 'our'],
  ['idle', 'idol'],
  ['in', 'inn'],
  ['knead', 'need'],
  ['knot', 'not'],
  ['leak', 'leek'],
  ['lessen', 'lesson'],
  ['loan', 'lone'],
  ['made', 'maid'],
  ['main', 'mane'],
  ['manner', 'manor'],
  ['might', 'mite'],
  ['miner', 'minor'],
  ['missed', 'mist'],
  ['moan', 'mown'],
  ['naval', 'navel'],
  ['none', 'nun'],
  ['oar', 'or', 'ore'],
  ['pail', 'pale'],
  ['pain', 'pane'],
  ['passed', 'past'],
  ['pause', 'paws'],
  ['peak', 'peek', 'pique'],
  ['pedal', 'peddle'],
  ['peer', 'pier'],
  ['pole', 'poll'],
  ['pore', 'pour', 'poor'],
  ['praise', 'prays', 'preys'],
  ['raise', 'rays', 'raze'],
  ['read', 'red', 'reed'],
  ['real', 'reel'],
  ['role', 'roll'],
  ['root', 'route'],
  ['rose', 'rows'],
  ['sane', 'seine'],
  ['seam', 'seem'],
  ['shear', 'sheer'],
  ['shoe', 'shoo'],
  ['side', 'sighed'],
  ['sign', 'sine'],
  ['some', 'sum'],
  ['sore', 'soar'],
  ['stationary', 'stationery'],
  ['straight', 'strait'],
  ['suite', 'sweet'],
  ['team', 'teem'],
  ['throne', 'thrown'],
  ['tide', 'tied'],
  ['toe', 'tow'],
  ['vale', 'veil'],
  ['vary', 'very'],
  ['which', 'witch'],
  ['whose', "who's"],
  ['yoke', 'yolk'],
  ['principal', 'principle'],
  ['complement', 'compliment'],
  ['council', 'counsel'],
  ['currant', 'current'],
  ['fined', 'find'],
  ['fir', 'fur'],
  ['guessed', 'guest'],
  ['muscle', 'mussel'],
  ['patience', 'patients'],
  ['profit', 'prophet'],
  ['sauce', 'source'],
  ['session', 'cession'],
];

// A flat lookup: word -> the group it belongs to (for fast answer checks).
const BY_WORD = new Map();
for (const group of GROUPS) {
  for (const word of group) {
    if (!BY_WORD.has(word)) BY_WORD.set(word, group);
  }
}

/** The group a word belongs to, or undefined when it is not in the list. */
export function groupOf(word) {
  return BY_WORD.get(word.toLowerCase());
}

/** All the accepted answers for a prompt word: its group-mates, lowercased. */
export function answersFor(prompt) {
  const group = groupOf(prompt);
  if (!group) return [];
  const lower = prompt.toLowerCase();
  return group.filter((w) => w !== lower);
}

/** Pick a random group, and a random word from it to show as the prompt. */
export function randomPrompt(usedGroups) {
  const available = GROUPS.filter((g) => !usedGroups.has(g));
  const pool = available.length > 0 ? available : GROUPS;
  const group = pool[Math.floor(Math.random() * pool.length)];
  const prompt = group[Math.floor(Math.random() * group.length)];
  return { group, prompt };
}

/** True when the guess is a different word from the prompt's group. */
export function isCorrect(prompt, guess) {
  const g = guess.trim().toLowerCase();
  if (!g) return false;
  return answersFor(prompt).includes(g);
}

/** True when the guess is a real listed word but not a match for this prompt. */
export function isKnownWord(guess) {
  return BY_WORD.has(guess.trim().toLowerCase());
}
