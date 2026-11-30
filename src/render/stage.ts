// The renderer, camera, lights, fog and glow. Uses the newer graphics API
// (WebGPU) where the browser has it and falls back to WebGL2 by itself.

import * as THREE from 'three/webgpu';
import { pass } from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { SCALES, keepPace, newPace, pixelRatioFor } from './pace';

export type MoodName = 'carmel' | 'blue' | 'late' | 'dawn' | 'day' | 'morning' | 'night' | 'nightfall'
  | 'ruin1' | 'ruin2' | 'ruin3' | 'ruin4' | 'ruin5' | 'ruin6' | 'ruin7';
interface Mood {
  bg: number; fog: number; density: number; hemi: number; light: number; lightColor: number;
  sky: number; skyTint: number; morn: number; // morn: how much of the morning sky shows, 0 to 1
}

// The Carmel passes through four hours. Each dwelling has an hour of its own,
// and none of them is quite a natural one.
const MOODS: Record<MoodName, Mood> = {
  carmel: { bg: 0x0e1a3a, fog: 0x18264a, density: 0.014, hemi: 1.3, light: 2.0, lightColor: 0xffb46a, sky: 0.8, skyTint: 0xffffff, morn: 0 },
  blue: { bg: 0x0a1430, fog: 0x122044, density: 0.016, hemi: 1.1, light: 1.3, lightColor: 0xa8c0ff, sky: 0.68, skyTint: 0xc8d6ff, morn: 0 },
  late: { bg: 0x081026, fog: 0x0f1a3a, density: 0.015, hemi: 1.0, light: 1.5, lightColor: 0xd8dcff, sky: 0.9, skyTint: 0xe6ecff, morn: 0 },
  dawn: { bg: 0x2a1c28, fog: 0x4a3040, density: 0.016, hemi: 1.3, light: 2.3, lightColor: 0xffc0a0, sky: 0.9, skyTint: 0xffffff, morn: 0.45 },
  day: { bg: 0x6f7480, fog: 0x8a8f98, density: 0.008, hemi: 1.9, light: 3.0, lightColor: 0xfff2dc, sky: 1, skyTint: 0xffffff, morn: 1 },
  morning: { bg: 0x8a8590, fog: 0x8f8a92, density: 0.008, hemi: 2.0, light: 3.2, lightColor: 0xfff0d8, sky: 1, skyTint: 0xffffff, morn: 1 },
  night: { bg: 0x010103, fog: 0x020308, density: 0.045, hemi: 0.4, light: 0.5, lightColor: 0x8090b0, sky: 0.05, skyTint: 0x8090b0, morn: 0 },
  // The first night is nightfall, "prima noche, que es cuando se acaba de carecer del objeto de las cosas"
  // (Ascent I.2.5): not black, but a grey in which things fade from sight a few paces off.
  // The black one above is midnight, which John keeps for the second.
  nightfall: { bg: 0x0c0d12, fog: 0x171920, density: 0.075, hemi: 1.0, light: 0.55, lightColor: 0x97a0b8, sky: 0.05, skyTint: 0x8090b0, morn: 0 },
  ruin1: { bg: 0x17100a, fog: 0x3a2718, density: 0.019, hemi: 2.3, light: 1.5, lightColor: 0xffd9a0, sky: 0.6, skyTint: 0xffffff, morn: 0 },
  ruin2: { bg: 0x0c1830, fog: 0x2c4a68, density: 0.021, hemi: 2.2, light: 1.3, lightColor: 0xa8c0ff, sky: 0.62, skyTint: 0xffffff, morn: 0 },
  ruin3: { bg: 0x4a3c24, fog: 0x8f7850, density: 0.019, hemi: 2.3, light: 2.6, lightColor: 0xffd070, sky: 0.36, skyTint: 0xffffff, morn: 0 },
  ruin4: { bg: 0x22303a, fog: 0x6c7a80, density: 0.019, hemi: 2.3, light: 1.4, lightColor: 0xbfffe8, sky: 0.4, skyTint: 0xffffff, morn: 0 },
  ruin5: { bg: 0x4a3f3c, fog: 0x7c6c68, density: 0.014, hemi: 1.8, light: 1.4, lightColor: 0xffeed8, sky: 0.36, skyTint: 0xffffff, morn: 0 },
  ruin6: { bg: 0x10161e, fog: 0x344450, density: 0.021, hemi: 2.2, light: 1.5, lightColor: 0xdfe6ff, sky: 0.8, skyTint: 0xffffff, morn: 0 },
  ruin7: { bg: 0x8a7858, fog: 0xa08a64, density: 0.008, hemi: 1.0, light: 0.9, lightColor: 0xffe6b8, sky: 0.5, skyTint: 0xffffff, morn: 0 },
};

export interface Stage {
  renderer: THREE.WebGPURenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  light: THREE.DirectionalLight;
  candleLights: THREE.PointLight[];
  fill: THREE.PointLight;
  skyLevel: number;
  skyTint: THREE.Color;
  morn: number;
  backend: string;
  setMood(name: MoodName, dt: number, instant?: boolean): void;
  setRetro(on: boolean): void;
  render(): void;
}

export async function createStage(canvas: HTMLCanvasElement): Promise<Stage> {
  // `?webgl=1` in the address draws with WebGL2, as on devices without WebGPU: for testing.
  const forceWebGL = new URLSearchParams(location.search).has('webgl');
  const renderer = new THREE.WebGPURenderer({ canvas, antialias: true, forceWebGL });
  await renderer.init();
  // The picture is drawn finely enough to show the paint and the cut of the crystal,
  // and smaller if the game is slow (pace.ts). Retro mode (P) draws a small picture
  // and scales it up with hard pixels: far less work for the graphics card.
  let retro = false, lastFrame = 0;
  const pace = newPace(), touch = matchMedia('(pointer: coarse)').matches;
  const applyRatio = () => {
    renderer.setPixelRatio(retro ? Math.min(1, 420 / Math.max(1, Math.min(window.innerWidth, window.innerHeight)))
      : pixelRatioFor(window.innerWidth, window.innerHeight, window.devicePixelRatio, touch) * SCALES[pace.step]);
    canvas.classList.toggle('retro', retro);
  };
  applyRatio();
  renderer.setSize(Math.max(1, window.innerWidth), Math.max(1, window.innerHeight));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  const bg = new THREE.Color(MOODS.carmel.bg);
  scene.background = bg;
  const fog = new THREE.FogExp2(MOODS.carmel.fog, MOODS.carmel.density);
  scene.fog = fog;

  const camera = new THREE.PerspectiveCamera(55, Math.max(1, window.innerWidth) / Math.max(1, window.innerHeight), 0.1, 500);

  camera.fov = camera.aspect < 1 ? 78 : 55;
  camera.updateProjectionMatrix();

  const hemi = new THREE.HemisphereLight(0x8f88b4, 0x5a4a3a, 1);
  scene.add(hemi);

  // The one light. It is always there; nothing the friar does produces it.
  const light = new THREE.DirectionalLight(0xffa860, 2);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  const sc = light.shadow.camera;
  sc.left = -24; sc.right = 24; sc.top = 24; sc.bottom = -24; sc.near = 1; sc.far = 80;
  light.shadow.bias = -0.002;
  scene.add(light, light.target);

  const candleLights: THREE.PointLight[] = [];
  for (let i = 0; i < 4; i++) {
    const p = new THREE.PointLight(0xff9440, 0, 13, 2);
    candleLights.push(p);
    scene.add(p);
  }

  // A soft light that goes with the friar, so that he and what is next to him can
  // always be seen, in shadow too. It means nothing; it is there for the player's eyes.
  const fill = new THREE.PointLight(0xffe2c0, 0, 20, 1.4);
  scene.add(fill);

  const pipeline = new THREE.RenderPipeline(renderer);
  const scenePass = pass(scene, camera);
  const colour = scenePass.getTextureNode('output');
  pipeline.outputNode = colour.add(bloom(colour, 0.55, 0.6, 0.9));

  window.addEventListener('resize', () => {
    if (!window.innerWidth || !window.innerHeight) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.fov = camera.aspect < 1 ? 78 : 55; // a phone held upright needs a wider view
    camera.updateProjectionMatrix();
    applyRatio();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const tmp = new THREE.Color();
  const stage: Stage = {
    renderer, scene, camera, light, candleLights, fill,
    skyLevel: 1,
    skyTint: new THREE.Color(0xffffff),
    morn: 0,
    backend: (renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend ? 'WebGPU' : 'WebGL2',
    setMood(name, dt, instant = false) {
      const m = MOODS[name], k = instant ? 1 : 1 - Math.exp(-1.2 * dt);
      bg.lerp(tmp.set(m.bg), k);
      fog.color.lerp(tmp.set(m.fog), k);
      fog.density += (m.density - fog.density) * k;
      hemi.intensity += (m.hemi - hemi.intensity) * k;
      light.intensity += (m.light - light.intensity) * k;
      light.color.lerp(tmp.set(m.lightColor), k);
      stage.skyLevel += (m.sky - stage.skyLevel) * k;
      stage.skyTint.lerp(tmp.set(m.skyTint), k);
      stage.morn += (m.morn - stage.morn) * k;
    },
    setRetro(on) { retro = on; applyRatio(); renderer.setSize(window.innerWidth, window.innerHeight); },
    render() {
      if (!window.innerWidth || !window.innerHeight) return;
      const now = performance.now(), took = lastFrame ? now - lastFrame : 0;
      lastFrame = now;
      if (!retro && !document.hidden && keepPace(pace, took)) { applyRatio(); renderer.setSize(window.innerWidth, window.innerHeight); }
      pipeline.render();
    },
  };
  return stage;
}
