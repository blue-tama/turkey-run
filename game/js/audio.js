// Gobble Dash — all sound is synthesized with WebAudio. No audio files.
// A tiny note scheduler plays a folksy plucked loop while running.

let ctx = null;
let muted = false;
let musicTimer = null;
let musicStep = 0;

// A cheerful pentatonic walk in C major, one note per beat.
const MELODY = [523, 587, 659, 784, 659, 587, 523, 392, 440, 523, 587, 659, 587, 523, 440, 392];
const BASS = [131, 131, 175, 196, 175, 131, 131, 98, 110, 131, 131, 175, 131, 131, 110, 98];

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch (e) {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  if (muted) stopMusic();
  return muted;
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function sfxClick() {
  tone(660, 0.07, 'triangle', 0.12);
}

export function sfxSlide() {
  tone(500, 0.16, 'sine', 0.08, 0, 180);
}

export function sfxHide() {
  tone(700, 0.1, 'sine', 0.1);
  tone(500, 0.16, 'sine', 0.1, 0.09);
}

export function sfxJump() {
  tone(280, 0.18, 'sine', 0.16, 0, 620);
}

export function sfxDash() {
  tone(900, 0.22, 'sawtooth', 0.07, 0, 220);
  tone(1400, 0.14, 'sine', 0.06, 0.02, 500);
}

export function sfxPickup(golden = false) {
  if (golden) {
    tone(880, 0.1, 'sine', 0.16);
    tone(1174, 0.12, 'sine', 0.16, 0.08);
    tone(1568, 0.18, 'sine', 0.16, 0.16);
  } else {
    tone(988, 0.09, 'sine', 0.14);
    tone(1319, 0.12, 'sine', 0.14, 0.07);
  }
}

export function sfxHurt() {
  tone(220, 0.25, 'sawtooth', 0.14, 0, 90);
  tone(160, 0.3, 'square', 0.08, 0.05, 70);
}

export function sfxGobble() {
  // Two quick descending clucks, the turkey's signature sound.
  tone(420, 0.09, 'square', 0.1, 0, 300);
  tone(380, 0.09, 'square', 0.1, 0.1, 260);
  tone(340, 0.14, 'square', 0.1, 0.2, 220);
}

export function sfxSpotted() {
  tone(1046, 0.09, 'square', 0.12);
  tone(1046, 0.09, 'square', 0.12, 0.12);
  tone(1568, 0.2, 'square', 0.12, 0.24);
}

export function sfxCaught() {
  const notes = [392, 370, 349, 311];
  notes.forEach((n, i) => tone(n, 0.34, 'sawtooth', 0.12, i * 0.3));
}

export function sfxEscaped() {
  const notes = [523, 659, 784, 1046, 784, 1046, 1319];
  notes.forEach((n, i) => tone(n, 0.22, 'triangle', 0.16, i * 0.13));
  sfxGobble();
}

export function startMusic() {
  if (!ctx || muted || musicTimer) return;
  musicTimer = setInterval(() => {
    if (muted) return;
    const m = MELODY[musicStep % MELODY.length];
    const b = BASS[musicStep % BASS.length];
    tone(m, 0.32, 'triangle', 0.05);
    if (musicStep % 2 === 0) tone(b, 0.4, 'sine', 0.07);
    musicStep++;
  }, 240);
}

export function stopMusic() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}
