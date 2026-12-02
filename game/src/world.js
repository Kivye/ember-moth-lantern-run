// The garden: embers to collect, ash shards to dodge, drifters, power-ups
// and the wave director that escalates them. Every death names its cause.
import { VIEW, PLAYER, EMBER_KINDS, POWERUP_KINDS, MAX_WAVE, waveSpec } from './config.js';
import { makeRng, pickWeighted } from './rng.js';
import { collectEmber, registerGraze, triggerOverdrive, breakCombo } from './scoring.js';
import { soundHit, soundWave, soundPowerup } from './audio.js';

export function createWorld(seed) {
  return {
    rng: makeRng(seed),
    player: { x: PLAYER.startX, y: PLAYER.startY, r: PLAYER.radius, vx: 0, vy: 0, invuln: 0 },
    embers: [], shards: [], drifters: [], powerups: [], particles: [], floaters: [],
    wave: 1, waveQuota: waveSpec(1).quota, waveCollected: 0,
    emberTimer: 0, shardTimer: 0, powerupTimer: 9000,
    shieldLeft: 0, magnetLeft: 0, slowLeft: 0,
    deathReason: '', timeAlive: 0,
  };
}
function spawnEmber(world) {
  const kind = pickWeighted(world.rng, EMBER_KINDS);
  world.embers.push({
    x: 60 + world.rng() * (VIEW.width - 120), y: 90 + world.rng() * (VIEW.height - 260),
    r: kind.radius, kind, bob: world.rng() * Math.PI * 2, age: 0,
  });
}
function spawnShard(world, spec) {
  const fast = world.rng() < 0.15 + world.wave * 0.01;
  world.shards.push({
    x: 40 + world.rng() * (VIEW.width - 80), y: -30,
    r: fast ? 12 : 15 + world.rng() * 10,
    vy: spec.shardSpeed * (0.8 + world.rng() * 0.5) * (fast ? 1.6 : 1),
    vx: (world.rng() - 0.5) * 60, spin: world.rng() * Math.PI * 2,
    grazed: false, fast,
  });
}
function spawnDrifter(world) {
  const fromLeft = world.rng() < 0.5;
  world.drifters.push({
    x: fromLeft ? -30 : VIEW.width + 30, y: 120 + world.rng() * (VIEW.height - 280),
    r: 17, vx: (fromLeft ? 1 : -1) * (90 + world.wave * 12), wave: world.rng() * Math.PI * 2,
  });
}
function spawnPowerup(world) {
  const kind = POWERUP_KINDS[Math.floor(world.rng() * POWERUP_KINDS.length)];
  world.powerups.push({
    x: 80 + world.rng() * (VIEW.width - 160), y: 120 + world.rng() * (VIEW.height - 300),
    r: 16, kind, age: 0,
  });
}
function burst(world, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = world.rng() * Math.PI * 2;
    const s = 60 + world.rng() * 160;
    world.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.5 + world.rng() * 0.4, color });
  }
}
function floater(world, x, y, text, color) {
  world.floaters.push({ x, y, text, color, life: 1.1 });
}
function hitPlayer(world, scoring, reason) {
  if (world.player.invuln > 0) return false;
  if (world.shieldLeft > 0) {
    world.shieldLeft = 0;
    world.player.invuln = 1.2;
    burst(world, world.player.x, world.player.y, '#5ec8ff', 18);
    floater(world, world.player.x, world.player.y - 30, 'SHIELD SAVED YOU', '#5ec8ff');
    soundHit();
    return false;
  }
  breakCombo(scoring);
  world.deathReason = reason;
  world.player.invuln = 1.5;
  burst(world, world.player.x, world.player.y, '#ff5a3c', 26);
  soundHit();
  return true; // a life is lost
}
function applyPowerup(world, p) {
  if (p.kind === 'shield') { world.shieldLeft = 999; floater(world, world.player.x, world.player.y - 30, 'SHIELD!', '#5ec8ff'); }
  if (p.kind === 'magnet') { world.magnetLeft = 6; floater(world, world.player.x, world.player.y - 30, 'MAGNET 6s', '#ffe066'); }
  if (p.kind === 'slowglow') { world.slowLeft = 5; floater(world, world.player.x, world.player.y - 30, 'SLOWGLOW 5s', '#c77dff'); }
  soundPowerup();
}
function clearWave(world, scoring) {
  const bonus = 50 * world.wave;
  scoring.score += bonus;
  floater(world, VIEW.width / 2, 300, `WAVE ${world.wave} CLEAR  +${bonus}`, '#ffe066');
  soundWave();
  if (world.wave >= MAX_WAVE) {
    world.waveCollected = 0;
    world.waveQuota = waveSpec(world.wave).quota;
    return;
  }
  world.wave += 1;
  world.waveCollected = 0;
  world.waveQuota = waveSpec(world.wave).quota;
  world.shards.length = 0;
  world.drifters.length = 0;
}
export function updateWorld(world, scoring, input, dt) {
  const spec = waveSpec(world.wave);
  world.timeAlive += dt;
  const slow = world.slowLeft > 0 ? 0.55 : 1;
  world.slowLeft = Math.max(0, world.slowLeft - dt);
  world.magnetLeft = Math.max(0, world.magnetLeft - dt);
  if (world.player.invuln > 0) world.player.invuln -= dt;

  // --- player movement: keyboard vector, or steer toward the mouse ---
  const mv = input.moveVector();
  const p = world.player;
  if (mv.kind === 'keys') {
    const len = Math.hypot(mv.x, mv.y) || 1;
    p.vx = (mv.x / len) * PLAYER.speed; p.vy = (mv.y / len) * PLAYER.speed;
    p.x += p.vx * dt; p.y += p.vy * dt;
  } else if (mv.kind === 'mouse' && input.mouse.x !== null) {
    const dx = input.mouse.x - p.x, dy = input.mouse.y - p.y;
    const d = Math.hypot(dx, dy);
    if (d > 4) { p.x += (dx / d) * Math.min(PLAYER.speed * dt, d); p.y += (dy / d) * Math.min(PLAYER.speed * dt, d); }
  }
  p.x = Math.max(24, Math.min(VIEW.width - 24, p.x));
  p.y = Math.max(84, Math.min(VIEW.height - 24, p.y));

  // --- spawners ---
  world.emberTimer -= dt * 1000;
  if (world.emberTimer <= 0) { spawnEmber(world); world.emberTimer = spec.emberEveryMs; }
  world.shardTimer -= dt * 1000;
  if (world.shardTimer <= 0) { spawnShard(world, spec); world.shardTimer = spec.shardEveryMs; }
  if (world.drifters.length < spec.drifters && world.rng() < dt * 0.5) spawnDrifter(world);
  world.powerupTimer -= dt * 1000;
  if (world.powerupTimer <= 0) { spawnPowerup(world); world.powerupTimer = 14000 + world.rng() * 8000; }

  // --- embers: bob, magnet pull, collect ---
  for (let i = world.embers.length - 1; i >= 0; i--) {
    const e = world.embers[i];
    e.age += dt;
    if (world.magnetLeft > 0) {
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
      if (d < 260) { e.x += (dx / d) * 320 * dt; e.y += (dy / d) * 320 * dt; }
    }
    if (Math.hypot(p.x - e.x, p.y - e.y) < p.r + e.r) {
      const pts = collectEmber(scoring, e.kind);
      burst(world, e.x, e.y, e.kind.color, 10);
      floater(world, e.x, e.y - 18, `+${pts}`, e.kind.color);
      world.embers.splice(i, 1);
      world.waveCollected += 1;
      if (world.waveCollected >= world.waveQuota) clearWave(world, scoring);
    }
  }

  // --- shards: fall, graze, hit ---
  for (let i = world.shards.length - 1; i >= 0; i--) {
    const s = world.shards[i];
    s.y += s.vy * slow * dt; s.x += s.vx * dt; s.spin += dt * 3;
    if (s.y > VIEW.height + 40 || s.x < -50 || s.x > VIEW.width + 50) { world.shards.splice(i, 1); continue; }
    const d = Math.hypot(p.x - s.x, p.y - s.y);
    if (!s.grazed && d < p.r + s.r + 26 && d >= p.r + s.r) {
      s.grazed = true;
      registerGraze(scoring);
      floater(world, s.x, s.y - 20, 'GRAZE +5', '#9be8ff');
      if (triggerOverdrive(scoring)) floater(world, p.x, p.y - 44, 'OVERDRIVE x2!', '#ffe066');
    }
    if (d < p.r + s.r - 4) {
      if (hitPlayer(world, scoring, s.fast ? 'Caught by a fast ember-shard' : 'Hit by falling ash')) return 'hit';
      world.shards.splice(i, 1);
    }
  }

  // --- drifters: cross the garden sideways, same graze/hit rules ---
  for (let i = world.drifters.length - 1; i >= 0; i--) {
    const d0 = world.drifters[i];
    d0.x += d0.vx * slow * dt; d0.y += Math.sin(d0.wave += dt * 2) * 30 * dt;
    if (d0.x < -50 || d0.x > VIEW.width + 50) { world.drifters.splice(i, 1); continue; }
    if (Math.hypot(p.x - d0.x, p.y - d0.y) < p.r + d0.r - 4) {
      if (hitPlayer(world, scoring, 'Clipped by a cinder drifter')) return 'hit';
      world.drifters.splice(i, 1);
    }
  }

  // --- power-ups ---
  for (let i = world.powerups.length - 1; i >= 0; i--) {
    const pu = world.powerups[i];
    pu.age += dt;
    if (pu.age > 9) { world.powerups.splice(i, 1); continue; }
    if (Math.hypot(p.x - pu.x, p.y - pu.y) < p.r + pu.r + 4) {
      applyPowerup(world, pu);
      world.powerups.splice(i, 1);
    }
  }

  // --- particles and floating score text ---
  for (let i = world.particles.length - 1; i >= 0; i--) {
    const pt = world.particles[i];
    pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
    if (pt.life <= 0) world.particles.splice(i, 1);
  }
  for (let i = world.floaters.length - 1; i >= 0; i--) {
    const f = world.floaters[i];
    f.y -= 34 * dt; f.life -= dt;
    if (f.life <= 0) world.floaters.splice(i, 1);
  }
  return null;
}
