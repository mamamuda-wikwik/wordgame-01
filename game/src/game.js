// SOUNDALIKE — game state and rules.
// One round: 75 seconds, 3 hearts. A prompt word is shown; the player types
// a different word that sounds the same but is spelled differently. A correct
// answer scores points, builds the streak and adds +3 seconds. A wrong answer
// breaks the streak and costs a heart. A hint reveals the first letter of an
// accepted answer and costs 5 points. Skip moves to a new prompt and costs a
// heart. The round ends when the timer hits zero or the hearts run out.

import { answersFor, isCorrect, isKnownWord, randomPrompt } from './words.js';

export const ROUND_SECONDS = 75;
export const START_HEARTS = 3;
export const TIME_BONUS_SECONDS = 3;
export const HINT_COST = 5;

export function createGame() {
  return {
    phase: 'howto', // 'howto' | 'playing' | 'over'
    score: 0,
    streak: 0,
    bestStreak: 0,
    hearts: START_HEARTS,
    secondsLeft: ROUND_SECONDS,
    prompt: '',
    group: [],
    usedGroups: new Set(),
    found: [], // { prompt, answer, points }
    hintShown: false,
    message: '',
    messageKind: '', // 'good' | 'bad' | 'info'
  };
}

export function startRound(game) {
  game.phase = 'playing';
  game.score = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.hearts = START_HEARTS;
  game.secondsLeft = ROUND_SECONDS;
  game.usedGroups = new Set();
  game.found = [];
  game.message = '';
  game.messageKind = '';
  nextPrompt(game);
  return game;
}

export function nextPrompt(game) {
  const { group, prompt } = randomPrompt(game.usedGroups);
  game.usedGroups.add(group);
  game.group = group;
  game.prompt = prompt;
  game.hintShown = false;
  return game;
}

/** Score for a correct answer: base 10 + streak bonus + length bonus. */
export function pointsFor(answer, streak) {
  return 10 + streak * 2 + Math.max(0, answer.length - 4);
}

/**
 * Submit a guess. Returns { ok, points, reason } where reason is one of
 * 'correct' | 'same' | 'used' | 'unknown' | 'wrong'.
 */
export function submitGuess(game, rawGuess) {
  const guess = rawGuess.trim().toLowerCase();
  if (game.phase !== 'playing') return { ok: false, points: 0, reason: 'over' };
  if (!guess) return { ok: false, points: 0, reason: 'empty' };
  if (guess === game.prompt.toLowerCase()) {
    game.message = 'That is the prompt itself — spell it differently!';
    game.messageKind = 'bad';
    return { ok: false, points: 0, reason: 'same' };
  }
  if (game.found.some((f) => f.prompt === game.prompt && f.answer === guess)) {
    game.message = 'Already used for this word — find another one!';
    game.messageKind = 'bad';
    return { ok: false, points: 0, reason: 'used' };
  }
  if (isCorrect(game.prompt, guess)) {
    const points = pointsFor(guess, game.streak);
    game.score += points;
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    game.secondsLeft = Math.min(ROUND_SECONDS, game.secondsLeft + TIME_BONUS_SECONDS);
    game.found.push({ prompt: game.prompt, answer: guess, points });
    const mates = answersFor(game.prompt).filter((w) => w !== guess);
    game.message =
      mates.length > 0
        ? `${guess.toUpperCase()} — correct! +${points}  (also: ${mates.map((w) => w.toUpperCase()).join(', ')})`
        : `${guess.toUpperCase()} — correct! +${points}`;
    game.messageKind = 'good';
    nextPrompt(game);
    return { ok: true, points, reason: 'correct' };
  }
  // Wrong: break the streak and lose a heart.
  game.streak = 0;
  game.hearts -= 1;
  const accepted = answersFor(game.prompt);
  if (!isKnownWord(guess)) {
    game.message = `"${guess.toUpperCase()}" is not in the word list — it must sound the same as ${game.prompt.toUpperCase()}.`;
  } else {
    game.message = `"${guess.toUpperCase()}" sounds different — it must sound the same as ${game.prompt.toUpperCase()}.`;
  }
  game.messageKind = 'bad';
  if (game.hearts <= 0) {
    game.message += ` The answer was: ${accepted.map((w) => w.toUpperCase()).join(' or ')}.`;
    endRound(game);
  }
  return { ok: false, points: 0, reason: 'wrong' };
}

/** Reveal the first letter of an accepted answer. Costs HINT_COST points. */
export function useHint(game) {
  if (game.phase !== 'playing' || game.hintShown) return null;
  game.hintShown = true;
  game.score = Math.max(0, game.score - HINT_COST);
  const answer = answersFor(game.prompt)[0];
  const letter = answer ? answer[0].toUpperCase() : '?';
  game.message = `Hint: an answer starts with "${letter}". (−${HINT_COST} pts)`;
  game.messageKind = 'info';
  return letter;
}

/** Skip this prompt. Costs a heart and breaks the streak. */
export function skipPrompt(game) {
  if (game.phase !== 'playing') return;
  game.streak = 0;
  game.hearts -= 1;
  const accepted = answersFor(game.prompt);
  game.message = `Skipped. ${game.prompt.toUpperCase()} also sounds like: ${accepted.map((w) => w.toUpperCase()).join(' or ')}.`;
  game.messageKind = 'info';
  if (game.hearts <= 0) endRound(game);
  else nextPrompt(game);
}

/** One second of the clock. Returns true when the round just ended. */
export function tick(game) {
  if (game.phase !== 'playing') return false;
  game.secondsLeft -= 1;
  if (game.secondsLeft <= 0) {
    game.secondsLeft = 0;
    endRound(game);
    return true;
  }
  return false;
}

export function endRound(game) {
  game.phase = 'over';
  game.message = '';
  game.messageKind = '';
  return game;
}

/** Heart display: filled and empty hearts as text. */
export function heartsText(game) {
  return '♥'.repeat(Math.max(0, game.hearts)) + '♡'.repeat(Math.max(0, START_HEARTS - game.hearts));
}
