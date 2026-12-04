// sound.js — tiny WebAudio beeps, generated in code, no audio files.
// One short tone per event; silent until the player first interacts, as
// browsers require. A mute toggle lives on the page.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function tone(freq, ms, kind, gain) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = kind || 'sine';
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain || 0.06, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + ms / 1000);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + ms / 1000);
  } catch (_e) {
    // Sound is decoration; a browser without audio still plays fine.
  }
}

export function beepPick() {
  tone(620, 60, 'sine', 0.05);
}

export function beepGood() {
  tone(660, 90, 'sine', 0.07);
  setTimeout(() => tone(880, 120, 'sine', 0.07), 80);
}

export function beepBad() {
  tone(180, 140, 'square', 0.04);
}

export function beepHidden() {
  [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 140, 'sine', 0.07), i * 90));
}
