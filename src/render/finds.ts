// Draws what lies off the road: stones with words cut in them, the books' images
// set up on plinths, torn leaves, empty niches, and the candle stands.
// Rebuilt only when the ruin or its contents change.

import * as THREE from 'three/webgpu';
import type { Game } from '../sim/game';
import { FIND_BY_ID, type Shape } from '../sim/finds';

export interface Finds { update(g: Game, t: number): void }

export function createFinds(scene: THREE.Scene): Finds {
  let group = new THREE.Group();
  let key = '';
  let flames: THREE.Mesh[] = [];
  let leaves: THREE.Mesh[] = [];
  // The small flame of the night: one bright point low to the ground, kept apart from the rest.
  const guide = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3.2, 1.2) }));
  guide.visible = false;
  scene.add(guide);

  const std = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...extra });
  const glow = (r: number, g: number, b: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });
  const stone = std(0x4a4d5a), dark = std(0x15161b), iron = std(0x0c0c0e, { roughness: 0.5 });
  const cream = glow(1.5, 1.35, 1.0), faint = glow(0.75, 0.7, 0.6), flame = glow(3.2, 1.7, 0.5);
  const water = glow(0.35, 0.6, 1.1), white = glow(1.6, 1.6, 1.5), wood = std(0x3a2a1c);

  const emblem = (shape: Shape, at: THREE.Group) => {
    const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
      const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; at.add(m); return m;
    };
    if (shape === 'bird') {
      // A small bird on a perch, and the thread that keeps it there.
      add(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 5), iron, 0, 1.45, 0);
      add(new THREE.SphereGeometry(0.16, 8, 6), white, 0, 2.02, 0).scale.set(1.3, 1, 1);
      add(new THREE.ConeGeometry(0.05, 0.14, 5), cream, 0.24, 2.04, 0).rotation.z = -Math.PI / 2;
      add(new THREE.CylinderGeometry(0.008, 0.008, 1.0, 3), cream, -0.12, 1.5, 0.1);
    } else if (shape === 'wheel') {
      // A water wheel with its buckets, standing dry.
      add(new THREE.TorusGeometry(0.7, 0.06, 5, 14), wood, 0, 1.8, 0);
      for (let i = 0; i < 4; i++) add(new THREE.BoxGeometry(1.4, 0.05, 0.05), wood, 0, 1.8, 0).rotation.z = (i * Math.PI) / 4;
      for (let i = 0; i < 8; i++) add(new THREE.BoxGeometry(0.16, 0.16, 0.16), dark, Math.cos((i * Math.PI) / 4) * 0.7, 1.8 + Math.sin((i * Math.PI) / 4) * 0.7, 0.1);
    } else if (shape === 'window') {
      // A stone frame with the light coming through it.
      add(new THREE.BoxGeometry(0.16, 1.5, 0.16), stone, -0.5, 1.85, 0);
      add(new THREE.BoxGeometry(0.16, 1.5, 0.16), stone, 0.5, 1.85, 0);
      add(new THREE.BoxGeometry(1.16, 0.16, 0.16), stone, 0, 2.65, 0);
      add(new THREE.PlaneGeometry(0.84, 1.4), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.0, 1.3), side: THREE.DoubleSide }), 0, 1.85, 0);
    } else if (shape === 'basins') {
      // Two basins: one dry at the end of its pipes, one full to the brim.
      add(new THREE.CylinderGeometry(0.42, 0.34, 0.3, 10), stone, -0.55, 1.25, 0);
      add(new THREE.CylinderGeometry(0.42, 0.34, 0.3, 10), stone, 0.55, 1.25, 0);
      add(new THREE.CircleGeometry(0.36, 12), dark, -0.55, 1.41, 0).rotation.x = -Math.PI / 2;
      add(new THREE.CircleGeometry(0.38, 12), water, 0.55, 1.41, 0).rotation.x = -Math.PI / 2;
      add(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 5), iron, -1.05, 1.5, 0).rotation.z = 0.7;
    } else {
      // A mulberry twig and a cocoon hanging from it.
      add(new THREE.CylinderGeometry(0.03, 0.05, 1.3, 5), wood, 0, 1.75, 0).rotation.z = 0.5;
      add(new THREE.CapsuleGeometry(0.11, 0.2, 3, 8), white, 0.22, 1.85, 0);
    }
  };

  const build = (g: Game) => {
    group.traverse((o) => { const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose(); });
    group.removeFromParent();
    group = new THREE.Group(); flames = []; leaves = [];
    scene.add(group);
    if (g.zone !== 'dwelling') return;
    const put = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D = group) => {
      const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
    };
    for (const f of g.finds) {
      const text = FIND_BY_ID.get(f.id)!;
      const at = new THREE.Group(); at.position.set(f.x, 0, f.z); group.add(at);
      if (text.kind === 'inscription' || text.kind === 'mark') {
        // A standing stone. Lines of lettering catch the light; a mark is a gouge where the lettering was.
        put(new THREE.BoxGeometry(1.3, 2.2, 0.3), stone, 0, 1.1, 0, at);
        put(new THREE.BoxGeometry(1.6, 0.25, 0.6), stone, 0, 0.12, 0, at);
        for (const side of [1, -1]) {
          if (text.kind === 'mark') put(new THREE.BoxGeometry(0.7, 0.16, 0.02), dark, 0, 1.5, side * 0.16, at);
          else for (let i = 0; i < 5; i++) put(new THREE.BoxGeometry(0.9 - (i % 2) * 0.2, 0.035, 0.02), faint, 0, 1.75 - i * 0.2, side * 0.16, at);
        }
      } else if (text.kind === 'emblem') {
        put(new THREE.BoxGeometry(1.0, 1.0, 1.0), stone, 0, 0.5, 0, at);
        put(new THREE.BoxGeometry(1.2, 0.12, 1.2), stone, 0, 1.04, 0, at);
        emblem(text.shape!, at);
      } else if (text.kind === 'leaf') {
        put(new THREE.BoxGeometry(0.7, 0.5, 0.5), stone, 0, 0.25, 0, at);
        const page = put(new THREE.PlaneGeometry(0.34, 0.46), text.hand === 'sister' ? white : cream, 0, 0.53, 0, at);
        page.rotation.set(-Math.PI / 2, 0, 0.4); page.castShadow = false;
        leaves.push(page);
      } else {
        // An empty niche: a frame of stone round nothing.
        put(new THREE.BoxGeometry(0.2, 2.0, 0.5), stone, -0.6, 1.0, 0, at);
        put(new THREE.BoxGeometry(0.2, 2.0, 0.5), stone, 0.6, 1.0, 0, at);
        put(new THREE.BoxGeometry(1.4, 0.2, 0.5), stone, 0, 2.1, 0, at);
        put(new THREE.BoxGeometry(1.0, 2.0, 0.1), dark, 0, 1.0, -0.2, at);
      }
    }
    for (const c of g.stands) {
      put(new THREE.CylinderGeometry(0.04, 0.16, 1.5, 6), iron, c.x, 0.75, c.z);
      put(new THREE.CylinderGeometry(0.07, 0.08, 0.5, 7), std(0xd8cdb4), c.x, 1.75, c.z);
      const f = put(new THREE.SphereGeometry(0.1, 8, 6), flame, c.x, 2.12, c.z);
      f.castShadow = false; f.scale.set(1, 1.9, 1);
      flames.push(f);
    }
  };

  return {
    update(g, t) {
      const now = `${g.zone}|${g.dwelling.spots.narrowGate.x},${g.dwelling.spots.narrowGate.z}|${g.finds.map((f) => f.id).join()}|${g.stands.length}`;
      if (now !== key) { key = now; build(g); }
      flames.forEach((f, i) => { f.visible = !!g.stands[i]?.lit; f.scale.y = 1.9 + 0.2 * Math.sin(t * 9 + i); });
      const fl = g.flame;
      guide.visible = !!fl && fl.hideT <= 0 && g.zone === 'dwelling';
      if (fl) { guide.position.set(fl.x, 0.55 + 0.08 * Math.sin(t * 5), fl.z); guide.scale.set(1, 1.7 + 0.25 * Math.sin(t * 13), 1); }
      leaves.forEach((l, i) => { l.position.y = 0.53 + 0.02 * Math.sin(t * 2 + i); });
    },
  };
}
