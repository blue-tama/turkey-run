// Gobble Dash — the world: stages, obstacle spawning, corn pickups and
// collision. The world scrolls left; the turkey stays near a fixed x.
// Obstacles are seeded per run so a run is fair but never identical.

import {
  GROUND_Y, VIEW_W, PX_PER_METER, STAGE_LENGTH_M, ESCAPE_DISTANCE_M,
  CORN_SCORE, GOLDEN_CORN_SCORE, SNEAK_SCORE, STAGE_BONUS,
} from './config.js';
import { turkeyRect } from './turkey.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// kind: 'jump' — clear it by jumping; 'slide' — pass under it by sliding;
// 'mud' — slows the turkey if run through; 'hay' — hide spot.
const STAGE_OBSTACLES = [
  ['fence', 'haybale', 'mud'],
  ['crate', 'hook', 'rack', 'hay'],
  ['oven', 'knife', 'pan', 'pin'],
];

export function createWorld(seed) {
  return {
    rng: mulberry32(seed),
    obstacles: [],
    pickups: [],
    decors: [],
    nextSpawnX: VIEW_W + 320,
    distanceM: 0,
    stage: 0,
    stageFlash: 0,
    bannerText: '',
    bannerTimer: 0,
    traveledPx: 0,
  };
}

export function worldReset(w, seed) {
  const fresh = createWorld(seed);
  Object.assign(w, fresh);
}

function obstacleSize(kind) {
  switch (kind) {
    case 'fence': return { w: 34, h: 58 };
    case 'haybale': return { w: 62, h: 62 };
    case 'mud': return { w: 96, h: 12 };
    case 'crate': return { w: 56, h: 56 };
    case 'hook': return { w: 26, h: 52 };
    case 'rack': return { w: 40, h: 62 };
    case 'hay': return { w: 84, h: 66 };
    case 'oven': return { w: 96, h: 92 };
    case 'knife': return { w: 30, h: 58 };
    case 'pan': return { w: 54, h: 30 };
    case 'pin': return { w: 30, h: 58 };
    default: return { w: 40, h: 50 };
  }
}

function obstacleKind(kind) {
  if (kind === 'hook' || kind === 'knife' || kind === 'pin') return 'slide';
  if (kind === 'mud') return 'mud';
  if (kind === 'hay') return 'hay';
  return 'jump';
}

function spawnObstacle(w, x) {
  const pool = STAGE_OBSTACLES[w.stage];
  const kind = pool[Math.floor(w.rng() * pool.length)];
  const size = obstacleSize(kind);
  const behavior = obstacleKind(kind);
  // Hanging dangers (hook, knife, rolling pin) dangle at head height:
  // a standing turkey hits them, a sliding turkey ducks under, and a
  // high jump clears them. Everything else stands on the ground.
  const y = behavior === 'slide' ? GROUND_Y - 82 : GROUND_Y - size.h;
  const h = behavior === 'slide' ? 42 : size.h;
  w.obstacles.push({
    kind,
    behavior,
    x,
    y,
    w: size.w,
    h,
    hit: false,
    passed: false,
  });
}

function spawnCornLine(w, x, y, n, golden) {
  for (let i = 0; i < n; i++) {
    w.pickups.push({ x: x + i * 44, y, golden: !!golden, taken: false });
  }
}

function spawnPattern(w) {
  const x = w.nextSpawnX;
  const r = w.rng();
  spawnObstacle(w, x);
  // A corn arc over a jumpable obstacle rewards the jump; a low line
  // rewards sliding under a hanging one.
  const last = w.obstacles[w.obstacles.length - 1];
  if (last.behavior === 'jump') {
    spawnCornLine(w, x - 6, GROUND_Y - 150, 3, r < 0.12);
  } else if (last.behavior === 'slide') {
    spawnCornLine(w, x + 10, GROUND_Y - 26, 3, r < 0.12);
  }
  let farX = x;
  // A second obstacle in the same pattern stays far enough back that the
  // turkey can land from one jump before the next one arrives — and the
  // next pattern starts after the second obstacle, never on top of it.
  if (r < 0.3) {
    const secondX = x + 430 + w.rng() * 170;
    spawnObstacle(w, secondX);
    farX = secondX;
  }
  const gap = 420 + w.rng() * 280;
  w.nextSpawnX = farX + gap;
  // Occasional lone golden corn high up, for the bold jumper.
  if (r < 0.18) {
    w.pickups.push({ x: x + 420, y: GROUND_Y - 190, golden: true, taken: false });
  }
}

function stageOf(distanceM) {
  if (distanceM >= STAGE_LENGTH_M * 2) return 2;
  if (distanceM >= STAGE_LENGTH_M) return 1;
  return 0;
}

export function updateWorld(w, dt, speedPx, events) {
  const dx = speedPx * dt;
  w.traveledPx += dx;
  w.distanceM = w.traveledPx / PX_PER_METER;

  const newStage = stageOf(w.distanceM);
  if (newStage !== w.stage) {
    w.stage = newStage;
    events.stageUp = newStage;
  }
  if (w.bannerTimer > 0) w.bannerTimer -= dt;

  for (const o of w.obstacles) o.x -= dx;
  for (const p of w.pickups) p.x -= dx;
  for (const d of w.decors) d.x -= dx;
  w.nextSpawnX -= dx;

  // Decor: drifting autumn leaves and distant trees, purely cosmetic.
  if (w.rng() < dt * 2.2) {
    w.decors.push({ kind: w.rng() < 0.5 ? 'leaf' : 'tree', x: VIEW_W + 40, y: 120 + w.rng() * 380, s: 0.6 + w.rng() * 0.9 });
  }

  while (w.nextSpawnX < VIEW_W + 200) spawnPattern(w);

  w.obstacles = w.obstacles.filter((o) => o.x + o.w > -80);
  w.pickups = w.pickups.filter((p) => p.x > -60);
  w.decors = w.decors.filter((d) => d.x > -120);

  return w.distanceM >= ESCAPE_DISTANCE_M;
}

export function setBanner(w, text) {
  w.bannerText = text;
  w.bannerTimer = 2.4;
}

export function checkCollisions(w, turkey, events) {
  // A turkey hidden in a haystack is shielded: nothing can hit it and
  // it cannot grab corn until it comes out.
  if (turkey.hidden) return;
  const rect = turkeyRect(turkey);
  const feetY = turkey.y;
  for (const o of w.obstacles) {
    if (o.hit || o.passed) continue;
    const overlapX = rect.x + rect.w > o.x + 6 && rect.x < o.x + o.w - 6;
    if (!overlapX) {
      if (o.x + o.w < rect.x) o.passed = true;
      continue;
    }
    if (o.behavior === 'hay') {
      // Haystacks never hurt; they are a hiding place.
      continue;
    }
    if (o.behavior === 'mud') {
      // Mud only slows: the turkey wades through it.
      if (feetY >= GROUND_Y - 2) events.mud = true;
      continue;
    }
    if (o.behavior === 'slide') {
      // Hanging danger: pass under it by sliding, or clear it with a
      // high jump. Anything else at head height gets clipped.
      const obstacleTop = o.y;
      const obstacleBottom = o.y + o.h;
      const headY = rect.y;
      const turkeyBottom = rect.y + rect.h;
      if (headY > obstacleBottom - 4) continue;
      if (turkeyBottom <= obstacleTop + 4) continue;
      events.hit = o;
      o.hit = true;
      return;
    }
    // Jump obstacle: the turkey must be above its top.
    const turkeyBottom = rect.y + rect.h;
    if (turkeyBottom <= o.y + 8) continue;
    events.hit = o;
    o.hit = true;
    return;
  }
  for (const p of w.pickups) {
    if (p.taken) continue;
    const cx = p.x + 14;
    const cy = p.y + 14;
    if (cx > rect.x - 6 && cx < rect.x + rect.w + 6 && cy > rect.y - 6 && cy < rect.y + rect.h + 6) {
      p.taken = true;
      events.pickup = p;
    }
  }
}

export function haystackNear(w, turkey) {
  const rect = turkeyRect(turkey);
  for (const o of w.obstacles) {
    if (o.kind !== 'hay' || o.hit) continue;
    if (rect.x + rect.w > o.x - 10 && rect.x < o.x + o.w + 10) return o;
  }
  return null;
}

export function scoreForPickup(p) {
  return p.golden ? GOLDEN_CORN_SCORE : CORN_SCORE;
}

export { SNEAK_SCORE, STAGE_BONUS };
