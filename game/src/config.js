// Ember Moth — Lantern Run: every tunable number lives here so the wave
// director, the scorer and the renderer all read one truth.
export const VIEW = { width: 1280, height: 720 };
export const PLAYER = { radius: 20, speed: 460, startX: 640, startY: 560 };
export const LIVES_START = 3;
export const MAX_WAVE = 12;
// Five ember kinds: the rarer the ember, the more it pays. Value is the base
// score before the combo multiplier and before Overdrive doubling.
export const EMBER_KINDS = [
  { key: 'amber',  color: '#ffb347', glow: '#ff8c1a', value: 10,  radius: 11, weight: 46 },
  { key: 'rose',   color: '#ff6b9d', glow: '#ff2e7e', value: 25,  radius: 12, weight: 26 },
  { key: 'azure',  color: '#5ec8ff', glow: '#1e90ff', value: 40,  radius: 12, weight: 16 },
  { key: 'gold',   color: '#ffe066', glow: '#ffc400', value: 100, radius: 14, weight: 9 },
  { key: 'violet', color: '#c77dff', glow: '#9d4edd', value: 150, radius: 15, weight: 3 },
];
export const POWERUP_KINDS = ['shield', 'magnet', 'slowglow'];
export const COMBO_MAX = 8;
export const OVERDRIVE_NEED = 10; // grazes needed to fill the Overdrive meter
export const OVERDRIVE_SECONDS = 8;
export const MAGNET_SECONDS = 6;
export const SLOWGLOW_SECONDS = 5;
// Wave table: quota of embers to clear the wave, shard spawn rate and speed.
export function waveSpec(wave) {
  const w = Math.min(Math.max(wave, 1), MAX_WAVE);
  return {
    quota: 8 + w * 2,
    shardEveryMs: Math.max(1500 - w * 95, 420),
    shardSpeed: 120 + w * 22,
    emberEveryMs: Math.max(900 - w * 30, 480),
    drifters: w >= 4 ? Math.min(w - 3, 4) : 0, // sideways cinder drifters
  };
}
