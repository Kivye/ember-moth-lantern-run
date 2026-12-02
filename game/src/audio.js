// Tiny WebAudio synth: every sound is generated, no audio files, no network.
// The game must stay silent until the player first interacts (browser rule),
// so the context is created lazily on the first key or click.
let ctx = null;
let muted = false;
let gestureSeen = false;
// Browsers only let audio start after a user gesture: arm the context on
// the first key or click, and stay silent (no warnings) before that.
window.addEventListener('keydown', armAudio, { once: false });
window.addEventListener('mousedown', armAudio, { once: false });
function armAudio() {
  gestureSeen = true;
  audioCtx();
}
function audioCtx() {
  if (!gestureSeen) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}
export function toggleMute() { muted = !muted; return muted; }
function blip(freqStart, freqEnd, seconds, kind, loud) {
  if (muted) return;
  const ac = audioCtx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = kind;
  osc.frequency.setValueAtTime(freqStart, ac.currentTime);
  osc.frequency.exponentialRampToValueAtTime(Math.max(freqEnd, 1), ac.currentTime + seconds);
  gain.gain.setValueAtTime(loud, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + seconds);
  osc.connect(gain).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + seconds);
}
export function soundCollect(combo) {
  // Pitch climbs with the combo so a hot streak is audible.
  blip(520 + combo * 55, 780 + combo * 55, 0.12, 'sine', 0.16);
}
export function soundGraze() { blip(1200, 900, 0.07, 'triangle', 0.08); }
export function soundHit() { blip(220, 55, 0.35, 'sawtooth', 0.22); }
export function soundWave() { blip(330, 660, 0.3, 'sine', 0.14); blip(660, 990, 0.3, 'sine', 0.10); }
export function soundOverdrive() { blip(440, 1760, 0.45, 'square', 0.08); }
export function soundPowerup() { blip(880, 1320, 0.18, 'triangle', 0.14); }
export function soundGameOver() { blip(392, 98, 0.9, 'sawtooth', 0.16); }
