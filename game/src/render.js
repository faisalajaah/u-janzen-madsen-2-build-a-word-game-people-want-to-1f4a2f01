// render.js — draws Wordforge's DOM: HUD, rack tiles, found words, overlays.
// The page is plain DOM (no canvas) so every letter stays big and readable
// in a screenshot. render(state) is the only entry point; it rebuilds the
// rack tiles and the found-words list from the state each time.

import { LETTER_VALUES, formatTime } from './state.js';

function $(id) {
  return document.getElementById(id);
}

function show(id, visible) {
  const el = $(id);
  if (el) el.classList.toggle('hidden', !visible);
}

export function render(state) {
  // HUD: score, round, target bar, timer.
  $('hud-score').textContent = state.score;
  $('hud-round').textContent = `Round ${state.round} / 3`;
  $('hud-target').textContent = `Target ${state.target}`;
  const pct = Math.min(100, Math.round((state.roundScore / state.target) * 100));
  $('hud-target-fill').style.width = `${pct}%`;
  const timeEl = $('hud-time');
  timeEl.textContent = formatTime(state.secondsLeft);
  timeEl.classList.toggle('low', state.secondsLeft <= 10 && state.screen === 'playing');

  // The rack: one big tile per letter; the echo tile glows gold.
  const rackEl = $('rack');
  rackEl.innerHTML = '';
  if (state.rack) {
    state.rack.letters.forEach((letter, i) => {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'tile';
      if (i === state.rack.echoIndex) tile.classList.add('echo');
      if (state.current.includes(i)) tile.classList.add('picked');
      tile.dataset.index = String(i);
      tile.innerHTML = `<span class="letter">${letter}</span>` +
        `<span class="value">${LETTER_VALUES[letter] || 0}</span>` +
        (i === state.rack.echoIndex ? '<span class="echo-tag">ECHO x2</span>' : '');
      tile.setAttribute('aria-label', `letter ${letter}, value ${LETTER_VALUES[letter] || 0}`);
      rackEl.appendChild(tile);
    });
  }

  // The word being typed, one slot per picked tile.
  const currentEl = $('current-word');
  currentEl.innerHTML = '';
  state.current.forEach((i) => {
    const slot = document.createElement('span');
    slot.className = 'slot';
    slot.textContent = state.rack.letters[i];
    currentEl.appendChild(slot);
  });
  if (state.current.length === 0) {
    const hint = document.createElement('span');
    hint.className = 'slot-hint';
    hint.textContent = 'Type or click letters…';
    currentEl.appendChild(hint);
  }

  // Feedback line: green for a scored word, red for a rejected one.
  const msgEl = $('message');
  msgEl.textContent = state.message || '';
  msgEl.className = 'message' + (state.messageKind ? ` ${state.messageKind}` : '');

  // Words found this round, newest first, with their points.
  const listEl = $('found-list');
  listEl.innerHTML = '';
  state.foundWords.forEach((entry) => {
    const li = document.createElement('li');
    li.innerHTML = `<span class="found-word">${entry.word}</span>` +
      `<span class="found-note">${entry.note || ''}</span>` +
      `<span class="found-points">+${entry.points}</span>`;
    listEl.appendChild(li);
  });
  $('found-count').textContent = `${state.foundWords.length} word${state.foundWords.length === 1 ? '' : 's'} this round`;

  // Round-end overlay: did the round hit its target?
  show('screen-roundend', state.screen === 'roundEnd');
  if (state.screen === 'roundEnd') {
    $('roundend-score').textContent = state.roundScore;
    $('roundend-target').textContent = state.target;
    $('roundend-note').textContent =
      state.roundScore >= state.target
        ? 'Target smashed — on to the next rack!'
        : 'Target missed — but the run goes on. Next rack!';
  }

  // Game-over overlay: final score, words found, best word, restart.
  show('screen-over', state.screen === 'over');
  if (state.screen === 'over') {
    $('over-score').textContent = state.score;
    $('over-words').textContent = state.totalWords;
    $('over-best').textContent = state.bestWord
      ? `${state.bestWord.word} (+${state.bestWord.points})`
      : '—';
    const overList = $('over-list');
    overList.innerHTML = '';
    state.foundWords.forEach((entry) => {
      const li = document.createElement('li');
      li.innerHTML = `<span class="found-word">${entry.word}</span>` +
        `<span class="found-points">+${entry.points}</span>`;
      overList.appendChild(li);
    });
  }

  // Title screen holds the how-to-play panel; the play area hides under it.
  show('screen-title', state.screen === 'title');
  show('play-area', state.screen !== 'title');
}
