import { clamp } from './rng.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(8, 24, 32, 0.72)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 220, 255, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function bar(ctx, x, y, w, h, frac, color, label, text) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 4);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w * clamp(frac, 0, 1), h, 4);
  ctx.fill();
  ctx.fillStyle = '#dff3fa';
  ctx.font = 'bold 11px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y - 5);
  ctx.textAlign = 'right';
  ctx.fillText(text, x + w, y - 5);
}

export function drawHud(ctx, w, h, plane, state) {
  ctx.textBaseline = 'alphabetic';
  panel(ctx, 16, 14, 300, 64);
  ctx.fillStyle = '#8fd8f2';
  ctx.font = 'bold 11px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ALTITUDE', 28, 32);
  ctx.fillText('SPEED', 128, 32);
  ctx.fillText('HEADING', 228, 32);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px "Segoe UI", Arial, sans-serif';
  ctx.fillText(String(Math.round(plane.alt * 3.28)).padStart(4, '0'), 28, 60);
  ctx.fillText(String(Math.round(plane.speed * 3.6)), 128, 60);
  ctx.fillText(String(Math.round(plane.heading)).padStart(3, '0') + '°', 228, 60);
  ctx.fillStyle = '#8fd8f2';
  ctx.font = '11px "Segoe UI", Arial, sans-serif';
  ctx.fillText('ft', 96, 60);
  ctx.fillText('km/h', 176, 60);
  panel(ctx, w - 316, 14, 300, 64);
  bar(ctx, w - 300, 40, 130, 10, plane.fuel / 100, plane.fuel > 25 ? '#37e08a' : '#ff5a4d', 'FUEL', Math.round(plane.fuel) + '%');
  bar(ctx, w - 156, 40, 130, 10, 1 - plane.damage / 100, plane.damage < 55 ? '#ffd34d' : '#ff5a4d', 'HULL', Math.round(100 - plane.damage) + '%');
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SCORE ' + state.score, w - 300, 70);
  ctx.fillStyle = '#8fd8f2';
  ctx.font = '12px "Segoe UI", Arial, sans-serif';
  const mins = Math.floor(state.elapsed / 60);
  const secs = Math.floor(state.elapsed % 60);
  ctx.fillText('TIME ' + mins + ':' + String(secs).padStart(2, '0'), w - 156, 70);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(8, 24, 32, 0.55)';
  ctx.beginPath();
  ctx.roundRect(w / 2 - 310, 12, 620, 56, 8);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 15px "Segoe UI", Arial, sans-serif';
  ctx.fillText(state.mission.name + '  ·  RINGS ' + state.ringsHit + '/' + state.rings.length, w / 2, 34);
  ctx.fillStyle = 'rgba(223, 243, 250, 0.9)';
  ctx.font = '13px "Segoe UI", Arial, sans-serif';
  ctx.fillText(state.mission.brief, w / 2, 56);
  if (state.flash) {
    ctx.fillStyle = state.flashColor;
    ctx.font = 'bold 26px "Segoe UI", Arial, sans-serif';
    ctx.fillText(state.flash, w / 2, h * 0.3);
  }
  drawCockpit(ctx, w, h, plane, state);
}

function drawCockpit(ctx, w, h, plane, state) {
  const stripY = h - 92;
  const grad = ctx.createLinearGradient(0, stripY, 0, h);
  grad.addColorStop(0, '#16242e');
  grad.addColorStop(1, '#0a141b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, stripY, w, 92);
  ctx.fillStyle = 'rgba(120, 220, 255, 0.25)';
  ctx.fillRect(0, stripY, w, 2);
  const cx = w / 2;
  const cy = stripY + 46;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 36, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#3f8fd2';
  ctx.fillRect(cx - 36, cy - 36, 72, 36);
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(cx - 36, cy, 72, 36);
  ctx.restore();
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-plane.bank * 0.5);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-36, 0);
  ctx.lineTo(36, 0);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#8fd8f2';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 36, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ff5a4d';
  ctx.beginPath();
  ctx.moveTo(cx - 12, cy);
  ctx.lineTo(cx + 12, cy);
  ctx.lineTo(cx, cy + 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8fd8f2';
  ctx.font = 'bold 10px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ATTITUDE', cx + 44, cy + 4);
  const compassX = cx - 260;
  panel(ctx, compassX - 110, stripY + 10, 220, 52);
  ctx.fillStyle = '#8fd8f2';
  ctx.font = 'bold 10px "Segoe UI", Arial, sans-serif';
  ctx.fillText('COMPASS', compassX, stripY + 24);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px "Segoe UI", Arial, sans-serif';
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round(plane.heading / 45) % 8;
  ctx.fillText(dirs[idx] + '  ' + String(Math.round(plane.heading)).padStart(3, '0') + '°', compassX, stripY + 48);
  const thrX = cx + 260;
  panel(ctx, thrX - 110, stripY + 10, 220, 52);
  ctx.fillStyle = '#8fd8f2';
  ctx.font = 'bold 10px "Segoe UI", Arial, sans-serif';
  ctx.fillText('THROTTLE', thrX, stripY + 24);
  bar(ctx, thrX - 96, stripY + 44, 192, 10, plane.throttle, '#ffd34d', '', Math.round(plane.throttle * 100) + '%');
  if (state.storm) {
    ctx.fillStyle = 'rgba(120, 140, 160, 0.25)';
    ctx.fillRect(0, 0, w, stripY);
  }
}
