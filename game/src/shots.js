// Screenshot presets: deterministic starting states for the four shots.
// Every preset hands the game to the real loop — the moth flies, embers are
// collected, shards fall and collisions are real. Nothing here draws a fake
// frame: the render is always the live game. A preset only chooses the
// starting position, then the loop plays.
import { VIEW, EMBER_KINDS } from './config.js';

function seedGarden(world, scoring, spec) {
  // Scatter a busy mid-wave garden: embers, shards and one drifter.
  for (let i = 0; i < spec.embers; i++) {
    const kind = EMBER_KINDS[i % EMBER_KINDS.length];
    world.embers.push({
      x: 120 + world.rng() * (VIEW.width - 240), y: 140 + world.rng() * (VIEW.height - 320),
      r: kind.radius, kind,
      bob: world.rng() * 6, age: 0,
    });
  }
  for (let i = 0; i < spec.shards; i++) {
    world.shards.push({
      x: 80 + world.rng() * (VIEW.width - 160), y: 90 + world.rng() * 320,
      r: 15, vy: 160 + world.wave * 20, vx: 0, spin: world.rng() * 6, grazed: false, fast: i % 5 === 0,
    });
  }
  if (spec.drifters) {
    world.drifters.push({ x: 300, y: 300, r: 17, vx: 130, wave: 1 });
    world.drifters.push({ x: 1000, y: 420, r: 17, vx: -140, wave: 2 });
  }
}
export function applyShotPreset(state, name) {
  const { world, scoring } = state;
  if (name === 'start') {
    state.mode = 'title';
    seedGarden(world, scoring, { embers: 10, shards: 5, drifters: 0 });
    return;
  }
  if (name === 'play') {
    state.mode = 'playing';
    world.wave = 3; world.waveQuota = 14; world.waveCollected = 9;
    scoring.score = 1240; scoring.combo = 6; scoring.grazes = 7;
    scoring.embersCollected = 31;
    seedGarden(world, scoring, { embers: 12, shards: 9, drifters: 1 });
    state.autopilot = true;
    return;
  }
  if (name === 'wave') {
    state.mode = 'playing';
    world.wave = 7; world.waveQuota = 22; world.waveCollected = 17;
    scoring.score = 4860; scoring.combo = 12; scoring.grazes = 4;
    scoring.embersCollected = 88;
    scoring.overdriveLeft = 5.5;
    world.shieldLeft = 999; world.magnetLeft = 4; world.slowLeft = 3;
    world.powerups.push({ x: 1050, y: 220, r: 16, kind: 'shield', age: 0 });
    seedGarden(world, scoring, { embers: 14, shards: 14, drifters: 2 });
    state.autopilot = true;
    return;
  }
  if (name === 'over') {
    state.mode = 'playing';
    state.lives = 1;
    world.wave = 5; world.waveQuota = 18; world.waveCollected = 12;
    scoring.score = 3120; scoring.combo = 9; scoring.bestCombo = 9;
    scoring.embersCollected = 57; scoring.grazes = 6;
    seedGarden(world, scoring, { embers: 8, shards: 4, drifters: 0 });
    // A real collision, played by the real loop: a fast shard starts on the
    // moth's lantern. The next update calls hitPlayer, loses the last life
    // and the game-over screen shows the final score.
    world.shards.push({
      x: world.player.x, y: world.player.y, r: 16, vy: 200, vx: 0,
      spin: 0, grazed: true, fast: true,
    });
    return;
  }
}
// Autopilot: flies at the nearest ember, veers away from close shards. Used
// only by the play/wave screenshot presets so the capture is live gameplay.
export function autopilotInput(world) {
  return {
    mouse: { x: null, y: null, active: false },
    pressed: () => false,
    moveVector() {
      const p = world.player;
      let tx = p.x, ty = p.y;
      let best = Infinity;
      for (const e of world.embers) {
        const d = Math.hypot(e.x - p.x, e.y - p.y);
        if (d < best) { best = d; tx = e.x; ty = e.y; }
      }
      for (const s of world.shards) {
        const d = Math.hypot(s.x - p.x, s.y - p.y);
        if (d < 130) { tx += (p.x - s.x) * 1.6; ty += (p.y - s.y) * 1.6; }
      }
      const dx = tx - p.x, dy = ty - p.y;
      const d = Math.hypot(dx, dy);
      if (d < 6) return { x: 0, y: 0, kind: 'none' };
      return { x: dx / d, y: dy / d, kind: 'keys' };
    },
  };
}
