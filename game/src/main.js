// Ember Moth — Lantern Run: state machine and frame loop.
// Title → playing → game over, with instant restart. The loop reads input,
// steps the world, ticks the scorer and draws every frame.
import { VIEW, LIVES_START, MAX_WAVE } from './config.js';
import { createInput, } from './input.js';
import { createWorld, updateWorld } from './world.js';
import { createScoring, tickOverdrive } from './scoring.js';
import { drawBackground, drawHud, drawWorld, drawTitle, drawGameOver, drawWaveBanner } from './render.js';
import { applyShotPreset, autopilotInput } from './shots.js';
import { toggleMute, soundWave, soundGameOver } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '20261201');
const shot = params.get('shot');
const input = createInput(canvas);

const state = {
  mode: 'title',
  world: createWorld(seed),
  scoring: createScoring(),
  lives: LIVES_START,
  best: 0,
  autopilot: false,
  banner: '',
  bannerLeft: 0,
  lastWave: 1,
  startedAt: performance.now(),
};
window.__emberMoth = state;

function startGame() {
  state.world = createWorld((seed + Math.floor(Math.random() * 100000)) >>> 0);
  state.scoring = createScoring();
  state.lives = LIVES_START;
  state.mode = 'playing';
  state.banner = 'WAVE 1 — GATHER THE EMBERS';
  state.bannerLeft = 2.2;
  state.lastWave = 1;
  state.autopilot = false;
  soundWave();
}
function endGame() {
  state.mode = 'over';
  state.best = Math.max(state.best, state.scoring.score);
  soundGameOver();
}
function loseLife() {
  state.lives -= 1;
  if (state.lives <= 0) endGame();
}
if (shot) {
  // Screenshot preset: deterministic garden, then the real loop plays.
  applyShotPreset(state, shot);
  state.lastWave = state.world.wave;
  if (shot === 'start') state.best = 3120;
} else if (params.get('autostart')) {
  // Test hook: skip the title screen and start playing at once, so an
  // automated check can watch the live loop without sending keys.
  startGame();
} else {
  state.banner = '';
}
window.addEventListener('keydown', (e) => {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (k === 'm') { toggleMute(); return; }
  if (k === 'r') { if (state.mode !== 'title') startGame(); return; }
  if ((k === 'Enter' || k === ' ') && state.mode === 'title') startGame();
  if ((k === 'Enter' || k === ' ') && state.mode === 'over') startGame();
});
canvas.addEventListener('mousedown', () => {
  if (state.mode === 'title' || state.mode === 'over') startGame();
});

let last = performance.now();
let elapsed = 0;
function frame(now) {
  // Clamp dt to [0, 0.05]: a negative step (clock jump) must never inflate
  // a timer, and a long tab-switch pause must not teleport the moth.
  const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05);
  last = now;
  elapsed += dt;
  if (state.bannerLeft > 0) state.bannerLeft -= dt;
  if (state.mode === 'playing') {
    const activeInput = state.autopilot ? autopilotInput(state.world) : input;
    const result = updateWorld(state.world, state.scoring, activeInput, dt);
    tickOverdrive(state.scoring, dt);
    if (result === 'hit') loseLife();
    if (state.world.wave !== state.lastWave) {
      state.lastWave = state.world.wave;
      state.banner = state.world.wave > MAX_WAVE
        ? 'THE GARDEN IS YOURS — KEEP FLYING'
        : `WAVE ${state.world.wave} — FASTER ASH`;
      state.bannerLeft = 2.2;
    }
  }
  drawBackground(ctx, elapsed);
  if (state.mode === 'title') {
    drawWorld(ctx, state.world, elapsed);
    drawHud(ctx, state.scoring, state.world, state.lives);
    drawTitle(ctx, state.best);
  } else {
    drawWorld(ctx, state.world, elapsed);
    drawHud(ctx, state.scoring, state.world, state.lives);
    if (state.mode === 'playing' && state.bannerLeft > 0 && state.banner) drawWaveBanner(ctx, state.banner, Math.min(state.bannerLeft, 1));
    if (state.mode === 'over') drawGameOver(ctx, state.scoring, state.world);
  }
  if (params.get('debug')) {
    document.title = JSON.stringify({ mode: state.mode, lives: state.lives, score: state.scoring.score,
      magnet: state.world.magnetLeft, slow: state.world.slowLeft, wave: state.world.wave,
      powerups: state.world.powerups.length, shards: state.world.shards.length });
  }
  window.__emberMothReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
