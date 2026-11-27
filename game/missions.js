import { mulberry32, range } from './rng.js';

export const MISSIONS = [
  {
    id: 'rings',
    name: 'RING RUN',
    brief: 'Thread 8 gold rings over the valley, then bring her home to Rantepao.',
    fuelStart: 100,
    rings: 8,
    storm: false,
    destX: 9200,
  },
  {
    id: 'courier',
    name: 'COURIER',
    brief: 'Carry the medicine crate to Rantepao. Fly low and steady, land soft on the strip.',
    fuelStart: 85,
    rings: 5,
    storm: false,
    destX: 9200,
  },
  {
    id: 'storm',
    name: 'STORM RESCUE',
    brief: 'A hiker is stranded past the river. Punch through the storm, tag 6 beacons, land before the fuel gauge dies.',
    fuelStart: 70,
    rings: 6,
    storm: true,
    destX: 9200,
  },
];

export function buildRings(mission, seed) {
  const rand = mulberry32(seed + 77);
  const rings = [];
  const n = mission.rings;
  for (let i = 0; i < n; i++) {
    const x = 1400 + (i * (mission.destX - 2200)) / Math.max(1, n - 1);
    rings.push({
      x,
      alt: range(rand, 130, 330),
      r: 46,
      passed: false,
    });
  }
  return rings;
}

export function missionProgress(state) {
  const done = state.rings.filter((r) => r.passed).length;
  return { done, total: state.rings.length };
}

export function checkRing(state, plane) {
  for (const ring of state.rings) {
    if (ring.passed) continue;
    if (Math.abs(plane.x - ring.x) < 26 && Math.abs(plane.alt - ring.alt) < ring.r) {
      ring.passed = true;
      state.score += 250;
      state.ringsHit += 1;
      return ring;
    }
  }
  return null;
}

export function checkLanding(state, plane, terrain) {
  const onStrip = plane.x >= terrain.destStart && plane.x <= terrain.destEnd;
  if (!onStrip || !plane.onGround) return false;
  if (plane.speed > 62) return false;
  return true;
}

export function missionScore(state, plane, elapsed) {
  const timeBonus = Math.max(0, Math.round(1200 - elapsed * 6));
  const fuelBonus = Math.round(plane.fuel * 8);
  const damagePenalty = Math.round(plane.damage * 6);
  return state.score + timeBonus + fuelBonus - damagePenalty;
}
