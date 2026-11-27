import { Terrain } from './terrain.js';
import { newPlane, stepPlane, drawPlane, PLANE } from './plane.js';
import { MISSIONS, buildRings, checkRing, checkLanding, missionScore, missionProgress } from './missions.js';
import { createInput } from './input.js';
import { SoundBank } from './audio.js';
import { drawHud } from './hud.js';
import { applyShot } from './shots.js';
import { clamp } from './rng.js';

const SCALE = 0.55;
const W = 1280;
const H = 720;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const hintEl = document.getElementById('hint');
const params = new URLSearchParams(window.location.search);
const seed = parseInt(params.get('seed') || '1', 10) || 1;
const shot = params.get('shot') || '';

const terrain = new Terrain(seed);
const input = createInput(canvas);
const sound = new SoundBank();

const game = {
  seed,
  missions: MISSIONS,
  missionIndex: 0,
  state: {
    phase: 'title',
    mission: MISSIONS[0],
    rings: buildRings(MISSIONS[0], seed),
    ringsHit: 0,
    score: 0,
    elapsed: 0,
    flash: '',
    flashColor: '#ffd34d',
    flashUntil: 0,
    storm: false,
    finalScore: 0,
    best: 0,
  },
  plane: newPlane(),
  time: 0,
  paused: false,
};

function startMission(index) {
  game.missionIndex = index;
  const mission = MISSIONS[index];
  game.state.mission = mission;
  game.state.rings = buildRings(mission, seed + index * 13);
  game.state.ringsHit = 0;
  game.state.score = 0;
  game.state.elapsed = 0;
  game.state.flash = '';
  game.state.storm = mission.storm;
  game.state.finalScore = 0;
  game.plane = newPlane();
  game.plane.fuel = mission.fuelStart;
  game.plane.x = 500;
  game.state.phase = 'flying';
  if (hintEl) hintEl.style.display = 'none';
  sound.ensure();
  sound.startEngine();
}

function setFlash(text, color) {
  game.state.flash = text;
  game.state.flashColor = color || '#ffd34d';
  game.state.flashUntil = game.time + 2.2;
}

function update(dt) {
  const s = game.state;
  const p = game.plane;
  if (s.phase !== 'flying') return;
  s.elapsed += dt;
  stepPlane(p, input, dt, (x) => terrain.groundHeight(x));
  sound.setEngine(p.throttle, p.speed);
  const hit = checkRing(s, p);
  if (hit) {
    setFlash('RING ' + s.ringsHit + '/' + s.rings.length + '  +250', '#ffd34d');
    sound.chime();
  }
  if (p.damage >= PLANE.maxDamage) {
    s.phase = 'crashed';
    sound.thud();
    sound.stopEngine();
    setFlash('', '#ff5a4d');
    return;
  }
  if (p.fuel <= 0 && p.onGround && p.speed < 2) {
    s.phase = 'crashed';
    sound.thud();
    sound.stopEngine();
    return;
  }
  if (checkLanding(s, p, terrain)) {
    const progress = missionProgress(s);
    if (progress.done >= progress.total) {
      s.finalScore = missionScore(s, p, s.elapsed);
      s.best = Math.max(s.best, s.finalScore);
      s.phase = 'landed';
      sound.fanfare();
      sound.stopEngine();
    } else {
      setFlash('LANDING EARLY — ' + (progress.total - progress.done) + ' RINGS LEFT', '#ff5a4d');
      p.damage += 4;
    }
  }
  if (p.x > terrain.destEnd + 600 && !p.onGround) {
    setFlash('TURN BACK — RANTEPAO IS BEHIND YOU', '#ff5a4d');
  }
  if (game.time > s.flashUntil) s.flash = '';
}

function drawRings() {
  const s = game.state;
  const p = game.plane;
  const horizonY = H * 0.62;
  for (const ring of s.rings) {
    const sx = (ring.x - p.x) * SCALE + W / 2;
    if (sx < -120 || sx > W + 120) continue;
    const sy = horizonY - (ring.alt - p.alt) * 0.9;
    if (sy < -60 || sy > H) continue;
    const depth = clamp(1 - Math.abs(ring.x - p.x) / 2400, 0.25, 1);
    const r = ring.r * depth * 1.6 + 14;
    ctx.save();
    ctx.globalAlpha = ring.passed ? 0.3 : 1;
    ctx.strokeStyle = ring.passed ? '#9fe8b8' : '#ffd34d';
    ctx.lineWidth = 7;
    ctx.shadowColor = '#ffb703';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx, sy, r - 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawBeacon() {
  const s = game.state;
  const p = game.plane;
  const horizonY = H * 0.62;
  const dx = terrain.destStart + 260 - p.x;
  if (dx < -400 || dx > 2600) return;
  const sx = dx * SCALE + W / 2;
  const sy = horizonY - (120 - p.alt) * 0.9;
  const pulse = 0.6 + 0.4 * Math.sin(game.time * 4);
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.strokeStyle = '#37e08a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(sx, sy + 70);
  ctx.lineTo(sx, sy - 30);
  ctx.stroke();
  ctx.fillStyle = '#37e08a';
  ctx.beginPath();
  ctx.arc(sx, sy - 36, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = 'bold 13px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#eafff3';
  ctx.fillText('RANTEPAO  ' + Math.max(0, Math.round(dx)) + ' m', sx, sy - 52);
  ctx.restore();
}

function drawTitle() {
  ctx.fillStyle = 'rgba(6, 20, 28, 0.45)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 58px "Segoe UI", Arial, sans-serif';
  ctx.fillText('NUSANTARA', W / 2, 150);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 58px "Segoe UI", Arial, sans-serif';
  ctx.fillText('RIDGE RUNNER', W / 2, 214);
  ctx.fillStyle = '#8fd8f2';
  ctx.font = '20px "Segoe UI", Arial, sans-serif';
  ctx.fillText('A flight game over the green valleys of Sulawesi — rings, courier runs, storms.', W / 2, 252);
  ctx.fillStyle = 'rgba(8, 24, 32, 0.78)';
  ctx.beginPath();
  ctx.roundRect(W / 2 - 330, 300, 660, 150, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 220, 255, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px "Segoe UI", Arial, sans-serif';
  ctx.fillText('1 — RING RUN      2 — COURIER      3 — STORM RESCUE', W / 2, 336);
  ctx.fillStyle = '#dff3fa';
  ctx.font = '15px "Segoe UI", Arial, sans-serif';
  ctx.fillText('W/S throttle  ·  Arrow keys climb, descend and steer  ·  mouse steers too', W / 2, 372);
  ctx.fillText('Fly through the gold rings, mind your fuel and hull, land soft on the strip.', W / 2, 400);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 19px "Segoe UI", Arial, sans-serif';
  const blink = Math.sin(game.time * 3) > -0.2;
  if (blink) ctx.fillText('PRESS 1, 2 OR 3 TO FLY', W / 2, 500);
  if (game.state.best > 0) {
    ctx.fillStyle = '#8fd8f2';
    ctx.font = '15px "Segoe UI", Arial, sans-serif';
    ctx.fillText('Best score this session: ' + game.state.best, W / 2, 536);
  }
}

function drawEnd(title, lines, color) {
  ctx.fillStyle = 'rgba(6, 20, 28, 0.6)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.font = 'bold 52px "Segoe UI", Arial, sans-serif';
  ctx.fillText(title, W / 2, 240);
  ctx.fillStyle = '#ffffff';
  ctx.font = '19px "Segoe UI", Arial, sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, W / 2, 300 + i * 34));
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 18px "Segoe UI", Arial, sans-serif';
  ctx.fillText('PRESS R TO FLY AGAIN  ·  1 / 2 / 3 FOR ANOTHER MISSION', W / 2, 470);
}

function render() {
  const p = game.plane;
  const s = game.state;
  const horizonY = H * 0.62;
  terrain.drawSky(ctx, W, H, p.x, game.time);
  terrain.drawGround(ctx, W, H, p.x, p.alt, SCALE, horizonY);
  drawRings();
  drawBeacon();
  const planeY = s.phase === 'title' ? horizonY + 118 : horizonY - 40 + p.pitch * -30;
  drawPlane(ctx, W / 2, planeY, p, game.time);
  if (s.storm && s.phase === 'flying') {
    ctx.fillStyle = 'rgba(70, 90, 110, 0.18)';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(220, 235, 245, 0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) {
      const rx = ((i * 173 + game.time * 900) % (W + 80)) - 40;
      const ry = (i * 97) % H;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 14, ry + 26);
      ctx.stroke();
    }
  }
  drawHud(ctx, W, H, p, s);
  if (s.phase === 'title') drawTitle();
  if (s.phase === 'crashed') {
    drawEnd('DOWN IN THE VALLEY', [
      'The hull gave out over the ridges of Sulawesi.',
      'Rings flown: ' + s.ringsHit + ' / ' + s.rings.length + '   ·   Score: ' + s.score,
    ], '#ff8a7a');
  }
  if (s.phase === 'landed') {
    drawEnd('WHEELS DOWN AT RANTEPAO', [
      'Every ring flown, cargo safe, landing soft. The valley applauds.',
      'Final score: ' + s.finalScore + '   ·   Best this session: ' + s.best,
    ], '#9fe8b8');
  }
  if (game.paused && s.phase === 'flying') {
    ctx.fillStyle = 'rgba(6, 20, 28, 0.55)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 40px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', W / 2, H / 2);
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!game.paused) {
    game.time += dt;
    update(dt);
  }
  render();
  requestAnimationFrame(frame);
}

window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyP' && game.state.phase === 'flying') {
    game.paused = !game.paused;
  }
  if (e.code === 'KeyM') {
    sound.toggleMute();
  }
  if (e.code === 'KeyR') {
    input.resetKeys();
    startMission(game.missionIndex);
  }
  if (game.state.phase === 'title') {
    if (e.code === 'Digit1') startMission(0);
    if (e.code === 'Digit2') startMission(1);
    if (e.code === 'Digit3') startMission(2);
  }
  if ((game.state.phase === 'crashed' || game.state.phase === 'landed') && e.code === 'Digit1') startMission(0);
  if ((game.state.phase === 'crashed' || game.state.phase === 'landed') && e.code === 'Digit2') startMission(1);
  if ((game.state.phase === 'crashed' || game.state.phase === 'landed') && e.code === 'Digit3') startMission(2);
});

if (shot) {
  if (hintEl) hintEl.style.display = 'none';
  applyShot(game, shot);
  game.time = 1.2;
  render();
} else {
  requestAnimationFrame(frame);
}

window.__game = game;
