// Gobble Dash — the farmer. He chases from behind, searches haystacks
// when the turkey hides, and lunges when he spots the turkey.
// His gap (pixels behind the turkey) is the game's tension meter.

import {
  FARMER_START_GAP, FARMER_CATCH_GAP, FARMER_MAX_GAP, FARMER_RESET_GAP,
  STUMBLE_GAP_LOSS, DASH_GAP_GAIN, HIDE_GAP_GAIN, GROUND_Y,
} from './config.js';

export function createFarmer() {
  return {
    gap: FARMER_START_GAP,
    mode: 'chase', // chase | search | lunge
    searchTimer: 0,
    lungeTimer: 0,
    runCycle: 0,
    shortcutWarned: false,
    spottedFlash: 0,
  };
}

export function farmerReset(f) {
  const fresh = createFarmer();
  Object.assign(f, fresh);
}

export function farmerOnStumble(f) {
  f.gap -= STUMBLE_GAP_LOSS;
}

export function farmerOnDash(f) {
  f.gap += DASH_GAP_GAIN;
  if (f.gap > FARMER_MAX_GAP) f.gap = FARMER_MAX_GAP;
}

export function farmerOnHide(f) {
  // The turkey vanished into a haystack: the farmer stops to search it,
  // and loses ground while he pokes around.
  f.mode = 'search';
  f.searchTimer = 1.4;
  f.gap += HIDE_GAP_GAIN;
}

export function farmerSpotted(f) {
  // The turkey left the haystack too soon: the farmer lunges.
  f.mode = 'lunge';
  f.lungeTimer = 0.5;
  f.gap -= 70;
  f.spottedFlash = 0.8;
}

export function updateFarmer(f, dt, turkeySpeed, turkeyHidden, turkeyStumbling) {
  f.runCycle += dt * (turkeySpeed / 30);
  if (f.spottedFlash > 0) f.spottedFlash -= dt;

  if (f.mode === 'search') {
    f.searchTimer -= dt;
    // While searching he creeps forward slowly, poking the hay.
    f.gap -= 26 * dt;
    if (f.searchTimer <= 0) f.mode = 'chase';
    return;
  }
  if (f.mode === 'lunge') {
    f.lungeTimer -= dt;
    f.gap -= 320 * dt;
    if (f.lungeTimer <= 0) f.mode = 'chase';
    return;
  }

  // Chase: he runs a touch slower than the turkey's cruise speed, so good
  // play opens the gap (the turkey is faster, the gap grows); stumbles
  // and slow patches let him close in.
  const chaseRate = turkeySpeed * 0.93;
  f.gap += (turkeySpeed - chaseRate) * dt;
  if (turkeyStumbling) f.gap -= 60 * dt;
  if (turkeyHidden) f.gap -= 10 * dt;

  if (f.gap > FARMER_MAX_GAP) {
    // He found a shortcut through the field and pops back into view.
    f.gap = FARMER_RESET_GAP;
    f.shortcutWarned = true;
  }
}

export function farmerCaught(f) {
  return f.gap <= FARMER_CATCH_GAP;
}

export function farmerX(f, turkeyX) {
  return turkeyX - f.gap;
}

export function farmerY() {
  return GROUND_Y;
}
