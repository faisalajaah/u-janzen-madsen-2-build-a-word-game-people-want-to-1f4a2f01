// main.js — Wordforge wiring: keyboard + mouse input, the round timer,
// shot modes (?shot=start|play|end) and the start/restart buttons.
// The game state lives in state.js, the drawing in render.js; this file only
// connects the page to them.

import { newGame, startRound, submitWord, pickTile, unpickLast, clearCurrent, shuffleRack, tick, nextRound } from './state.js';
import { render } from './render.js';
import { shotFor } from './shots.js';
import { beepPick, beepGood, beepBad, beepHidden, setMuted, isMuted } from './sound.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '1');

let state = shotName ? (shotFor(shotName, seed) || newGame(seed)) : newGame(seed);
let timerId = null;

function draw() {
  render(state);
}

function stopTimer() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

function startTimer() {
  stopTimer();
  timerId = setInterval(() => {
    tick(state);
    draw();
    if (state.screen !== 'playing') stopTimer();
  }, 1000);
}

function beginGame() {
  state = newGame(seed);
  startRound(state, 1);
  startTimer();
  draw();
}

function submitCurrent() {
  if (state.screen !== 'playing') return;
  const before = state.foundWords.length;
  const result = submitWord(state);
  if (result.ok) {
    if (result.isHidden) beepHidden();
    else beepGood();
  } else {
    beepBad();
  }
  draw();
  void before;
}

// Keyboard: type a rack letter to pick its tile, Enter submits, Backspace
// unpicks one letter, Escape clears the word being typed.
document.addEventListener('keydown', (event) => {
  if (state.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    beginGame();
    return;
  }
  if (state.screen === 'over' && event.key === 'Enter') {
    beginGame();
    return;
  }
  if (state.screen === 'roundEnd' && event.key === 'Enter') {
    nextRound(state);
    startTimer();
    draw();
    return;
  }
  if (state.screen !== 'playing') return;
  const key = event.key.toUpperCase();
  if (key === 'ENTER') {
    submitCurrent();
  } else if (key === 'BACKSPACE') {
    unpickLast(state);
    draw();
  } else if (key === 'ESCAPE') {
    clearCurrent(state);
    draw();
  } else if (/^[A-Z]$/.test(key)) {
    // Pick the first still-free tile holding that letter.
    const index = state.rack.letters.findIndex(
      (letter, i) => letter === key && !state.current.includes(i),
    );
    if (index !== -1) {
      pickTile(state, index);
      beepPick();
      draw();
    }
  }
});

// Mouse: click a rack tile to add its letter, buttons to submit, clear or
// shuffle the rack. Tiles are rebuilt on every render, so clicks delegate.
document.getElementById('rack').addEventListener('click', (event) => {
  const tile = event.target.closest('.tile');
  if (!tile || state.screen !== 'playing') return;
  if (pickTile(state, Number(tile.dataset.index))) {
    beepPick();
    draw();
  }
});

document.getElementById('btn-submit').addEventListener('click', submitCurrent);
document.getElementById('btn-clear').addEventListener('click', () => {
  clearCurrent(state);
  draw();
});
document.getElementById('btn-shuffle').addEventListener('click', () => {
  shuffleRack(state);
  draw();
});
document.getElementById('btn-start').addEventListener('click', beginGame);
document.getElementById('btn-next').addEventListener('click', () => {
  nextRound(state);
  startTimer();
  draw();
});
document.getElementById('btn-again').addEventListener('click', beginGame);
document.getElementById('btn-mute').addEventListener('click', (event) => {
  setMuted(!isMuted());
  event.currentTarget.textContent = isMuted() ? 'Sound: off' : 'Sound: on';
});

// Shot modes render once and never start the timer: the screenshot is the
// state itself. The live game starts on the title screen.
if (shotName) {
  stopTimer();
  draw();
} else {
  draw();
}
