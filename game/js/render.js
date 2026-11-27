// Gobble Dash — everything on screen is drawn here in code: the farm,
// the barn, the kitchen, the turkey, the farmer, the HUD and the menus.
// No image assets; the autumn palette comes from config.

import { VIEW_W, VIEW_H, GROUND_Y, STAGES, PALETTE } from './config.js';
import { turkeyRect } from './turkey.js';
import { farmerX } from './farmer.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawBackground(ctx, stage, scrollPx, t) {
  const s = STAGES[stage];
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  grad.addColorStop(0, s.skyTop);
  grad.addColorStop(0.55, s.skyMid);
  grad.addColorStop(1, s.skyBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 2);

  // Low autumn sun and drifting clouds.
  ctx.fillStyle = 'rgba(255, 236, 180, 0.9)';
  ellipse(ctx, 1080, 110, 46, 46);
  ctx.fillStyle = 'rgba(255, 250, 235, 0.75)';
  const cloudX = (t * 12) % 1400;
  ellipse(ctx, 200 - cloudX + 1400, 90, 70, 18);
  ellipse(ctx, 240 - cloudX + 1400, 80, 50, 16);
  ellipse(ctx, 700 - cloudX + 1400, 140, 80, 18);

  if (stage === 0) drawFarmyardBack(ctx, scrollPx);
  if (stage === 1) drawBarnBack(ctx, scrollPx);
  if (stage === 2) drawKitchenBack(ctx, scrollPx);

  // Ground.
  ctx.fillStyle = s.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = s.groundDark;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 8);
  // Scuffed dirt line.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x < VIEW_W; x += 90) {
    const off = ((x * 7 + Math.floor(scrollPx)) % 90);
    ctx.moveTo(x + off * 0.1, GROUND_Y + 34 + (x % 3) * 12);
    ctx.lineTo(x + 40, GROUND_Y + 34 + (x % 3) * 12);
  }
  ctx.stroke();
}

function drawFarmyardBack(ctx, scrollPx) {
  // Distant red barn and autumn trees, slow parallax.
  const bx = 900 - (scrollPx * 0.25) % 1500;
  ctx.fillStyle = '#a63d40';
  ctx.fillRect(bx, 430, 180, 170);
  ctx.fillStyle = '#7d2e2e';
  ctx.beginPath();
  ctx.moveTo(bx - 14, 430);
  ctx.lineTo(bx + 90, 360);
  ctx.lineTo(bx + 194, 430);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f4d35e';
  ctx.fillRect(bx + 74, 480, 32, 40);
  for (let i = 0; i < 5; i++) {
    const tx = ((i * 340 - scrollPx * 0.4) % 1500 + 1500) % 1500 - 80;
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(tx + 14, 500, 12, 100);
    ctx.fillStyle = ['#d95d39', '#e9a03b', '#c1440e'][i % 3];
    ellipse(ctx, tx + 20, 480, 52, 44);
    ellipse(ctx, tx - 14, 500, 34, 30);
    ellipse(ctx, tx + 54, 500, 34, 30);
  }
  // Picket fence along the back.
  ctx.fillStyle = '#e8dcc3';
  ctx.fillRect(0, 552, VIEW_W, 6);
  for (let x = 0; x < VIEW_W; x += 46) {
    ctx.fillRect(x, 516, 10, 42);
  }
}

function drawBarnBack(ctx, scrollPx) {
  // Wooden plank walls with gaps of light and hanging lanterns.
  ctx.fillStyle = '#4a2c17';
  for (let x = 0; x < VIEW_W; x += 110) {
    ctx.fillRect(x, 0, 4, GROUND_Y);
  }
  ctx.fillStyle = 'rgba(233, 196, 106, 0.14)';
  for (let i = 0; i < 4; i++) {
    const lx = ((i * 360 - scrollPx * 0.3) % 1400 + 1400) % 1400;
    ctx.fillRect(lx, 0, 90, GROUND_Y);
  }
  for (let i = 0; i < 3; i++) {
    const lx = ((i * 430 + 120 - scrollPx * 0.5) % 1400 + 1400) % 1400;
    ctx.fillStyle = '#2b1a0e';
    ctx.fillRect(lx - 1, 60, 2, 60);
    ctx.fillStyle = '#f4a261';
    rr(ctx, lx - 16, 118, 32, 40, 8);
    ctx.fill();
    ctx.fillStyle = '#ffe66d';
    ellipse(ctx, lx, 138, 9, 12);
  }
}

function drawKitchenBack(ctx, scrollPx) {
  // Tiled wall, a window with evening light, hanging pans.
  ctx.fillStyle = '#e8dcc3';
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  ctx.strokeStyle = 'rgba(120, 90, 60, 0.25)';
  ctx.lineWidth = 2;
  for (let y = 0; y < GROUND_Y; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  for (let x = 0; x < VIEW_W; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, GROUND_Y);
    ctx.stroke();
  }
  // Window.
  ctx.fillStyle = '#3d405b';
  rr(ctx, 120, 90, 200, 180, 10);
  ctx.fill();
  ctx.fillStyle = '#f7b267';
  ellipse(ctx, 270, 130, 26, 26);
  ctx.strokeStyle = '#e8dcc3';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(220, 90);
  ctx.lineTo(220, 270);
  ctx.moveTo(120, 180);
  ctx.lineTo(320, 180);
  ctx.stroke();
  // Hanging pans.
  for (let i = 0; i < 4; i++) {
    const px = 560 + i * 150;
    ctx.strokeStyle = '#4a4e69';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, 70);
    ctx.stroke();
    ctx.fillStyle = '#6c757d';
    ellipse(ctx, px, 110, 34, 34);
    ctx.fillStyle = '#495057';
    ellipse(ctx, px, 110, 22, 22);
  }
}

export function drawDecor(ctx, d) {
  if (d.kind === 'leaf') {
    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.rotate(d.s * 3);
    ctx.fillStyle = d.s > 1 ? '#d95d39' : '#e9a03b';
    ellipse(ctx, 0, 0, 8 * d.s, 5 * d.s);
    ctx.restore();
  } else {
    ctx.fillStyle = 'rgba(60, 40, 20, 0.5)';
    ctx.fillRect(d.x, 520, 10, 80);
    ellipse(ctx, d.x + 5, 500, 40 * d.s, 34 * d.s);
  }
}

export function drawTurkey(ctx, t, blink) {
  const rect = turkeyRect(t);
  if (blink) return; // invulnerability flicker
  const cx = rect.x + rect.w / 2;
  const feet = rect.y + rect.h;
  const bob = t.grounded && !t.sliding ? Math.sin(t.runCycle * 2) * 3 : 0;

  ctx.save();
  ctx.translate(cx, feet);
  if (t.hidden) {
    // Only a tail tip and a nervous eye poke out of the hay.
    ctx.fillStyle = PALETTE.tailA;
    ctx.beginPath();
    ctx.moveTo(-8, -14);
    ctx.lineTo(8, -14);
    ctx.lineTo(0, -30);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }
  if (t.sliding) {
    // Low slide: body stretched flat, tail up behind.
    ctx.fillStyle = PALETTE.turkeyBody;
    ellipse(ctx, 0, -16, 30, 14);
    ctx.fillStyle = PALETTE.turkeyHead;
    ellipse(ctx, 26, -22, 11, 10);
    ctx.fillStyle = PALETTE.beak;
    ctx.beginPath();
    ctx.moveTo(34, -24);
    ctx.lineTo(44, -20);
    ctx.lineTo(34, -16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.wattle;
    ellipse(ctx, 30, -12, 4, 6);
    ctx.restore();
    return;
  }

  const legSwing = t.grounded ? Math.sin(t.runCycle * 2) * 10 : 6;
  // Legs.
  ctx.strokeStyle = '#f4a261';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-8, -14);
  ctx.lineTo(-8 + legSwing, 0);
  ctx.moveTo(8, -14);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();
  // Fanned tail.
  const tailColors = [PALETTE.tailA, PALETTE.tailB, PALETTE.tailC, PALETTE.tailB, PALETTE.tailA];
  for (let i = 0; i < 5; i++) {
    const ang = -0.9 + i * 0.45;
    ctx.save();
    ctx.translate(-22, -34 + bob);
    ctx.rotate(ang);
    ctx.fillStyle = tailColors[i];
    ellipse(ctx, -16, 0, 22, 8);
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = PALETTE.turkeyBody;
  ellipse(ctx, 0, -34 + bob, 26, 24);
  ctx.fillStyle = PALETTE.turkeyLight;
  ellipse(ctx, 4, -30 + bob, 16, 14);
  // Wing.
  ctx.fillStyle = PALETTE.turkeyDark;
  ellipse(ctx, -4, -32 + bob, 14, 10);
  // Head, beak, wattle, eye.
  ctx.fillStyle = PALETTE.turkeyHead;
  ellipse(ctx, 20, -56 + bob, 12, 11);
  ctx.fillStyle = PALETTE.beak;
  ctx.beginPath();
  ctx.moveTo(28, -58 + bob);
  ctx.lineTo(40, -54 + bob);
  ctx.lineTo(28, -50 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wattle;
  ellipse(ctx, 26, -46 + bob, 4, 7);
  ctx.fillStyle = '#1d3557';
  ellipse(ctx, 23, -59 + bob, 2.5, 2.5);
  ctx.restore();
}

export function drawObstacle(ctx, o) {
  ctx.save();
  if (o.kind === 'fence') {
    ctx.fillStyle = '#e8dcc3';
    ctx.fillRect(o.x, o.y + 8, 6, o.h - 8);
    ctx.fillRect(o.x + o.w - 6, o.y + 8, 6, o.h - 8);
    ctx.fillRect(o.x - 4, o.y, o.w + 8, 8);
    ctx.fillRect(o.x - 4, o.y + 24, o.w + 8, 7);
  } else if (o.kind === 'haybale') {
    ctx.fillStyle = '#e9c46a';
    rr(ctx, o.x, o.y, o.w, o.h, 10);
    ctx.fill();
    ctx.strokeStyle = '#b08954';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2, o.y + o.h / 2, 18, 0, Math.PI * 2);
    ctx.stroke();
  } else if (o.kind === 'mud') {
    ctx.fillStyle = '#5a3a1a';
    ellipse(ctx, o.x + o.w / 2, o.y + o.h / 2, o.w / 2, 8);
    ctx.fillStyle = '#7a5230';
    ellipse(ctx, o.x + o.w / 2 - 14, o.y + o.h / 2, 16, 4);
  } else if (o.kind === 'crate') {
    ctx.fillStyle = '#a9713f';
    ctx.fillRect(o.x, o.y, o.w, o.h);
    ctx.strokeStyle = '#6b4423';
    ctx.lineWidth = 3;
    ctx.strokeRect(o.x + 2, o.y + 2, o.w - 4, o.h - 4);
    ctx.beginPath();
    ctx.moveTo(o.x, o.y);
    ctx.lineTo(o.x + o.w, o.y + o.h);
    ctx.moveTo(o.x + o.w, o.y);
    ctx.lineTo(o.x, o.y + o.h);
    ctx.stroke();
  } else if (o.kind === 'hook') {
    ctx.strokeStyle = '#2b2d42';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(o.x + o.w / 2, o.y - 60);
    ctx.lineTo(o.x + o.w / 2, o.y);
    ctx.stroke();
    ctx.fillStyle = PALETTE.knife;
    ctx.beginPath();
    ctx.moveTo(o.x, o.y);
    ctx.lineTo(o.x + o.w, o.y);
    ctx.lineTo(o.x + o.w / 2, o.y + o.h);
    ctx.closePath();
    ctx.fill();
  } else if (o.kind === 'rack') {
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(o.x, o.y, 8, o.h);
    ctx.fillRect(o.x + o.w - 8, o.y, 8, o.h);
    ctx.strokeStyle = '#c0c7d1';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const px = o.x + 10 + i * 10;
      ctx.beginPath();
      ctx.moveTo(px, o.y + 6);
      ctx.lineTo(px + 5, o.y + 34);
      ctx.stroke();
    }
  } else if (o.kind === 'hay') {
    ctx.fillStyle = '#e9c46a';
    ctx.beginPath();
    ctx.moveTo(o.x, o.y + o.h);
    ctx.lineTo(o.x + o.w / 2, o.y);
    ctx.lineTo(o.x + o.w, o.y + o.h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b08954';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(o.x + 10 + i * 14, o.y + o.h - 8);
      ctx.lineTo(o.x + 16 + i * 14, o.y + 22);
      ctx.stroke();
    }
  } else if (o.kind === 'oven') {
    ctx.fillStyle = PALETTE.oven;
    rr(ctx, o.x, o.y, o.w, o.h, 8);
    ctx.fill();
    ctx.fillStyle = '#2b2d42';
    rr(ctx, o.x + 12, o.y + 14, o.w - 24, 34, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.ovenFire;
    ctx.beginPath();
    ctx.moveTo(o.x + 20, o.y + 44);
    ctx.quadraticCurveTo(o.x + 30, o.y + 18, o.x + 40, o.y + 44);
    ctx.quadraticCurveTo(o.x + 50, o.y + 22, o.x + 60, o.y + 44);
    ctx.quadraticCurveTo(o.x + 70, o.y + 26, o.x + 76, o.y + 44);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f4d35e';
    ctx.fillRect(o.x + 14, o.y + 58, 26, 8);
    ctx.fillRect(o.x + 56, o.y + 58, 26, 8);
  } else if (o.kind === 'knife') {
    ctx.strokeStyle = '#2b2d42';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(o.x + o.w / 2, o.y - 70);
    ctx.lineTo(o.x + o.w / 2, o.y);
    ctx.stroke();
    ctx.save();
    ctx.translate(o.x + o.w / 2, o.y + o.h / 2);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = PALETTE.knife;
    ctx.beginPath();
    ctx.moveTo(-20, -6);
    ctx.lineTo(14, -6);
    ctx.lineTo(22, 0);
    ctx.lineTo(14, 6);
    ctx.lineTo(-20, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.knifeHandle;
    ctx.fillRect(-34, -6, 14, 12);
    ctx.restore();
  } else if (o.kind === 'pan') {
    ctx.fillStyle = '#343a40';
    ellipse(ctx, o.x + o.w / 2, o.y + o.h - 6, o.w / 2, 10);
    ctx.fillStyle = '#6c757d';
    ellipse(ctx, o.x + o.w / 2, o.y + o.h - 10, o.w / 2 - 6, 7);
    ctx.fillStyle = '#f48c06';
    ellipse(ctx, o.x + o.w / 2, o.y + o.h - 12, 10, 5);
  } else if (o.kind === 'pin') {
    ctx.strokeStyle = '#2b2d42';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(o.x + o.w / 2, o.y - 70);
    ctx.lineTo(o.x + o.w / 2, o.y);
    ctx.stroke();
    ctx.fillStyle = '#a9713f';
    rr(ctx, o.x - 8, o.y, o.w + 16, o.h, 10);
    ctx.fill();
    ctx.fillStyle = '#6b4423';
    ellipse(ctx, o.x - 8, o.y + o.h / 2, 6, 8);
    ellipse(ctx, o.x + o.w + 8, o.y + o.h / 2, 6, 8);
  }
  ctx.restore();
}

export function drawPickup(ctx, p, t) {
  if (p.taken) return;
  const bobY = Math.sin(t * 3 + p.x * 0.05) * 3;
  ctx.save();
  ctx.translate(p.x + 14, p.y + 14 + bobY);
  if (p.golden) {
    ctx.fillStyle = 'rgba(244, 211, 94, 0.35)';
    ellipse(ctx, 0, 0, 24, 24);
  }
  ctx.fillStyle = PALETTE.corn;
  rr(ctx, -8, -14, 16, 28, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.cornHusk;
  ctx.beginPath();
  ctx.moveTo(-8, 6);
  ctx.lineTo(-14, 18);
  ctx.lineTo(-2, 12);
  ctx.moveTo(8, 6);
  ctx.lineTo(14, 18);
  ctx.lineTo(2, 12);
  ctx.fill();
  ctx.restore();
}

export function drawHUD(ctx, g) {
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(20, 14, 8, 0.55)';
  rr(ctx, 16, 14, 250, 104, 12);
  ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`SCORE  ${g.score}`, 30, 46);
  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#ffe66d';
  ctx.fillText(`BEST  ${g.best}`, 30, 74);
  ctx.fillText(`${Math.floor(g.distanceM)} m  ·  ${g.stageName}`, 30, 100);

  // Hearts.
  for (let i = 0; i < 3; i++) {
    const hx = VIEW_W - 40 - i * 40;
    ctx.fillStyle = i < g.hearts ? '#d62828' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, 44);
    ctx.bezierCurveTo(hx - 14, 28, hx - 26, 44, hx, 58);
    ctx.bezierCurveTo(hx + 26, 44, hx + 14, 28, hx, 44);
    ctx.fill();
  }

  // Distance progress bar with stage ticks.
  const barX = 300;
  const barW = VIEW_W - 600;
  ctx.fillStyle = 'rgba(20, 14, 8, 0.55)';
  rr(ctx, barX - 6, 20, barW + 12, 22, 11);
  ctx.fill();
  ctx.fillStyle = '#2a9d8f';
  const frac = Math.min(1, g.distanceM / 1500);
  rr(ctx, barX, 24, Math.max(10, barW * frac), 14, 7);
  ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FARMYARD', barX + barW * 0.16, 58);
  ctx.fillText('BARN', barX + barW * 0.5, 58);
  ctx.fillText('KITCHEN', barX + barW * 0.83, 58);
  ctx.fillText('FREEDOM', barX + barW - 4, 58);

  // Farmer proximity meter.
  const meterY = VIEW_H - 34;
  ctx.fillStyle = 'rgba(20, 14, 8, 0.55)';
  rr(ctx, 16, meterY - 8, 420, 26, 12);
  ctx.fill();
  ctx.fillStyle = '#e63946';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('FARMER', 30, meterY + 10);
  const gapFrac = Math.max(0, Math.min(1, g.farmerGap / 520));
  ctx.fillStyle = gapFrac > 0.45 ? '#2a9d8f' : gapFrac > 0.22 ? '#f4a261' : '#d62828';
  rr(ctx, 108, meterY - 2, 300 * gapFrac, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = '13px sans-serif';
  ctx.fillText(gapFrac > 0.45 ? 'far behind' : gapFrac > 0.22 ? 'closing in!' : 'RUN!', 420 - 130, meterY + 10);

  // Dash cooldown pip.
  if (g.dashCooldown > 0) {
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '13px sans-serif';
    ctx.fillText(`dash ${g.dashCooldown.toFixed(1)}s`, 16, VIEW_H - 52);
  } else {
    ctx.fillStyle = '#ffe66d';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('SHIFT = DASH ready!', 16, VIEW_H - 52);
  }

  // Stage banner.
  if (g.bannerTimer > 0) {
    ctx.globalAlpha = Math.min(1, g.bannerTimer);
    ctx.fillStyle = 'rgba(20, 14, 8, 0.65)';
    const tw = ctx.measureText(g.bannerText).width + 60;
    rr(ctx, (VIEW_W - tw) / 2, 120, tw, 52, 14);
    ctx.fill();
    ctx.fillStyle = '#ffe66d';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(g.bannerText, VIEW_W / 2, 156);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

export function drawTitle(ctx, best, hoverStart) {
  ctx.save();
  ctx.fillStyle = 'rgba(30, 18, 8, 0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe66d';
  ctx.font = 'bold 92px sans-serif';
  ctx.fillText('GOBBLE DASH', VIEW_W / 2, 150);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText("Tom's Great Escape — don't be Thanksgiving dinner!", VIEW_W / 2, 200);

  // Big turkey portrait.
  ctx.save();
  ctx.translate(VIEW_W / 2, 330);
  ctx.scale(1.6, 1.6);
  const fake = { x: -26, y: 0, grounded: true, sliding: false, hidden: false, runCycle: 0.4 };
  ctx.translate(26, 0);
  drawTurkey(ctx, fake, false);
  ctx.restore();

  ctx.fillStyle = '#fff8e7';
  ctx.font = '20px sans-serif';
  ctx.fillText('SPACE / ↑ jump      ↓ slide under knives      SHIFT dash      H hide in hay', VIEW_W / 2, 480);
  ctx.fillText('Grab corn for points. Outrun the farmer from the farmyard to the kitchen door.', VIEW_W / 2, 512);
  if (best > 0) {
    ctx.fillStyle = '#ffe66d';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`BEST SCORE: ${best}`, VIEW_W / 2, 548);
  }
  // Start button.
  ctx.fillStyle = hoverStart ? '#f4a261' : '#e76f51';
  rr(ctx, VIEW_W / 2 - 130, 580, 260, 62, 14);
  ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('▶  START RUN', VIEW_W / 2, 621);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = 'rgba(255,248,231,0.85)';
  ctx.fillText('or press ENTER  ·  M mute', VIEW_W / 2, 668);
  ctx.restore();
}

export function drawEnd(ctx, g, hoverRestart) {
  ctx.save();
  ctx.fillStyle = 'rgba(30, 18, 8, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  if (g.state === 'escaped') {
    ctx.fillStyle = '#80ed99';
    ctx.font = 'bold 84px sans-serif';
    ctx.fillText('ESCAPED!', VIEW_W / 2, 170);
    ctx.fillStyle = '#fff8e7';
    ctx.font = '26px sans-serif';
    ctx.fillText('Tom burst through the kitchen door and vanished into the autumn woods.', VIEW_W / 2, 220);
    ctx.fillText('Happy Thanksgiving, Tom — no dinner table for you tonight!', VIEW_W / 2, 254);
  } else {
    ctx.fillStyle = '#e63946';
    ctx.font = 'bold 84px sans-serif';
    ctx.fillText('CAUGHT!', VIEW_W / 2, 170);
    ctx.fillStyle = '#fff8e7';
    ctx.font = '26px sans-serif';
    ctx.fillText('The farmer got Tom... and Thanksgiving dinner is served.', VIEW_W / 2, 220);
    ctx.fillText('The woods were so close. Run again and be sneakier!', VIEW_W / 2, 254);
  }
  ctx.fillStyle = '#ffe66d';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`SCORE  ${g.score}    ·    DISTANCE  ${Math.floor(g.distanceM)} m`, VIEW_W / 2, 330);
  ctx.fillStyle = '#fff8e7';
  ctx.font = '22px sans-serif';
  ctx.fillText(`BEST SCORE  ${g.best}    ·    BEST DISTANCE  ${Math.floor(g.bestDist)} m`, VIEW_W / 2, 368);
  ctx.fillStyle = hoverRestart ? '#f4a261' : '#e76f51';
  rr(ctx, VIEW_W / 2 - 140, 420, 280, 62, 14);
  ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('↻  RUN AGAIN', VIEW_W / 2, 460);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = 'rgba(255,248,231,0.85)';
  ctx.fillText('or press ENTER', VIEW_W / 2, 520);
  ctx.restore();
}

export function drawPaused(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 14, 8, 0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('PAUSED', VIEW_W / 2, 330);
  ctx.font = '22px sans-serif';
  ctx.fillText('Press P to keep running', VIEW_W / 2, 380);
  ctx.restore();
}

export function drawFarmer(ctx, f, turkeyX) {
  const x = farmerX(f, turkeyX);
  if (x < -140 || x > VIEW_W + 40) return;
  const feet = GROUND_Y;
  const bob = Math.abs(Math.sin(f.runCycle * 2)) * -4;
  ctx.save();
  ctx.translate(x, feet + bob);
  const legSwing = Math.sin(f.runCycle * 2) * 12;
  // Legs (overalls).
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-8, -34);
  ctx.lineTo(-8 + legSwing, 0);
  ctx.moveTo(8, -34);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();
  // Body: plaid shirt + overalls.
  ctx.fillStyle = PALETTE.farmerShirt;
  rr(ctx, -20, -72, 40, 42, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(-14, -46, 28, 18);
  // Arm reaching forward with a pitchfork.
  ctx.strokeStyle = PALETTE.farmerSkin;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(10, -62);
  ctx.lineTo(34, -48);
  ctx.stroke();
  ctx.strokeStyle = '#8d99ae';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(30, -70);
  ctx.lineTo(48, -30);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(48, -30);
  ctx.lineTo(42, -20);
  ctx.moveTo(48, -30);
  ctx.lineTo(48, -18);
  ctx.moveTo(48, -30);
  ctx.lineTo(54, -20);
  ctx.stroke();
  // Head: beard, nose, straw hat.
  ctx.fillStyle = PALETTE.farmerSkin;
  ellipse(ctx, 0, -84, 13, 12);
  ctx.fillStyle = '#e9e5d6';
  ellipse(ctx, 2, -76, 11, 7);
  ctx.fillStyle = PALETTE.farmerSkin;
  ellipse(ctx, 14, -84, 4, 3);
  ctx.fillStyle = '#1d3557';
  ellipse(ctx, 8, -88, 2, 2);
  ctx.fillStyle = PALETTE.farmerHat;
  ellipse(ctx, 0, -94, 22, 6);
  ctx.fillRect(-12, -108, 24, 14);
  // "!" when he spots the turkey / lunges.
  if (f.mode === 'lunge' || f.spottedFlash > 0) {
    ctx.fillStyle = '#d62828';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 0, -128);
  } else if (f.mode === 'search') {
    ctx.fillStyle = '#2a9d8f';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', 0, -128);
  }
  ctx.restore();
}
