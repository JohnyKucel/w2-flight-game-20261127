import { mulberry32, range, clamp } from './rng.js';

const RIDGES = [
  { amp: 260, len: 2400, phase: 0.7, color: '#2e5d6b', parallax: 0.18 },
  { amp: 170, len: 1500, phase: 2.1, color: '#27584a', parallax: 0.38 },
  { amp: 110, len: 900, phase: 4.4, color: '#1f4d33', parallax: 0.62 },
];

export class Terrain {
  constructor(seed) {
    this.seed = seed;
    const rand = mulberry32(seed);
    this.hills = [];
    for (let i = 0; i < 6; i++) {
      this.hills.push({
        amp: range(rand, 15, 45),
        len: range(rand, 500, 1600),
        phase: range(rand, 0, Math.PI * 2),
      });
    }
    this.clouds = [];
    for (let i = 0; i < 14; i++) {
      this.clouds.push({
        x: range(rand, 0, 12000),
        y: range(rand, 420, 760),
        s: range(rand, 60, 170),
        v: range(rand, 4, 11),
      });
    }
    this.terraces = [];
    for (let x = 800; x < 12000; x += 260) {
      this.terraces.push({ x, tone: rand() });
    }
    this.runwayStart = 240;
    this.runwayEnd = 760;
    this.destStart = 9200;
    this.destEnd = 9720;
  }

  groundHeight(x) {
    if (x >= this.runwayStart && x <= this.runwayEnd) return 0;
    if (x >= this.destStart && x <= this.destEnd) return 0;
    let h = 40;
    for (const hill of this.hills) {
      h += hill.amp * (0.5 + 0.5 * Math.sin((x / hill.len) * Math.PI * 2 + hill.phase));
    }
    h *= 0.4;
    const edge = Math.min(
      smoothEdge(x, this.runwayEnd, this.runwayEnd + 420),
      smoothEdge(x, this.destEnd, this.destEnd + 420),
      smoothEdgeReverse(x, this.destStart - 420, this.destStart),
    );
    return h * edge;
  }

  drawSky(ctx, w, h, camX, time) {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#7ec8e3');
    sky.addColorStop(0.45, '#a8dcea');
    sky.addColorStop(0.62, '#f6d9a0');
    sky.addColorStop(0.72, '#e8b878');
    sky.addColorStop(1, '#3f7d5a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    const sunX = w * 0.78;
    const sunY = h * 0.2;
    const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
    glow.addColorStop(0, 'rgba(255, 244, 200, 0.95)');
    glow.addColorStop(0.25, 'rgba(255, 214, 130, 0.55)');
    glow.addColorStop(1, 'rgba(255, 214, 130, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
    ctx.fill();
    for (const ridge of RIDGES) {
      ctx.fillStyle = ridge.color;
      ctx.beginPath();
      ctx.moveTo(0, h);
      const off = camX * ridge.parallax;
      for (let sx = 0; sx <= w; sx += 16) {
        const wx = sx + off;
        const y = h * 0.62
          - ridge.amp * 0.5 * (0.5 + 0.5 * Math.sin(wx / ridge.len * Math.PI * 2 + ridge.phase))
          - 40 * Math.sin(wx / 640 + ridge.phase * 2);
        ctx.lineTo(sx, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (const c of this.clouds) {
      const sx = (((c.x - camX * 0.85 + time * c.v) % 13000) + 13000) % 13000 - 500;
      if (sx < -260 || sx > w + 260) continue;
      const cy = h * 0.16 + (c.y - 420) * 0.28;
      ctx.beginPath();
      ctx.ellipse(sx, cy, c.s, c.s * 0.36, 0, 0, Math.PI * 2);
      ctx.ellipse(sx + c.s * 0.55, cy + 8, c.s * 0.6, c.s * 0.3, 0, 0, Math.PI * 2);
      ctx.ellipse(sx - c.s * 0.55, cy + 10, c.s * 0.55, c.s * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawGround(ctx, w, h, camX, camY, scale, horizonY) {
    const vScale = 0.9;
    const gyAt = (wx) => horizonY - (this.groundHeight(wx) - camY) * vScale;
    ctx.fillStyle = '#2c6b3c';
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let sx = 0; sx <= w; sx += 12) {
      const wx = camX + (sx - w * 0.5) / scale;
      ctx.lineTo(sx, clamp(gyAt(wx), horizonY - 260, h));
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
    for (const t of this.terraces) {
      const sx = (t.x - camX) * scale + w * 0.5;
      if (sx < -80 || sx > w + 80) continue;
      const gy = gyAt(t.x);
      if (gy < horizonY - 240 || gy > h) continue;
      ctx.fillStyle = t.tone > 0.66 ? '#7fb069' : t.tone > 0.33 ? '#4e9b47' : '#2f7d32';
      ctx.beginPath();
      ctx.ellipse(sx, clamp(gy, horizonY - 200, h - 8), 110, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 240, 180, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.strokeStyle = '#5db7d6';
    ctx.lineWidth = 9;
    ctx.beginPath();
    let started = false;
    for (let sx = 0; sx <= w; sx += 12) {
      const wx = camX + (sx - w * 0.5) / scale;
      const riverX = 4200 + 500 * Math.sin(wx / 900);
      if (Math.abs(wx - riverX) < 90) {
        if (!started) { ctx.moveTo(sx, gyAt(wx)); started = true; }
        else ctx.lineTo(sx, gyAt(wx));
      } else if (started) {
        started = false;
        ctx.stroke();
        ctx.beginPath();
      }
    }
    if (started) ctx.stroke();
    this.drawRunway(ctx, w, horizonY, camX, camY, vScale, this.runwayStart, this.runwayEnd, 'SOROAKO');
    this.drawRunway(ctx, w, horizonY, camX, camY, vScale, this.destStart, this.destEnd, 'RANTEPAO');
  }

  drawRunway(ctx, w, horizonY, camX, camY, vScale, x0, x1, label) {
    const scale = 0.55;
    const sx0 = (x0 - camX) * scale + w * 0.5;
    const sx1 = (x1 - camX) * scale + w * 0.5;
    if (sx1 < -40 || sx0 > w + 40) return;
    const gy = horizonY - (0 - camY) * vScale;
    if (gy < horizonY - 260 || gy > 720) return;
    const stripH = 24;
    ctx.fillStyle = '#3a3f44';
    ctx.fillRect(sx0, gy - stripH / 2, sx1 - sx0, stripH);
    ctx.fillStyle = '#f5f0dc';
    const dashes = Math.floor((sx1 - sx0) / 34);
    for (let i = 0; i < dashes; i++) {
      ctx.fillRect(sx0 + 8 + i * 34, gy - 2, 18, 4);
    }
    ctx.font = 'bold 13px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, (sx0 + sx1) / 2, gy - stripH / 2 - 8);
  }
}

function smoothEdge(x, a, b) {
  if (x <= a) return 0;
  if (x >= b) return 1;
  const t = (x - a) / (b - a);
  return t * t * (3 - 2 * t);
}

function smoothEdgeReverse(x, a, b) {
  if (x <= a) return 1;
  if (x >= b) return 0;
  const t = (x - a) / (b - a);
  return 1 - t * t * (3 - 2 * t);
}
