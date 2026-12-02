// Seeded random numbers (mulberry32) so a screenshot preset replays the
// same garden every time while real play stays unpredictable.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function pickWeighted(rng, kinds) {
  let total = 0;
  for (const k of kinds) total += k.weight;
  let roll = rng() * total;
  for (const k of kinds) { roll -= k.weight; if (roll <= 0) return k; }
  return kinds[0];
}
