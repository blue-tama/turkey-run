// Gobble Dash — keyboard and mouse input.
// Keys are edge-triggered through a small pressed-set the game polls each
// frame; clicks are delivered as canvas coordinates the game maps to buttons.

export const input = {
  keys: new Set(),
  pressed: new Set(),
  mouseX: 0,
  mouseY: 0,
  clicked: false,
  clickedX: 0,
  clickedY: 0,
};

const JUMP_KEYS = ['Space', 'ArrowUp', 'KeyW'];
const SLIDE_KEYS = ['ArrowDown', 'KeyS'];
const DASH_KEYS = ['ShiftLeft', 'ShiftRight', 'KeyX', 'KeyK'];
const HIDE_KEYS = ['KeyH'];

export function jumpPressed() {
  return JUMP_KEYS.some((k) => input.pressed.has(k));
}

export function slideHeld() {
  return SLIDE_KEYS.some((k) => input.keys.has(k));
}

export function slidePressed() {
  return SLIDE_KEYS.some((k) => input.pressed.has(k));
}

export function dashPressed() {
  return DASH_KEYS.some((k) => input.pressed.has(k));
}

export function hidePressed() {
  return HIDE_KEYS.some((k) => input.pressed.has(k)) || slidePressed();
}

export function confirmPressed() {
  return input.pressed.has('Enter') || input.pressed.has('NumpadEnter');
}

export function pausePressed() {
  return input.pressed.has('KeyP') || input.pressed.has('Escape');
}

export function mutePressed() {
  return input.pressed.has('KeyM');
}

export function endFrame() {
  input.pressed.clear();
  input.clicked = false;
}

export function bindInput(canvas, scaleFn) {
  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }
    if (!e.repeat) input.pressed.add(e.code);
    input.keys.add(e.code);
  });
  window.addEventListener('keyup', (e) => {
    input.keys.delete(e.code);
  });
  window.addEventListener('blur', () => {
    input.keys.clear();
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = scaleFn(e.clientX, e.clientY);
    input.mouseX = p.x;
    input.mouseY = p.y;
  });
  canvas.addEventListener('pointerdown', (e) => {
    const p = scaleFn(e.clientX, e.clientY);
    input.mouseX = p.x;
    input.mouseY = p.y;
    input.clicked = true;
    input.clickedX = p.x;
    input.clickedY = p.y;
  });
}

export function anyKeyPressed() {
  return input.pressed.size > 0;
}

export function inside(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}
