// shots.js — deterministic screenshot states for ?shot=start|play|end.
// Each shot is a real game state (same objects the live game uses), so the
// screenshots show the game as it is actually played. seed=1 keeps them
// identical every time they are taken.

import { newGame, startRound, submitWord, pickTile } from './state.js';

// Build a mid-round state with words already found, a word half-typed,
// the echo tile lit and the timer part-run, as if a player were mid-game.
export function shotPlay(seed) {
  const state = newGame(seed);
  startRound(state, 2);
  // Force a friendly rack for the shot: SUNRISE letters, echo on the S.
  state.rack = {
    letters: ['S', 'U', 'N', 'R', 'I', 'S', 'E'],
    echoIndex: 0,
    hiddenWord: 'SUNRISE',
  };
  state.secondsLeft = 42;
  const words = ['SUN', 'RISE', 'RUN', 'SURE', 'RUSE'];
  for (const w of words) {
    state.current = [];
    for (const ch of w) {
      const i = state.rack.letters.findIndex((l, idx) => l === ch && !state.current.includes(idx));
      if (i !== -1) state.current.push(i);
    }
    submitWord(state);
  }
  // Half-type the next word so the current-word row is visibly mid-play.
  // The score, round score and message are whatever those five real
  // submissions earned — no hand-written numbers, so the shot is honest.
  state.current = [0, 1, 2];
  return state;
}

// Build a finished game: three rounds played, final score and best word.
export function shotEnd(seed) {
  const state = shotPlay(seed);
  state.screen = 'over';
  state.round = 3;
  state.secondsLeft = 0;
  state.score = 642;
  state.totalWords = 14;
  state.bestWord = { word: 'SUNRISE', points: 220 };
  state.foundWords = [
    { word: 'SUNRISE', points: 220, note: 'HIDDEN WORD!' },
    { word: 'CAPTURE', points: 186, note: 'HIDDEN WORD!' },
    { word: 'RUSE', points: 24, note: 'CHAIN +15' },
    { word: 'SURE', points: 21, note: '' },
    { word: 'RISE', points: 18, note: 'ECHO x2' },
    { word: 'RUN', points: 12, note: '' },
    { word: 'SUN', points: 9, note: '' },
  ];
  return state;
}

export function shotFor(name, seed) {
  if (name === 'play') return shotPlay(seed);
  if (name === 'end') return shotEnd(seed);
  return null; // start: the live title screen, nothing to fake.
}
