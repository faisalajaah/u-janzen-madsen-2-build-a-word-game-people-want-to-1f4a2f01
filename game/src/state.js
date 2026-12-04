// state.js — Wordforge's game state: racks, scoring, echo letter, timer, rounds.
// One rack per round is the shuffled letters of a hidden 7-letter word, so
// every rack always hides exactly one big word. Tiles stay on the rack all
// round; a word uses each tile at most once. Finding the hidden word deals
// a fresh rack in the same round.

import { HIDDEN_WORDS, LETTER_VALUES, isWord, wordValue } from './words.js';

export const ROUND_COUNT = 3;
export const ROUND_TARGETS = [120, 200, 300];
export const ROUND_SECONDS = [75, 75, 90];
export const CHAIN_BONUS = 15;
export const HIDDEN_BONUS = 100;
export const MIN_WORD_LEN = 3;

// Tiny seeded RNG so ?shot=play&seed=1 always deals the same rack.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled(array, rand) {
  const out = array.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Deal a rack: one hidden word's letters, shuffled, plus the echo tile.
export function dealRack(hiddenWord, rand) {
  const letters = shuffled(hiddenWord.split(''), rand);
  const echoIndex = Math.floor(rand() * letters.length);
  return { letters, echoIndex, hiddenWord };
}

export function newGame(seed) {
  const rand = mulberry32(seed || (Date.now() % 2147483647));
  const state = {
    screen: 'title', // title | playing | roundEnd | over
    round: 1,
    score: 0,
    roundScore: 0,
    target: ROUND_TARGETS[0],
    secondsLeft: ROUND_SECONDS[0],
    rack: null,
    usedHidden: [],
    foundWords: [], // { word, points, note }
    lastWord: '',
    bestWord: null, // { word, points }
    current: [], // tile indexes picked for the word being typed
    message: '',
    messageKind: '',
    totalWords: 0,
    rand,
  };
  return state;
}

export function startRound(state, round) {
  state.round = round;
  state.roundScore = 0;
  state.target = ROUND_TARGETS[round - 1];
  state.secondsLeft = ROUND_SECONDS[round - 1];
  state.foundWords = [];
  state.lastWord = '';
  state.current = [];
  state.message = '';
  const pool = HIDDEN_WORDS.filter((w) => !state.usedHidden.includes(w));
  const hidden = pool[Math.floor(state.rand() * pool.length)];
  state.usedHidden.push(hidden);
  state.rack = dealRack(hidden, state.rand);
  state.screen = 'playing';
}

export function currentWord(state) {
  return state.current.map((i) => state.rack.letters[i]).join('');
}

// Can this word be spelled from the rack's tiles?
export function spellable(state, word) {
  const tiles = state.rack.letters.slice();
  for (const ch of word.toUpperCase()) {
    const i = tiles.indexOf(ch);
    if (i === -1) return false;
    tiles.splice(i, 1);
  }
  return true;
}

export function scoreWord(state, word) {
  const upper = word.toUpperCase();
  const letters = upper.split('');
  let base = wordValue(upper) + (letters.length - MIN_WORD_LEN) * 10;
  const usesEcho = state.current.includes(state.rack.echoIndex);
  let note = '';
  if (usesEcho) {
    base *= 2;
    note = 'ECHO x2';
  }
  let chain = false;
  if (state.lastWord) {
    const prev = new Set(state.lastWord.split(''));
    if (letters.some((ch) => prev.has(ch))) chain = true;
  }
  let points = base + (chain ? CHAIN_BONUS : 0);
  if (chain) note = note ? note + ' + CHAIN' : 'CHAIN +15';
  const isHidden = upper === state.rack.hiddenWord;
  if (isHidden) {
    points = points * 2 + HIDDEN_BONUS;
    note = 'HIDDEN WORD!';
  }
  return { points, isHidden, usesEcho, chain, note };
}

// Submit the word the player has typed. Returns a result object the
// renderer turns into feedback; the state only changes on a valid word.
export function submitWord(state) {
  const word = currentWord(state);
  const upper = word.toUpperCase();
  if (upper.length < MIN_WORD_LEN) {
    return fail(state, `Too short — words need ${MIN_WORD_LEN}+ letters.`);
  }
  if (!isWord(upper)) {
    return fail(state, `"${upper}" is not in the wordbook.`);
  }
  if (state.foundWords.some((f) => f.word === upper)) {
    return fail(state, `"${upper}" already found this round.`);
  }
  const scored = scoreWord(state, upper);
  state.score += scored.points;
  state.roundScore += scored.points;
  state.totalWords += 1;
  state.foundWords.unshift({ word: upper, points: scored.points, note: scored.note });
  if (!state.bestWord || scored.points > state.bestWord.points) {
    state.bestWord = { word: upper, points: scored.points };
  }
  state.lastWord = upper;
  state.current = [];
  state.message = `+${scored.points}  ${upper}${scored.note ? ' — ' + scored.note : ''}`;
  state.messageKind = 'good';
  if (scored.isHidden) {
    // Hidden word found: fresh rack, same round, timer keeps running.
    const pool = HIDDEN_WORDS.filter((w) => !state.usedHidden.includes(w));
    const hidden = pool[Math.floor(state.rand() * pool.length)];
    state.usedHidden.push(hidden);
    state.rack = dealRack(hidden, state.rand);
    state.message += '  New rack dealt!';
  }
  return { ok: true, points: scored.points, isHidden: scored.isHidden };
}

function fail(state, text) {
  state.message = text;
  state.messageKind = 'bad';
  state.current = [];
  return { ok: false, reason: text };
}

export function pickTile(state, index) {
  if (!state.rack || state.current.includes(index)) return false;
  if (state.current.length >= state.rack.letters.length) return false;
  state.current.push(index);
  return true;
}

export function unpickLast(state) {
  state.current.pop();
}

export function clearCurrent(state) {
  state.current = [];
}

export function shuffleRack(state) {
  if (!state.rack) return;
  const letters = shuffled(state.rack.letters, state.rand);
  const echoLetter = state.rack.letters[state.rack.echoIndex];
  state.rack = { ...state.rack, letters, echoIndex: letters.indexOf(echoLetter) };
  state.current = [];
}

export function tick(state) {
  if (state.screen !== 'playing') return;
  state.secondsLeft -= 1;
  if (state.secondsLeft <= 0) {
    state.secondsLeft = 0;
    endRound(state);
  }
}

export function endRound(state) {
  if (state.round >= ROUND_COUNT) {
    state.screen = 'over';
  } else {
    state.screen = 'roundEnd';
  }
}

export function nextRound(state) {
  startRound(state, state.round + 1);
}

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export { LETTER_VALUES };
