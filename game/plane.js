import { clamp } from './rng.js';

export const PLANE = {
  maxSpeed: 145,
  minSpeed: 28,
  cruiseSpeed: 82,
  maxFuel: 100,
  maxDamage: 100,
};

export function newPlane() {
  return {
    x: 500,
    alt: 0,
    speed: 0,
    throttle: 0.55,
    pitch: 0,
    heading: 90,
    lateral: 0,
    fuel: PLANE.maxFuel,
    damage: 0,
    onGround: true,
    gearDown: true,
    bank: 0,
  };
}

export function stepPlane(p, input, dt, groundHeight) {
  const targetThrottle = input.throttleUp ? 1 : input.throttleDown ? 0.15 : p.throttle;
  p.throttle = clamp(targetThrottle, 0, 1);
  const accel = (p.throttle * 46 - 14 - p.speed * 0.12) * dt;
  p.speed = clamp(p.speed + accel, 0, PLANE.maxSpeed);
  const steer = (input.left ? -1 : 0) + (input.right ? 1 : 0) + input.mouseSteer;
  p.bank = clamp(p.bank + (steer * 0.9 - p.bank) * Math.min(1, dt * 4), -1, 1);
  p.heading = (p.heading + p.bank * p.speed * 0.055 * dt + 360) % 360;
  p.lateral = clamp(p.lateral + p.bank * p.speed * 0.35 * dt, -260, 260);
  const climb = input.climb ? 1 : input.descend ? -1 : 0;
  const lift = p.speed > 42 ? 1 : p.speed / 42;
  p.pitch = clamp(p.pitch + (climb * 0.9 - p.pitch) * Math.min(1, dt * 3), -1, 1);
  const vspeed = (p.pitch * 26 * lift + (p.throttle - 0.45) * 10 * lift) * dt;
  const prevAlt = p.alt;
  p.alt += vspeed;
  p.x += p.speed * dt;
  const ground = groundHeight(p.x);
  if (p.alt <= ground + 0.5) {
    const fell = prevAlt - ground;
    if (fell > 6 || p.speed > 95) {
      p.damage += (fell * 2.2 + Math.max(0, p.speed - 70)) * dt * 8;
    } else if (p.speed > 62) {
      p.damage += 5 * dt;
    }
    p.alt = ground;
    p.onGround = true;
  } else {
    p.onGround = false;
  }
  p.gearDown = p.onGround || p.speed < 55;
  p.fuel = Math.max(0, p.fuel - (0.22 + p.throttle * 0.42) * dt);
  if (p.fuel <= 0 && p.speed > 0) p.speed = Math.max(0, p.speed - 22 * dt);
  return p;
}

export function drawPlane(ctx, cx, cy, p, time) {
  ctx.save();
  ctx.translate(cx, cy + p.lateral * 0.12);
  ctx.rotate(p.bank * 0.22 + p.pitch * 0.06);
  const wobble = p.onGround ? 0 : Math.sin(time * 9) * 0.6 * (p.speed / PLANE.maxSpeed);
  ctx.translate(0, wobble);
  const body = ctx.createLinearGradient(0, -26, 0, 26);
  body.addColorStop(0, '#f4f7f8');
  body.addColorStop(0.55, '#c8372d');
  body.addColorStop(1, '#8e1f18');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(0, -58);
  ctx.quadraticCurveTo(26, -34, 24, 6);
  ctx.quadraticCurveTo(22, 34, 0, 46);
  ctx.quadraticCurveTo(-22, 34, -24, 6);
  ctx.quadraticCurveTo(-26, -34, 0, -58);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#20262b';
  ctx.beginPath();
  ctx.ellipse(0, -30, 13, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(180, 225, 245, 0.9)';
  ctx.beginPath();
  ctx.ellipse(0, -30, 9, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c8372d';
  ctx.fillRect(-52, 6, 34, 10);
  ctx.fillRect(18, 6, 34, 10);
  ctx.fillStyle = '#8e1f18';
  ctx.fillRect(-52, 14, 34, 4);
  ctx.fillRect(18, 14, 34, 4);
  ctx.fillStyle = '#f4f7f8';
  ctx.beginPath();
  ctx.moveTo(-14, 40);
  ctx.lineTo(14, 40);
  ctx.lineTo(8, 56);
  ctx.lineTo(-8, 56);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd34d';
  ctx.beginPath();
  ctx.arc(-52, 11, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#37e08a';
  ctx.beginPath();
  ctx.arc(52, 11, 3.4, 0, Math.PI * 2);
  ctx.fill();
  const blink = Math.sin(time * 6) > 0;
  ctx.fillStyle = blink ? '#ff5a4d' : '#7a1a12';
  ctx.beginPath();
  ctx.arc(0, 48, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 11px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PK-NUS', 0, 22);
  ctx.restore();
  if (p.gearDown && p.onGround) {
    ctx.fillStyle = '#1c2126';
    ctx.fillRect(cx - 16, cy + 48, 5, 12);
    ctx.fillRect(cx + 11, cy + 48, 5, 12);
    ctx.fillStyle = '#c8ccd0';
    ctx.beginPath();
    ctx.arc(cx - 13, cy + 62, 5, 0, Math.PI * 2);
    ctx.arc(cx + 14, cy + 62, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (p.damage > 55) {
    ctx.fillStyle = 'rgba(40, 40, 40, 0.5)';
    ctx.beginPath();
    ctx.ellipse(cx - 18, cy + 20, 14, 8, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
}
