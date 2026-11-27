// Gobble Dash — the turkey (player). Physics, states and animation clock.
// The turkey auto-runs; the player jumps, slides, dashes and hides.

import {
  GRAVITY, JUMP_V, TURKEY_X, TURKEY_W, TURKEY_H, TURKEY_SLIDE_H,
  GROUND_Y, DASH_MULT, DASH_TIME, STUMBLE_TIME, INVULN_TIME,
} from './config.js';

export function createTurkey() {
  return {
    x: TURKEY_X,
    // y is the turkey's feet.
    y: GROUND_Y,
    vy: 0,
    grounded: true,
    sliding: false,
    slideTimer: 0,
    hidden: false,
    dashing: false,
    dashTimer: 0,
    dashCooldown: 0,
    stumbleTimer: 0,
    invulnTimer: 0,
    runCycle: 0,
    facing: 1,
  };
}

export function turkeyReset(t) {
  const fresh = createTurkey();
  Object.assign(t, fresh);
}

export function turkeyRect(t) {
  if (t.hidden) return { x: t.x, y: GROUND_Y - 10, w: TURKEY_W, h: 12 };
  const h = t.sliding ? TURKEY_SLIDE_H : TURKEY_H;
  return { x: t.x, y: t.y - h, w: TURKEY_W, h };
}

export function turkeyCanJump(t) {
  // A sliding turkey can jump out of the slide; a hidden or stumbling
  // turkey cannot.
  return t.grounded && !t.hidden && t.stumbleTimer <= 0;
}

export function turkeyJump(t) {
  if (!turkeyCanJump(t)) return false;
  t.vy = JUMP_V;
  t.grounded = false;
  t.sliding = false;
  return true;
}

export function turkeySlide(t) {
  if (!t.grounded || t.hidden || t.stumbleTimer > 0) return false;
  t.sliding = true;
  // A long low slide: it must cover a hanging danger and still be down
  // for a second one close behind it.
  t.slideTimer = 0.85;
  return true;
}

export function turkeyDash(t) {
  if (t.dashCooldown > 0 || t.hidden || t.stumbleTimer > 0) return false;
  t.dashing = true;
  t.dashTimer = DASH_TIME;
  t.dashCooldown = 2.0;
  return true;
}

export function turkeyStumble(t) {
  t.stumbleTimer = STUMBLE_TIME;
  t.invulnTimer = INVULN_TIME;
  t.sliding = false;
  t.hidden = false;
  t.dashing = false;
  t.vy = Math.min(t.vy, -260);
}

export function turkeySpeedMult(t) {
  if (t.stumbleTimer > 0) return 0.45;
  if (t.dashing) return DASH_MULT;
  return 1;
}

export function updateTurkey(t, dt, speed) {
  t.runCycle += dt * (speed / 34);
  if (t.dashCooldown > 0) t.dashCooldown -= dt;
  if (t.dashTimer > 0) {
    t.dashTimer -= dt;
    if (t.dashTimer <= 0) t.dashing = false;
  }
  if (t.stumbleTimer > 0) t.stumbleTimer -= dt;
  if (t.invulnTimer > 0) t.invulnTimer -= dt;
  if (t.slideTimer > 0) {
    t.slideTimer -= dt;
    if (t.slideTimer <= 0) t.sliding = false;
  }
  if (!t.grounded) {
    t.vy += GRAVITY * dt;
    t.y += t.vy * dt;
    if (t.y >= GROUND_Y) {
      t.y = GROUND_Y;
      t.vy = 0;
      t.grounded = true;
    }
  }
}
