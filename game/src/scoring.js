// Scoring: combo multiplier, graze risk-reward and the Overdrive meter.
// One rule, learned in ten seconds: collect embers, never touch ash. The
// depth is in the risk: flying close to ash (graze) pays and charges
// Overdrive, which doubles every point while it lasts.
import { COMBO_MAX, OVERDRIVE_NEED, OVERDRIVE_SECONDS } from './config.js';
import { soundCollect, soundGraze, soundOverdrive } from './audio.js';

export function createScoring() {
  return {
    score: 0, combo: 0, bestCombo: 0, grazes: 0,
    overdriveLeft: 0, overdriveReady: false, overdriveCount: 0,
    embersCollected: 0,
  };
}
export function comboMultiplier(scoring) {
  return Math.min(1 + Math.floor(scoring.combo / 3), COMBO_MAX);
}
export function collectEmber(scoring, ember) {
  scoring.combo += 1;
  scoring.bestCombo = Math.max(scoring.bestCombo, scoring.combo);
  scoring.embersCollected += 1;
  const mult = comboMultiplier(scoring);
  let points = ember.value * mult;
  if (scoring.overdriveLeft > 0) points *= 2;
  scoring.score += points;
  soundCollect(scoring.combo);
  return points;
}
export function registerGraze(scoring) {
  scoring.grazes += 1;
  scoring.score += 5;
  soundGraze();
  if (scoring.grazes >= OVERDRIVE_NEED && scoring.overdriveLeft <= 0) {
    scoring.overdriveReady = true;
  }
}
export function triggerOverdrive(scoring) {
  // Overdrive fires automatically the moment the meter fills: no extra key
  // to learn, the reward is the risk you already took.
  if (!scoring.overdriveReady) return false;
  scoring.overdriveReady = false;
  scoring.grazes = 0;
  scoring.overdriveLeft = OVERDRIVE_SECONDS;
  scoring.overdriveCount += 1;
  soundOverdrive();
  return true;
}
export function tickOverdrive(scoring, dt) {
  if (scoring.overdriveLeft > 0) scoring.overdriveLeft = Math.max(0, scoring.overdriveLeft - dt);
}
export function breakCombo(scoring) { scoring.combo = 0; }
