// Gobble Dash — game loop, state machine and wiring.
// States: title → playing ⇄ paused → caught | escaped → (restart) playing.

import {
  VIEW_W, VIEW_H, GROUND_Y, BASE_SPEED, MAX_SPEED, STAGE_LENGTH_M,
  ESCAPE_DISTANCE_M, STAGES, PX_PER_METER, CORN_SCORE,
} from './config.js';
import {
  input, bindInput, jumpPressed, slideHeld, slidePressed, dashPressed,
  hidePressed, confirmPressed, pausePressed, mutePressed, endFrame, inside,
} from './input.js';
import {
  createTurkey, updateTurkey, turkeyJump, turkeySlide, turkeyDash,
  turkeyStumble, turkeySpeedMult, turkeyReset,
} from './turkey.js';
import {
  createFarmer, updateFarmer, farmerReset, farmerOnStumble, farmerOnDash,
  farmerOnHide, farmerSpotted, farmerCaught,
} from './farmer.js';
import {
  createWorld, worldReset, updateWorld, checkCollisions, haystackNear,
  scoreForPickup, setBanner, SNEAK_SCORE, STAGE_BONUS,
} from './world.js';
import {
  drawBackground, drawDecor, drawTurkey, drawFarmer, drawObstacle,
  drawPickup, drawHUD, drawTitle, drawEnd, drawPaused,
} from './render.js';
import {
  ensureAudio, toggleMute, isMuted, sfxClick, sfxJump, sfxDash, sfxPickup,
  sfxHurt, sfxGobble, sfxSpotted, sfxCaught, sfxEscaped, sfxSlide, sfxHide,
  startMusic, stopMusic,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const START_BTN = { x: VIEW_W / 2 - 130, y: 580, w: 260, h: 62 };
const RESTART_BTN = { x: VIEW_W / 2 - 140, y: 420, w: 280, h: 62 };

const game = {
  state: 'title',
  time: 0,
  score: 0,
  distanceM: 0,
  hearts: 3,
  best: 0,
  bestDist: 0,
  speed: BASE_SPEED,
  scrollPx: 0,
  stage: 0,
  stageName: STAGES[0].name,
  bannerText: '',
  bannerTimer: 0,
  farmerGap: 300,
  dashCooldown: 0,
  mudSlow: 0,
  turkey: createTurkey(),
  farmer: createFarmer(),
  world: createWorld((Date.now() % 2147483647) || 1),
  hud: {},
};

try {
  game.best = Number(localStorage.getItem('gobbleDashBest') || 0);
  game.bestDist = Number(localStorage.getItem('gobbleDashBestDist') || 0);
} catch (e) {
  game.best = 0;
  game.bestDist = 0;
}

function saveBest() {
  try {
    localStorage.setItem('gobbleDashBest', String(game.best));
    localStorage.setItem('gobbleDashBestDist', String(Math.floor(game.bestDist)));
  } catch (e) {
    // Storage may be unavailable; the run still counts.
  }
}

function startRun() {
  const seed = (Date.now() % 2147483647) || 1;
  worldReset(game.world, seed);
  turkeyReset(game.turkey);
  farmerReset(game.farmer);
  game.score = 0;
  game.distanceM = 0;
  game.hearts = 3;
  game.speed = BASE_SPEED;
  game.scrollPx = 0;
  game.stage = 0;
  game.stageName = STAGES[0].name;
  game.bannerText = '';
  game.bannerTimer = 0;
  game.mudSlow = 0;
  game.state = 'playing';
  setBanner(game.world, STAGES[0].banner);
  ensureAudio();
  sfxGobble();
  startMusic();
}

function endRun(escaped) {
  game.state = escaped ? 'escaped' : 'caught';
  if (game.score > game.best) game.best = game.score;
  if (game.distanceM > game.bestDist) game.bestDist = game.distanceM;
  saveBest();
  stopMusic();
  if (escaped) sfxEscaped();
  else sfxCaught();
}

function speedFor(distanceM) {
  const t = Math.min(1, distanceM / ESCAPE_DISTANCE_M);
  return BASE_SPEED + (MAX_SPEED - BASE_SPEED) * t;
}

function updatePlaying(dt) {
  const t = game.turkey;
  const f = game.farmer;
  const w = game.world;

  // Input: jump / slide / dash / hide.
  if (jumpPressed()) {
    if (turkeyJump(t)) sfxJump();
  }
  if (slidePressed() && t.grounded) {
    if (turkeySlide(t)) sfxSlide();
  }
  if (dashPressed()) {
    if (turkeyDash(t)) {
      farmerOnDash(f);
      sfxDash();
    }
  }
  if (hidePressed()) {
    const hay = haystackNear(w, t);
    if (hay && !t.hidden && t.grounded) {
      t.hidden = true;
      farmerOnHide(f);
      game.score += SNEAK_SCORE;
      sfxHide();
    }
  }
  if (t.hidden) {
    // Leaving the haystack while the farmer searches is a bad idea: he
    // spots the turkey and lunges. A jump still goes off on the way out.
    if (jumpPressed() || dashPressed()) {
      t.hidden = false;
      if (f.mode === 'search') {
        farmerSpotted(f);
        sfxSpotted();
      }
      if (jumpPressed() && turkeyJump(t)) sfxJump();
    }
  }
  if (t.hidden && !haystackNear(w, t)) {
    // The haystack scrolled past: the turkey is out in the open again.
    t.hidden = false;
  }

  // Speed, mud and world advance.
  let speed = speedFor(game.distanceM) * turkeySpeedMult(t);
  if (game.mudSlow > 0) {
    game.mudSlow -= dt;
    speed *= 0.55;
  }
  game.speed = speed;
  game.scrollPx += speed * dt;

  const events = {};
  const escaped = updateWorld(w, dt, speed, events);
  game.distanceM = w.distanceM;
  game.stage = w.stage;
  game.stageName = STAGES[w.stage].name;
  game.bannerText = w.bannerText;
  game.bannerTimer = w.bannerTimer;
  if (events.stageUp !== undefined) {
    game.score += STAGE_BONUS;
    setBanner(w, STAGES[events.stageUp].banner);
    sfxGobble();
  }

  updateTurkey(t, dt, speed);
  updateFarmer(f, dt, speed, t.hidden, t.stumbleTimer > 0);
  game.farmerGap = f.gap;
  game.dashCooldown = t.dashCooldown;

  checkCollisions(w, t, events);
  if (events.mud) game.mudSlow = 0.7;
  if (events.pickup) {
    game.score += scoreForPickup(events.pickup);
    sfxPickup(events.pickup.golden);
  }
  if (events.hit) {
    if (t.invulnTimer <= 0) {
      game.hearts -= 1;
      turkeyStumble(t);
      farmerOnStumble(f);
      sfxHurt();
      if (game.hearts <= 0) {
        endRun(false);
        return;
      }
    }
  }
  if (farmerCaught(f)) {
    endRun(false);
    return;
  }
  if (escaped) {
    game.score += 500;
    endRun(true);
  }
}

function update(dt) {
  game.time += dt;
  if (mutePressed()) {
    ensureAudio();
    toggleMute();
  }
  if (game.state === 'title') {
    const hover = inside(input.mouseX, input.mouseY, START_BTN);
    if ((input.clicked && hover) || confirmPressed()) {
      ensureAudio();
      sfxClick();
      startRun();
    }
  } else if (game.state === 'playing') {
    if (pausePressed()) {
      game.state = 'paused';
      stopMusic();
    } else {
      updatePlaying(dt);
    }
  } else if (game.state === 'paused') {
    if (pausePressed() || confirmPressed()) {
      game.state = 'playing';
      startMusic();
    }
  } else if (game.state === 'caught' || game.state === 'escaped') {
    const hover = inside(input.mouseX, input.mouseY, RESTART_BTN);
    if ((input.clicked && hover) || confirmPressed()) {
      ensureAudio();
      sfxClick();
      startRun();
    }
  }
  endFrame();
}

function render() {
  const stage = game.state === 'title' ? 0 : game.world.stage;
  drawBackground(ctx, stage, game.scrollPx, game.time);

  if (game.state === 'title') {
    // A quiet farmyard behind the title; the big portrait turkey is
    // drawn by drawTitle itself.
    const hover = inside(input.mouseX, input.mouseY, START_BTN);
    drawTitle(ctx, game.best, hover);
    return;
  }

  for (const d of game.world.decors) drawDecor(ctx, d);
  for (const o of game.world.obstacles) drawObstacle(ctx, o);
  for (const p of game.world.pickups) drawPickup(ctx, p, game.time);
  drawFarmer(ctx, game.farmer, game.turkey.x);
  const blink = game.turkey.invulnTimer > 0 && Math.floor(game.time * 12) % 2 === 0;
  drawTurkey(ctx, game.turkey, blink);

  if (game.state === 'playing' || game.state === 'paused') {
    drawHUD(ctx, {
      score: game.score,
      best: game.best,
      distanceM: game.distanceM,
      stageName: game.stageName,
      hearts: game.hearts,
      farmerGap: game.farmerGap,
      dashCooldown: game.dashCooldown,
      bannerText: game.bannerText,
      bannerTimer: game.bannerTimer,
    });
  }
  if (game.state === 'paused') drawPaused(ctx);
  if (game.state === 'caught' || game.state === 'escaped') {
    const hover = inside(input.mouseX, input.mouseY, RESTART_BTN);
    drawEnd(ctx, game, hover);
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}

function toLogical(clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (clientX - r.left) * (VIEW_W / r.width),
    y: (clientY - r.top) * (VIEW_H / r.height),
  };
}

bindInput(canvas, toLogical);

// Readable state for automated play-testing; harmless in normal play.
window.__game = game;
window.__startRun = startRun;

requestAnimationFrame(frame);
