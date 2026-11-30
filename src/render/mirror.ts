// The mirrors: "parecióme ser como un espejo claro toda ... y en el centro de ella se
// me representó Cristo nuestro Señor" (Vida 40.5, checked in two Spanish texts and one
// English). There is no figure in the light at its centre.
//
// In the first two dwellings a mist lies over the mirror and it is very black: "cubrirse
// este espejo de gran niebla y quedar muy negro ... aunque esté siempre presente". The
// light is the same under it, and a glimpse shows it. How thick the mist is in each
// dwelling is the game's. It never answers to anything the player does, or it would be a bar.
//
// The friar is not in the mirror until the seventh dwelling: "no nos vemos en este
// espejo que contemplamos" (Moradas VII.2, checked). That he is in the one there is the
// game's. Teresa's broken mirror is left out on purpose.

import * as THREE from 'three/webgpu';
import { color, mix, mx_noise_float, positionLocal, positionWorld, reflector, smoothstep, time, vec2, vec3 } from 'three/tsl';
import type { Mirror } from '../sim/dungeon';
import type { Look } from './looks';

type Uniform = ReturnType<typeof import('three/tsl').uniform<'float', number>>;

export interface Mirrors {
  group: THREE.Group;
  /** What must not be seen in the mirror, and the light whose shadows must not be drawn again without it. */
  leaveOut(body: THREE.Object3D | null, light: THREE.DirectionalLight): void;
  dispose(): void;
}

export function buildMirrors(places: readonly Mirror[], look: Look, light: Uniform, seen: Uniform): Mirrors {
  const group = new THREE.Group();
  const small = matchMedia('(pointer: coarse)').matches;
  // A real reflection: the place is drawn once more, smaller, while a mirror is on the screen.
  // The mirrors of a pair are in one wall, so they share it.
  const glass = reflector({ resolutionScale: small ? 0.3 : 0.5, bounces: false });

  const outline = new THREE.Shape();
  outline.moveTo(-1, -1.3); outline.lineTo(1, -1.3); outline.lineTo(1, 1.3);
  outline.absarc(0, 1.3, 1, 0, Math.PI, false);
  const geometry = new THREE.ShapeGeometry(outline, 16);

  const mat = new THREE.MeshBasicNodeMaterial();
  const at = positionLocal.xy.sub(vec2(0, 0.45)), far = at.length();
  // The light at the centre: the same light as in the crystal. In the nights it is not seen.
  // Nor under any mist, however thin: "no se puede representar ni ver este Señor". Only a glimpse shows it.
  const core = smoothstep(0, 1.15, far).oneMinus();
  const inner = color(look.crystal).mul(core.pow(5).mul(1.5).add(core.pow(2).mul(0.28))).mul(light).mul(look.mist > 0 ? seen : 1);
  const clear = glass.rgb.mul(vec3(0.86, 0.89, 0.93)).add(inner);
  const p = positionWorld;
  const drift = mx_noise_float(vec3(p.x.mul(0.9).add(time.mul(0.05)), p.y.mul(0.7).sub(time.mul(0.03)), p.z.mul(0.9).add(time.mul(0.04))))
    .add(mx_noise_float(p.mul(2.3).add(time.mul(0.06))).mul(0.4)).mul(0.5).add(0.5);
  const cover = smoothstep(0, 0.45, drift.add(look.mist - 0.5)).mul(look.mist > 0 ? Math.min(1, look.mist + 0.15) : 0).mul(seen.mul(0.96).oneMinus());
  const mist = mix(color(0x050506), color(0x2b2a2d), drift.pow(2.2));
  mat.colorNode = look.mist > 0 ? mix(clear, mist, cover) : clear;

  // A thin rim, so that it can be told from the other arches.
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xb9bcc4, roughness: 0.25, metalness: 0.7 });
  const bend = new THREE.TorusGeometry(1.02, 0.045, 6, 20, Math.PI), post = new THREE.BoxGeometry(0.09, 2.6, 0.09), sill = new THREE.BoxGeometry(2.13, 0.09, 0.09);
  places.forEach((m, i) => {
    const one = new THREE.Group();
    one.position.set(m.x + m.dx * 0.14, 1.36, m.z + m.dz * 0.14);
    one.rotation.y = Math.atan2(m.dx, m.dz);
    const face = new THREE.Mesh(geometry, mat);
    if (i === 0) face.add(glass.target);
    one.add(face);
    const put = (geo: THREE.BufferGeometry, x: number, y: number) => { const r = new THREE.Mesh(geo, rimMat); r.position.set(x, y, 0); one.add(r); };
    put(bend, 0, 1.3); put(post, -1.02, 0); put(post, 1.02, 0); put(sill, 0, -1.3);
    group.add(one);
  });

  let body: THREE.Object3D | null = null, lamp: THREE.DirectionalLight | null = null;
  const base = glass.reflector as unknown as { updateBefore(frame: unknown): unknown };
  const draw = base.updateBefore.bind(base);
  base.updateBefore = (frame) => {
    // Under a thick mist nothing would be seen of it.
    if (look.mist > 0.85 && seen.value < 0.01) return undefined;
    const shown = body?.visible, shadow = lamp?.shadow, live = shadow?.autoUpdate;
    if (body) body.visible = false;
    if (shadow) shadow.autoUpdate = false;
    try { return draw(frame); } finally {
      if (body) body.visible = shown!;
      if (shadow) shadow.autoUpdate = live!;
    }
  };

  return {
    group,
    leaveOut(what, from) { body = what; lamp = from; },
    dispose() { glass.dispose(); },
  };
}
