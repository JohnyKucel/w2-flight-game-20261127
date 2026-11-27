import { newPlane } from './plane.js';
import { buildRings } from './missions.js';

export function applyShot(game, shot) {
  if (shot === 'start') {
    game.state.phase = 'title';
    game.plane = newPlane();
    game.plane.x = 500;
    game.plane.alt = 0;
    game.plane.speed = 0;
    game.state.elapsed = 0;
    return;
  }
  if (shot === 'play') {
    game.state.phase = 'flying';
    game.plane = newPlane();
    game.plane.x = 2950;
    game.plane.alt = 210;
    game.plane.speed = 88;
    game.plane.throttle = 0.72;
    game.plane.onGround = false;
    game.state.rings = buildRings(game.state.mission, game.seed);
    game.state.rings[0].passed = true;
    game.state.ringsHit = 1;
    game.state.score = 250;
    game.state.elapsed = 42;
    game.state.flash = 'RING 1/8  +250';
    game.state.flashColor = '#ffd34d';
    return;
  }
  if (shot === 'end') {
    game.state.phase = 'landed';
    game.plane = newPlane();
    game.plane.x = 9460;
    game.plane.alt = 0;
    game.plane.speed = 0;
    game.plane.onGround = true;
    game.state.rings = buildRings(game.state.mission, game.seed);
    for (const r of game.state.rings) r.passed = true;
    game.state.ringsHit = game.state.rings.length;
    game.state.score = 2000;
    game.state.elapsed = 238;
    game.state.finalScore = 3420;
    game.state.best = 3420;
    return;
  }
  if (shot === 'storm') {
    game.state.phase = 'flying';
    game.state.missionIndex = 2;
    game.state.mission = game.missions[2];
    game.state.storm = true;
    game.plane = newPlane();
    game.plane.x = 5100;
    game.plane.alt = 260;
    game.plane.speed = 96;
    game.plane.throttle = 0.8;
    game.plane.fuel = 34;
    game.plane.onGround = false;
    game.state.rings = buildRings(game.state.mission, game.seed);
    game.state.rings[0].passed = true;
    game.state.rings[1].passed = true;
    game.state.ringsHit = 2;
    game.state.score = 500;
    game.state.elapsed = 96;
    game.state.flash = 'STORM AHEAD — HOLD HER STEADY';
    game.state.flashColor = '#8fd8f2';
    return;
  }
}
