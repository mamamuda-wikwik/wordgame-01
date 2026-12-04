// SOUNDALIKE — wires the game to the page.
// Screens: how-to (start), playing (a round), over (round end). The page also
// honours ?shot=howto|play|end so the maker's screenshots show each screen in
// a fixed, readable state: play pre-fills a mid-round position and end shows a
// finished round with sample results.

import { createGame, endRound, heartsText, HINT_COST, ROUND_SECONDS, skipPrompt, startRound, submitGuess, tick, useHint } from './game.js';
import { answersFor } from './words.js';

const $ = (id) => document.getElementById(id);

const game = createGame();
let timerId = null;

const screens = {
  howto: $('screen-howto'),
  playing: $('screen-playing'),
  over: $('screen-over'),
};

function showScreen(name) {
  for (const [key, el] of Object.entries(screens)) {
    el.classList.toggle('hidden', key !== name);
  }
}

function render() {
  const phase = game.phase;
  showScreen(phase);

  if (phase === 'playing') {
    $('prompt-word').textContent = game.prompt.toUpperCase();
    $('score-value').textContent = String(game.score);
    $('streak-value').textContent = game.streak > 1 ? `×${game.streak}` : '—';
    $('streak-value').classList.toggle('hot', game.streak >= 3);
    $('time-value').textContent = String(game.secondsLeft);
    $('time-value').classList.toggle('low', game.secondsLeft <= 10);
    $('time-bar').style.width = `${(game.secondsLeft / ROUND_SECONDS) * 100}%`;
    $('hearts-value').textContent = heartsText(game);
    $('found-count').textContent = String(game.found.length);
    $('found-list').textContent =
      game.found.length === 0
        ? 'No words yet — type your first soundalike!'
        : game.found.map((f) => `${f.prompt.toUpperCase()} → ${f.answer.toUpperCase()} (+${f.points})`).join('  ·  ');
    const hint = $('hint-line');
    if (game.hintShown) {
      const answer = answersFor(game.prompt)[0];
      hint.textContent = answer ? `Hint: an answer starts with "${answer[0].toUpperCase()}"` : '';
    } else {
      hint.textContent = '';
    }
    const msg = $('message');
    msg.textContent = game.message;
    msg.className = `message ${game.messageKind}`;
  }

  if (phase === 'over') {
    $('final-score').textContent = String(game.score);
    $('final-words').textContent = String(game.found.length);
    $('final-streak').textContent = game.bestStreak > 0 ? `×${game.bestStreak}` : '—';
    $('final-list').textContent =
      game.found.length === 0
        ? 'No soundalikes found this round — try again!'
        : game.found.map((f) => `${f.prompt.toUpperCase()} → ${f.answer.toUpperCase()} (+${f.points})`).join('  ·  ');
    $('final-title').textContent = game.score >= 100 ? 'SOUNDALIKES MASTER!' : game.score >= 50 ? 'GREAT EAR!' : 'ROUND OVER';
  }
}

function startTimer() {
  stopTimer();
  timerId = window.setInterval(() => {
    const ended = tick(game);
    render();
    if (ended) stopTimer();
  }, 1000);
}

function stopTimer() {
  if (timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

function beginRound() {
  startRound(game);
  $('guess-input').value = '';
  $('guess-input').focus();
  startTimer();
  render();
}

function submit() {
  const input = $('guess-input');
  const result = submitGuess(game, input.value);
  input.value = '';
  input.focus();
  render();
  if (game.phase === 'over') stopTimer();
  return result;
}

// ---- controls ----
$('start-button').addEventListener('click', beginRound);
$('again-button').addEventListener('click', beginRound);
$('guess-form').addEventListener('submit', (event) => {
  event.preventDefault();
  submit();
});
$('hint-button').addEventListener('click', () => {
  useHint(game);
  render();
  $('guess-input').focus();
});
$('skip-button').addEventListener('click', () => {
  skipPrompt(game);
  $('guess-input').value = '';
  render();
  if (game.phase === 'over') stopTimer();
  $('guess-input').focus();
});
$('howto-button').addEventListener('click', () => {
  stopTimer();
  game.phase = 'howto';
  render();
});

// ---- screenshot states: ?shot=howto|play|end ----
function applyShot(shot) {
  if (shot === 'play') {
    beginRound();
    // A fixed mid-round position: prompt KNIGHT, a partial guess typed,
    // some points, a streak and one word already found.
    game.prompt = 'knight';
    game.group = ['knight', 'night'];
    game.score = 42;
    game.streak = 3;
    game.bestStreak = 3;
    game.secondsLeft = 61;
    game.found = [
      { prompt: 'see', answer: 'sea', points: 12 },
      { prompt: 'to', answer: 'two', points: 14 },
    ];
    game.message = 'TWO — correct! +14';
    game.messageKind = 'good';
    $('guess-input').value = 'nigh';
    render();
    stopTimer(); // keep the frame still for the screenshot
  } else if (shot === 'end') {
    beginRound();
    stopTimer();
    game.score = 87;
    game.bestStreak = 4;
    game.found = [
      { prompt: 'see', answer: 'sea', points: 12 },
      { prompt: 'to', answer: 'two', points: 14 },
      { prompt: 'knight', answer: 'night', points: 16 },
      { prompt: 'flour', answer: 'flower', points: 18 },
      { prompt: 'bare', answer: 'bear', points: 13 },
      { prompt: 'week', answer: 'weak', points: 14 },
    ];
    endRound(game);
    render();
  } else {
    render(); // how-to screen
  }
}

const params = new URLSearchParams(window.location.search);
applyShot(params.get('shot') || 'howto');
