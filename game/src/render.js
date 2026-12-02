// All drawing: night garden, lantern moth, embers, ash, HUD, title and
// game-over screens. The HUD is drawn on the canvas so every screenshot
// shows score on top, lives in a corner and the wave number.
import { VIEW, MAX_WAVE } from './config.js';
import { comboMultiplier } from './scoring.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function drawBackground(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, '#1b0b38');
  g.addColorStop(0.6, '#14092b');
  g.addColorStop(1, '#0b0714');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Stars.
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 70; i++) {
    const x = (i * 173.3) % VIEW.width;
    const y = (i * 97.7) % 300;
    ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(t * 0.7 + i));
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // Distant glowing garden hills.
  ctx.fillStyle = '#1d0f42';
  ctx.beginPath(); ctx.moveTo(0, 640); ctx.quadraticCurveTo(320, 560, 640, 630);
  ctx.quadraticCurveTo(960, 690, 1280, 620); ctx.lineTo(1280, 720); ctx.lineTo(0, 720); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#241356';
  ctx.beginPath(); ctx.moveTo(0, 680); ctx.quadraticCurveTo(420, 620, 820, 675);
  ctx.quadraticCurveTo(1080, 700, 1280, 665); ctx.lineTo(1280, 720); ctx.lineTo(0, 720); ctx.closePath(); ctx.fill();
}
function drawMoth(ctx, world, t) {
  const p = world.player;
  const blink = world.player.invuln > 0 && Math.floor(t * 12) % 2 === 0;
  if (blink) return;
  const glow = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, 90);
  glow.addColorStop(0, 'rgba(255, 214, 120, 0.55)');
  glow.addColorStop(1, 'rgba(255, 214, 120, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(p.x, p.y, 90, 0, Math.PI * 2); ctx.fill();
  // Wings flap with time; body is a warm lantern.
  const flap = Math.sin(t * 18) * 0.55;
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.ellipse(p.x - 20, p.y - 8, 22, 10 + flap * 8, -0.5 - flap * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(p.x + 20, p.y - 8, 22, 10 + flap * 8, 0.5 + flap * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a1c00';
  ctx.beginPath(); ctx.ellipse(p.x, p.y, 10, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(p.x, p.y - 4, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a1c00';
  ctx.beginPath(); ctx.arc(p.x - 3, p.y - 5, 1.6, 0, Math.PI * 2); ctx.arc(p.x + 3, p.y - 5, 1.6, 0, Math.PI * 2); ctx.fill();
  if (world.shieldLeft > 0) {
    ctx.strokeStyle = 'rgba(94, 200, 255, 0.9)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y, 32, 0, Math.PI * 2); ctx.stroke();
  }
}
function drawEmber(ctx, e, t) {
  const bob = Math.sin(t * 3 + e.bob) * 4;
  const glow = ctx.createRadialGradient(e.x, e.y + bob, 2, e.x, e.y + bob, e.r * 2.4);
  glow.addColorStop(0, e.kind.glow);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(e.x, e.y + bob, e.r * 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = e.kind.color;
  ctx.beginPath(); ctx.arc(e.x, e.y + bob, e.r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.arc(e.x - 3, e.y + bob - 3, e.r * 0.28, 0, Math.PI * 2); ctx.fill();
}
function drawShard(ctx, s) {
  ctx.save();
  ctx.translate(s.x, s.y); ctx.rotate(s.spin);
  ctx.fillStyle = s.fast ? '#ff3b30' : '#8a7f8d';
  ctx.beginPath();
  ctx.moveTo(0, -s.r); ctx.lineTo(s.r * 0.8, s.r * 0.6); ctx.lineTo(0, s.r * 0.4); ctx.lineTo(-s.r * 0.8, s.r * 0.6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = s.fast ? '#ff8c1a' : '#ff5a3c';
  ctx.beginPath(); ctx.arc(0, 0, s.r * 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function drawDrifter(ctx, d) {
  ctx.fillStyle = '#b8a6c9';
  ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff5a3c';
  ctx.beginPath(); ctx.arc(d.x - 5, d.y - 3, 3, 0, Math.PI * 2); ctx.arc(d.x + 5, d.y - 3, 3, 0, Math.PI * 2); ctx.fill();
}
function drawPowerup(ctx, pu, t) {
  const pulse = 1 + Math.sin(t * 6) * 0.12;
  ctx.save();
  ctx.translate(pu.x, pu.y); ctx.scale(pulse, pulse);
  ctx.fillStyle = pu.kind === 'shield' ? '#5ec8ff' : pu.kind === 'magnet' ? '#ffe066' : '#c77dff';
  ctx.beginPath(); ctx.arc(0, 0, pu.r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14092b';
  ctx.font = 'bold 18px Verdana, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(pu.kind === 'shield' ? 'S' : pu.kind === 'magnet' ? 'M' : 'T', 0, 1);
  ctx.restore();
}
export function drawHud(ctx, scoring, world, lives) {
  // Top bar.
  ctx.fillStyle = 'rgba(8, 4, 18, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, 64);
  ctx.fillStyle = '#ffb347';
  ctx.fillRect(0, 64, VIEW.width, 3);
  // Lives, top-left corner: lantern hearts.
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 24px Verdana, sans-serif';
  ctx.fillStyle = '#ff6b9d';
  let hearts = '';
  for (let i = 0; i < Math.max(lives, 0); i++) hearts += '♥ ';
  ctx.fillText(hearts || '—', 20, 32);
  ctx.fillStyle = '#c9b8e8'; ctx.font = 'bold 15px Verdana, sans-serif';
  ctx.fillText('LIVES', 20, 52);
  // Score, top centre — the biggest number on screen.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 34px Verdana, sans-serif';
  ctx.fillText(String(scoring.score).padStart(6, '0'), VIEW.width / 2, 30);
  ctx.fillStyle = '#c9b8e8'; ctx.font = 'bold 14px Verdana, sans-serif';
  ctx.fillText('SCORE', VIEW.width / 2, 54);
  // Wave, top-right corner.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#5ec8ff'; ctx.font = 'bold 26px Verdana, sans-serif';
  ctx.fillText(`WAVE ${world.wave}/${MAX_WAVE}`, VIEW.width - 20, 30);
  ctx.fillStyle = '#c9b8e8'; ctx.font = 'bold 14px Verdana, sans-serif';
  ctx.fillText(`${world.waveCollected}/${world.waveQuota} embers`, VIEW.width - 20, 54);
  // Combo + Overdrive strip under the top bar.
  const mult = comboMultiplier(scoring);
  ctx.textAlign = 'left';
  ctx.font = 'bold 18px Verdana, sans-serif';
  ctx.fillStyle = mult >= 4 ? '#ffe066' : '#ffb347';
  ctx.fillText(mult > 1 ? `COMBO x${mult}` : 'COMBO x1', 20, 92);
  if (scoring.overdriveLeft > 0) {
    ctx.fillStyle = '#ffe066';
    ctx.fillText(`OVERDRIVE x2  ${scoring.overdriveLeft.toFixed(1)}s`, 20, 118);
  } else if (scoring.overdriveReady) {
    ctx.fillStyle = '#ffe066';
    ctx.fillText('OVERDRIVE READY — graze once more!', 20, 118);
  } else {
    ctx.fillStyle = '#9be8ff';
    ctx.fillText(`GRAZE ${scoring.grazes}/10 → OVERDRIVE`, 20, 118);
  }
  if (world.shieldLeft > 0) { ctx.fillStyle = '#5ec8ff'; ctx.fillText('SHIELD', 300, 92); }
  if (world.magnetLeft > 0) { ctx.fillStyle = '#ffe066'; ctx.fillText(`MAGNET ${Math.ceil(world.magnetLeft)}s`, 400, 92); }
  if (world.slowLeft > 0) { ctx.fillStyle = '#c77dff'; ctx.fillText(`SLOWGLOW ${Math.ceil(world.slowLeft)}s`, 520, 92); }
}
export function drawWorld(ctx, world, t) {
  for (const e of world.embers) drawEmber(ctx, e, t);
  for (const pu of world.powerups) drawPowerup(ctx, pu, t);
  for (const d of world.drifters) drawDrifter(ctx, d);
  for (const s of world.shards) drawShard(ctx, s);
  for (const pt of world.particles) {
    ctx.globalAlpha = Math.max(pt.life, 0);
    ctx.fillStyle = pt.color;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawMoth(ctx, world, t);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const f of world.floaters) {
    ctx.globalAlpha = Math.max(Math.min(f.life, 1), 0);
    ctx.font = 'bold 20px Verdana, sans-serif';
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}
export function drawTitle(ctx, best) {
  ctx.fillStyle = 'rgba(8, 4, 18, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 64px Verdana, sans-serif';
  ctx.fillText('EMBER MOTH', VIEW.width / 2, 220);
  ctx.fillStyle = '#ffb347'; ctx.font = 'bold 30px Verdana, sans-serif';
  ctx.fillText('— LANTERN RUN —', VIEW.width / 2, 275);
  ctx.fillStyle = '#ffffff'; ctx.font = '20px Verdana, sans-serif';
  ctx.fillText('Guide Luma the lantern moth. Gather embers, dodge falling ash.', VIEW.width / 2, 340);
  ctx.fillText('Graze the ash to charge OVERDRIVE — double points for 8 seconds.', VIEW.width / 2, 372);
  ctx.fillText('12 waves · 5 ember kinds · combo up to x8 · 3 lives', VIEW.width / 2, 404);
  ctx.fillStyle = '#ffe066'; ctx.font = 'bold 26px Verdana, sans-serif';
  ctx.fillText('Click or press ENTER to play', VIEW.width / 2, 470);
  ctx.fillStyle = '#c9b8e8'; ctx.font = '17px Verdana, sans-serif';
  ctx.fillText('Arrows / WASD or mouse to fly · R to restart · M to mute', VIEW.width / 2, 515);
  if (best > 0) {
    ctx.fillStyle = '#5ec8ff'; ctx.font = 'bold 20px Verdana, sans-serif';
    ctx.fillText(`BEST SCORE  ${best}`, VIEW.width / 2, 565);
  }
}
export function drawGameOver(ctx, scoring, world) {
  ctx.fillStyle = 'rgba(10, 3, 16, 0.78)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ff6b6b'; ctx.font = 'bold 58px Verdana, sans-serif';
  ctx.fillText('GAME OVER', VIEW.width / 2, 190);
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 22px Verdana, sans-serif';
  ctx.fillText(world.deathReason || 'The lantern went dark.', VIEW.width / 2, 250);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 20px Verdana, sans-serif';
  ctx.fillText('FINAL SCORE', VIEW.width / 2, 320);
  ctx.fillStyle = '#ffe066'; ctx.font = 'bold 72px Verdana, sans-serif';
  ctx.fillText(String(scoring.score), VIEW.width / 2, 385);
  ctx.fillStyle = '#c9b8e8'; ctx.font = '20px Verdana, sans-serif';
  ctx.fillText(`Wave ${world.wave}  ·  ${scoring.embersCollected} embers  ·  best combo x${scoring.bestCombo}  ·  ${scoring.grazes} grazes`, VIEW.width / 2, 460);
  ctx.fillStyle = '#ffe066'; ctx.font = 'bold 24px Verdana, sans-serif';
  ctx.fillText('Press R or click to fly again', VIEW.width / 2, 530);
}
export function drawWaveBanner(ctx, text, alpha) {
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe066'; ctx.font = 'bold 52px Verdana, sans-serif';
  ctx.fillText(text, VIEW.width / 2, 330);
  ctx.globalAlpha = 1;
}
