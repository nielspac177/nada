// Keyboard and mouse, turned into the Input the rules understand.
// W A S D walk · mouse or arrow keys turn · click or J strike · right-click or
// K speak the Word · E interact · R recollect · X lay a relic down.

import { idleInput, type Input } from './sim/game';

export interface Controls {
  yaw: number;
  pitch: number;
  reach: number;
  sample(dt: number): Input;
  lock(): void;
}

export function createControls(canvas: HTMLCanvasElement): Controls {
  const down = new Set<string>();
  const pressed = new Set<string>();
  const mouse = [false, false, false];

  window.addEventListener('keydown', (e) => {
    if (!down.has(e.code)) pressed.add(e.code);
    down.add(e.code);
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  });
  window.addEventListener('keyup', (e) => down.delete(e.code));
  window.addEventListener('blur', () => { down.clear(); mouse.fill(false); });
  canvas.addEventListener('mousedown', (e) => { mouse[e.button] = true; controls.lock(); });
  window.addEventListener('mouseup', (e) => { mouse[e.button] = false; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('mousemove', (e) => {
    if (document.pointerLockElement !== canvas) return;
    controls.yaw -= e.movementX * 0.0028;
    tilt(e.movementY * 0.002);
  });

  const tilt = (d: number) => { controls.pitch = Math.min(1.2, Math.max(0.08, controls.pitch + d)); };
  const zoom = (d: number) => { controls.reach = Math.min(12, Math.max(3.5, controls.reach + d)); };
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); zoom(e.deltaY * 0.006); }, { passive: false });

  const controls: Controls = {
    yaw: Math.PI,
    pitch: 0.4,
    reach: 7.5,
    lock() {
      if (document.pointerLockElement !== canvas) canvas.requestPointerLock?.()?.catch?.(() => {});
    },
    sample(dt) {
      if (down.has('ArrowLeft')) controls.yaw += 2.2 * dt;
      if (down.has('ArrowRight')) controls.yaw -= 2.2 * dt;
      if (down.has('ArrowUp')) tilt(1.2 * dt);
      if (down.has('ArrowDown')) tilt(-1.2 * dt);
      if (down.has('BracketLeft')) zoom(-6 * dt);
      if (down.has('BracketRight')) zoom(6 * dt);
      const fwd = (down.has('KeyW') ? 1 : 0) - (down.has('KeyS') ? 1 : 0);
      const side = (down.has('KeyD') ? 1 : 0) - (down.has('KeyA') ? 1 : 0);
      // The camera sits behind the friar at `yaw`; forward is away from it.
      const fx = -Math.sin(controls.yaw), fz = -Math.cos(controls.yaw);
      const rx = Math.cos(controls.yaw), rz = -Math.sin(controls.yaw);
      const inp: Input = {
        ...idleInput(),
        moveX: fx * fwd + rx * side, moveZ: fz * fwd + rz * side,
        aimX: fx, aimZ: fz,
        attack: mouse[0] || down.has('KeyJ') || down.has('Space'),
        word: mouse[2] || down.has('KeyK'),
        recollect: down.has('KeyR'),
        interact: pressed.has('KeyE'),
        interactHeld: down.has('KeyE'),
        layDown: pressed.has('KeyX'),
      };
      pressed.clear();
      return inp;
    },
  };
  return controls;
}
