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
  const stick = { x: 0, y: 0 };
  const touch = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
  if (touch) setUpTouch();

  // Phones: the left pad walks, the buttons stand in for keys, and dragging
  // anywhere else on the picture turns and tilts the camera.
  function setUpTouch() {
    document.body.classList.add('touch');
    const pad = document.getElementById('stick')!, knob = document.getElementById('knob')!;
    pad.style.pointerEvents = 'auto'; pad.style.touchAction = 'none';
    const moveKnob = (e: PointerEvent) => {
      const r = pad.getBoundingClientRect();
      let x = (e.clientX - (r.left + r.width / 2)) / (r.width / 2), y = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      const len = Math.hypot(x, y);
      if (len > 1) { x /= len; y /= len; }
      stick.x = x; stick.y = y;
      knob.style.transform = `translate(${x * 37}px, ${y * 37}px)`;
    };
    const release = () => { stick.x = stick.y = 0; knob.style.transform = ''; };
    // Capture keeps the thumb's moves coming even when it slides off the pad.
    const capture = (el: Element, id: number) => { try { el.setPointerCapture(id); } catch { /* not every pointer can be captured */ } };
    let thumb: number | null = null;
    const letGo = (e: PointerEvent) => { if (e.pointerId === thumb) { thumb = null; release(); } };
    pad.addEventListener('pointerdown', (e) => { thumb = e.pointerId; capture(pad, e.pointerId); moveKnob(e); });
    pad.addEventListener('pointermove', (e) => { if (e.pointerId === thumb) moveKnob(e); });
    pad.addEventListener('pointerup', letGo);
    pad.addEventListener('pointercancel', letGo);
    for (const b of document.querySelectorAll<HTMLButtonElement>('#touch button')) {
      const key = b.dataset.key!;
      const up = () => { down.delete(key); b.classList.remove('down'); };
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); capture(b, e.pointerId); if (!down.has(key)) pressed.add(key); down.add(key); b.classList.add('down'); });
      b.addEventListener('pointerup', up);
      b.addEventListener('pointercancel', up);
    }
    let look: { id: number; x: number; y: number } | null = null;
    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') look = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
    canvas.addEventListener('pointermove', (e) => {
      if (!look || e.pointerId !== look.id) return;
      controls.yaw -= (e.clientX - look.x) * 0.006;
      tilt((e.clientY - look.y) * 0.004);
      look.x = e.clientX; look.y = e.clientY;
    });
    const endLook = (e: PointerEvent) => { if (look && e.pointerId === look.id) look = null; };
    canvas.addEventListener('pointerup', endLook);
    canvas.addEventListener('pointercancel', endLook);
  }
  const mouse = [false, false, false];

  window.addEventListener('keydown', (e) => {
    if (!down.has(e.code)) pressed.add(e.code);
    down.add(e.code);
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  });
  window.addEventListener('keyup', (e) => down.delete(e.code));
  window.addEventListener('blur', () => { down.clear(); mouse.fill(false); });
  canvas.addEventListener('mousedown', (e) => { if (touch) return; mouse[e.button] = true; controls.lock(); });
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
      if (!touch && document.pointerLockElement !== canvas) canvas.requestPointerLock?.()?.catch?.(() => {});
    },
    sample(dt) {
      if (down.has('ArrowLeft')) controls.yaw += 2.2 * dt;
      if (down.has('ArrowRight')) controls.yaw -= 2.2 * dt;
      if (down.has('ArrowUp')) tilt(1.2 * dt);
      if (down.has('ArrowDown')) tilt(-1.2 * dt);
      if (down.has('BracketLeft')) zoom(-6 * dt);
      if (down.has('BracketRight')) zoom(6 * dt);
      const fwd = (down.has('KeyW') ? 1 : 0) - (down.has('KeyS') ? 1 : 0) - stick.y;
      const side = (down.has('KeyD') ? 1 : 0) - (down.has('KeyA') ? 1 : 0) + stick.x;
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
