// Gobble Dash — shared constants and stage definitions.
// The whole game runs on one canvas; these numbers are the single source
// of truth for physics, layout and stage progression.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600;

export const TURKEY_X = 220;
export const TURKEY_W = 52;
export const TURKEY_H = 66;
export const TURKEY_SLIDE_H = 34;

export const GRAVITY = 2600;
export const JUMP_V = -950;
export const BASE_SPEED = 330;
export const MAX_SPEED = 540;
export const DASH_MULT = 1.65;
export const DASH_TIME = 0.38;
export const DASH_COOLDOWN = 2.0;
export const STUMBLE_TIME = 0.65;
export const INVULN_TIME = 1.1;

export const PX_PER_METER = 40;
export const ESCAPE_DISTANCE_M = 1500;

// Farmer gap (pixels behind the turkey) rules.
export const FARMER_START_GAP = 300;
export const FARMER_CATCH_GAP = 34;
export const FARMER_MAX_GAP = 520;
export const FARMER_RESET_GAP = 380;
export const STUMBLE_GAP_LOSS = 60;
export const DASH_GAP_GAIN = 55;
export const HIDE_GAP_GAIN = 45;

export const STAGE_LENGTH_M = 500;
export const STAGE_BONUS = 200;
export const CORN_SCORE = 10;
export const GOLDEN_CORN_SCORE = 50;
export const SNEAK_SCORE = 50;

export const STAGES = [
  {
    name: 'THE FARMYARD',
    banner: 'THE FARMYARD — run, Tom, run!',
    skyTop: '#f7b267',
    skyMid: '#f4845f',
    skyBot: '#e76f51',
    ground: '#8a5a2b',
    groundDark: '#6e4520',
    accent: '#2a9d8f',
  },
  {
    name: 'THE BARN',
    banner: 'INTO THE BARN — hide in the hay!',
    skyTop: '#5c3d2e',
    skyMid: '#7a4a2b',
    skyBot: '#96613a',
    ground: '#7c4a21',
    groundDark: '#5f3717',
    accent: '#e9c46a',
  },
  {
    name: 'THE KITCHEN',
    banner: 'THE KITCHEN — the oven is HOT!',
    skyTop: '#3d405b',
    skyMid: '#6d597a',
    skyBot: '#b56576',
    ground: '#9c6644',
    groundDark: '#7f4f30',
    accent: '#f4d35e',
  },
];

export const PALETTE = {
  turkeyBody: '#8b5a2b',
  turkeyDark: '#6b4423',
  turkeyLight: '#a9713f',
  turkeyHead: '#e07a5f',
  wattle: '#d62828',
  beak: '#f4a261',
  tailA: '#b5651d',
  tailB: '#e07a5f',
  tailC: '#2a9d8f',
  farmerShirt: '#e63946',
  farmerOveralls: '#4361ee',
  farmerSkin: '#f1c27d',
  farmerHat: '#e9c46a',
  corn: '#f4d35e',
  cornHusk: '#588157',
  knife: '#c0c7d1',
  knifeHandle: '#3a2e39',
  oven: '#4a4e69',
  ovenFire: '#f48c06',
};
