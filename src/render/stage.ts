// The renderer, camera, lights, fog and glow. Uses the newer graphics API
// (WebGPU) where the browser has it and falls back to WebGL2 by itself.

import * as THREE from 'three/webgpu';
import { pass } from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';

export type MoodName = 'carmel' | 'dwelling' | 'night' | 'morning';
interface Mood { bg: number; fog: number; density: number; hemi: number; light: number; lightColor: number; sky: number }

const MOODS: Record<MoodName, Mood> = {
  carmel: { bg: 0x16111c, fog: 0x2a1c24, density: 0.02, hemi: 1.1, light: 2.2, lightColor: 0xffa860, sky: 1 },
  dwelling: { bg: 0x05060a, fog: 0x0a0c12, density: 0.036, hemi: 0.85, light: 1.5, lightColor: 0xffd9a0, sky: 0 },
  morning: { bg: 0x8a8590, fog: 0x8f8a92, density: 0.008, hemi: 2.0, light: 3.2, lightColor: 0xfff0d8, sky: 2.6 },
  night: { bg: 0x010103, fog: 0x020308, density: 0.045, hemi: 0.4, light: 0.5, lightColor: 0x8090b0, sky: 0.04 },
};

export interface Stage {
  renderer: THREE.WebGPURenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  light: THREE.DirectionalLight;
  candleLights: THREE.PointLight[];
  skyLevel: number;
  backend: string;
  setMood(name: MoodName, dt: number, instant?: boolean): void;
  setRetro(on: boolean): void;
  render(): void;
}

export async function createStage(canvas: HTMLCanvasElement): Promise<Stage> {
  const renderer = new THREE.WebGPURenderer({ canvas, antialias: true });
  await renderer.init();
  // Retro mode draws a small picture and scales it up with hard pixels:
  // far less work for the graphics card, and it suits rough shapes.
  let retro = true;
  const applyRatio = () => {
    renderer.setPixelRatio(retro ? Math.min(1, 420 / Math.max(1, Math.min(window.innerWidth, window.innerHeight))) : Math.min(window.devicePixelRatio, 2));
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

  const hemi = new THREE.HemisphereLight(0x7d74a6, 0x2e241b, 1);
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
    renderer, scene, camera, light, candleLights,
    skyLevel: 1,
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
    },
    setRetro(on) { retro = on; applyRatio(); renderer.setSize(window.innerWidth, window.innerHeight); },
    render() { if (window.innerWidth && window.innerHeight) pipeline.render(); },
  };
  return stage;
}
