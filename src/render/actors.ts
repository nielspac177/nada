// Everything that moves: the friar and his cords, the guide, the creatures,
// relics on the ground, the spoken Word, the sweep of the staff.

import * as THREE from 'three/webgpu';
import { MAX_DROPS, type EnemyKind, type Game } from '../sim/game';
import { countCords } from '../sim/loot';
import { QUOTES } from '../sim/quotes';
import { buildCreatures } from './demons';
import { buildFriar, poseFriar, setOpacity, type Friar } from './friar';

const MAX_PER_KIND = 128; // more than any dwelling can hold alive at once
const EYE_VERMIN = new THREE.Color(3.4, 0.55, 0.1);
const EYE_SHADE = new THREE.Color(0.4, 0.55, 1.0);

export interface Actors {
  friar: Friar;
  update(g: Game, dt: number, t: number): void;
}

export function createActors(scene: THREE.Scene): Actors {
  const friar = buildFriar();
  const guide = buildFriar({ habit: 0x6a5642, mantle: 0xf4ecd8, staff: false, ghost: true, hoodUp: true });
  guide.group.scale.setScalar(0.94); // John was a small man
  const teresa = buildFriar({ habit: 0x5c4634, mantle: 0xf4ecd8, staff: false, ghost: true, hoodUp: true, veil: 0x14110f });
  teresa.group.scale.setScalar(0.96);
  // The monk of the Cloud: unnamed, all in white, hood up.
  const cloud = buildFriar({ habit: 0xe6e0d0, mantle: 0xf2ecdc, staff: false, ghost: true, hoodUp: true });
  // The brother on the bench, who is hard to love.
  const brother = buildFriar({ habit: 0x46301f, staff: false });
  brother.group.visible = false;
  setOpacity(guide, 0); setOpacity(teresa, 0); setOpacity(cloud, 0);
  scene.add(friar.group, guide.group, teresa.group, cloud.group, brother.group);
  const fade = new Map([[guide, 0], [teresa, 0], [cloud, 0]]);
  let friarYaw = 0;

  // Creatures: one fused mesh per kind, drawn once for the whole pack.
  const models = buildCreatures();
  const kinds = Object.keys(models) as EnemyKind[];
  const hideMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, flatShading: true, side: THREE.DoubleSide });
  const bodies = {} as Record<EnemyKind, THREE.InstancedMesh>;
  for (const kind of kinds) {
    const mesh = new THREE.InstancedMesh(models[kind].geometry, hideMat, MAX_PER_KIND);
    mesh.frustumCulled = false; mesh.castShadow = true; mesh.count = 0;
    bodies[kind] = mesh;
    scene.add(mesh);
  }
  const eyes = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffffff }), MAX_PER_KIND * 8);
  eyes.frustumCulled = false; eyes.count = 0;
  eyes.setColorAt(0, EYE_VERMIN);
  scene.add(eyes);

  // Relics, Word, staff sweep
  const relicMats = {
    world: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.7, 0.4) }),
    favour: new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 1.6, 2.8) }),
  };
  const relicGeo = new THREE.OctahedronGeometry(0.26);
  const drops = Array.from({ length: MAX_DROPS }, () => { const m = new THREE.Mesh(relicGeo, relicMats.world); m.visible = false; scene.add(m); return m; });
  const boltGeo = new THREE.SphereGeometry(0.18, 10, 8);
  const boltMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.7, 1.6) });
  const bolts = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(boltGeo, boltMat); m.visible = false; scene.add(m); return m; });

  const sweepHolder = new THREE.Group();
  const sweepMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.1, 0.6), transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  const sweep = new THREE.Mesh(new THREE.RingGeometry(1.1, 2.7, 24, 1, -1.25, 2.5), sweepMat);
  sweep.rotation.x = -Math.PI / 2; sweep.position.y = 0.95;
  sweepHolder.add(sweep);
  scene.add(sweepHolder);

  // Cords: a rope from the waist to a weight dragged along the ground.
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 1 });
  const cords = Array.from({ length: 12 }, () => {
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 5), ropeMat);
    const weight = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12), ropeMat);
    rope.visible = weight.visible = false; weight.castShadow = true;
    scene.add(rope, weight);
    return { rope, weight, placed: false };
  });

  const dummy = new THREE.Object3D();
  const up = new THREE.Vector3(0, 1, 0), waist = new THREE.Vector3(), span = new THREE.Vector3();

  return {
    friar,
    update(g, dt, t) {
      const p = g.player;
      friar.group.position.set(p.x, 0, p.z);
      let d = p.face - friarYaw;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      friarYaw += d * (1 - Math.exp(-14 * dt));
      friar.group.rotation.y = friarYaw;
      poseFriar(friar, { moving: p.moving, swing: p.swingT / 0.28, kneel: p.praying || p.recollecting || p.tending > 0, t, dt });

      sweepHolder.position.set(p.x, 0, p.z);
      sweepHolder.rotation.y = p.face - Math.PI / 2;
      sweepMat.opacity = (p.swingT / 0.28) * 0.5;

      // Guide
      // Whoever wrote the words is the one who appears.
      const speaker = g.guidePos && g.guide.active
        ? (QUOTES[g.guide.active.counsel].who.includes('Teresa') ? teresa
          : QUOTES[g.guide.active.counsel].who.includes('Cloud') ? cloud : guide) : null;
      const bench = g.carmel.spots.bench;
      brother.group.visible = g.zone === 'carmel' && g.cleared === 4;
      brother.group.position.set(bench.x, 0, bench.z);
      brother.group.rotation.y = Math.atan2(p.x - bench.x, p.z - bench.z);
      poseFriar(brother, { moving: false, swing: 0, kneel: true, t, dt });
      for (const [figure, now] of fade) {
        const next = now + ((figure === speaker ? 0.85 : 0) - now) * (1 - Math.exp(-2.5 * dt));
        fade.set(figure, next);
        setOpacity(figure, next);
        if (figure === speaker && g.guidePos) {
          figure.group.position.set(g.guidePos.x, 0, g.guidePos.z);
          figure.group.rotation.y = Math.atan2(p.x - g.guidePos.x, p.z - g.guidePos.z);
        }
        poseFriar(figure, { moving: false, swing: 0, kneel: false, t, dt });
      }

      // Cords
      const n = Math.min(cords.length, countCords(g.relics));
      const bx = -Math.sin(friarYaw), bz = -Math.cos(friarYaw);
      cords.forEach((c, i) => {
        c.rope.visible = c.weight.visible = i < n;
        if (i >= n) { c.placed = false; return; }
        const side = (i % 2 ? 1 : -1) * (0.25 + 0.08 * i);
        const tx = p.x + bx * (0.9 + 0.3 * i) + bz * side, tz = p.z + bz * (0.9 + 0.3 * i) - bx * side;
        if (!c.placed) { c.weight.position.set(tx, 0.11, tz); c.placed = true; }
        const k = 1 - Math.exp(-(5 - i * 0.25) * dt);
        c.weight.position.x += (tx - c.weight.position.x) * k;
        c.weight.position.z += (tz - c.weight.position.z) * k;
        waist.set(p.x + bx * 0.3, 0.8, p.z + bz * 0.3);
        span.subVectors(c.weight.position, waist);
        const len = span.length();
        c.rope.position.copy(waist).addScaledVector(span, 0.5);
        c.rope.scale.set(1, len, 1);
        c.rope.quaternion.setFromUnitVectors(up, span.divideScalar(len || 1));
      });

      // Creatures
      const counts: Record<EnemyKind, number> = { viper: 0, toad: 0, glutton: 0, shade: 0, pride: 0 };
      let eyeCount = 0;
      for (const e of g.enemies) {
        const model = models[e.kind], i = counts[e.kind];
        if (i >= MAX_PER_KIND) continue;
        counts[e.kind]++;
        const s = e.scale * (e.hitT > 0 ? 1.18 : 1);
        const lunge = Math.min(1, Math.max(0, (e.cd - 1.1) / 0.3));
        let yaw = Math.atan2(p.x - e.x, p.z - e.z), y = 0, pitch = lunge * 0.35, roll = 0;
        if (e.kind === 'viper') { yaw += Math.sin(t * 9 + e.id) * 0.3; roll = Math.sin(t * 9 + e.id + 1) * 0.12; }
        else if (e.kind === 'toad') y = Math.abs(Math.sin(t * 4 + e.id)) * 0.28;
        else if (e.kind === 'glutton' || e.kind === 'pride') { y = Math.sin(t * 3 + e.id) * 0.05; roll = Math.sin(t * 2.2 + e.id) * 0.05; pitch += 0.12; }
        else { y = 0.08 + Math.sin(t * 1.6 + e.id) * 0.08; roll = Math.sin(t * 1.3 + e.id) * 0.07; }
        const fx = Math.sin(yaw), fz = Math.cos(yaw);
        const px = e.x + fx * lunge * 0.4, pz = e.z + fz * lunge * 0.4;
        dummy.position.set(px, y, pz);
        dummy.rotation.set(pitch, yaw, roll, 'YXZ');
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        bodies[e.kind].setMatrixAt(i, dummy.matrix);

        const [ex, ey, ez] = model.eye;
        for (const side of [-1, 1]) {
          dummy.position.set(px + (fx * ez + fz * ex * side) * s, y + ey * s, pz + (fz * ez - fx * ex * side) * s);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.setScalar(model.eyeSize * s);
          dummy.updateMatrix();
          eyes.setMatrixAt(eyeCount, dummy.matrix);
          eyes.setColorAt(eyeCount, e.kind === 'shade' ? EYE_SHADE : EYE_VERMIN);
          eyeCount++;
        }
      }
      for (const kind of kinds) {
        bodies[kind].count = counts[kind];
        bodies[kind].instanceMatrix.needsUpdate = true;
      }
      eyes.count = eyeCount;
      eyes.instanceMatrix.needsUpdate = true;
      if (eyes.instanceColor) eyes.instanceColor.needsUpdate = true;

      drops.forEach((m, i) => {
        const drop = g.drops[i];
        m.visible = !!drop;
        if (!drop) return;
        m.material = relicMats[drop.relic.family];
        m.position.set(drop.x, 0.6 + Math.sin(t * 2 + i) * 0.1, drop.z);
        m.rotation.y = t * 1.5 + i;
      });
      bolts.forEach((m, i) => {
        const b = g.bolts[i];
        m.visible = !!b;
        if (b) m.position.set(b.x, 1.1, b.z);
      });
    },
  };
}
