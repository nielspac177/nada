// Everything that moves: the friar and his cords, the guide, the creatures,
// relics on the ground, the spoken Word, the sweep of the staff.

import * as THREE from 'three/webgpu';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { MAX_DROPS, type EnemyKind, type Game } from '../sim/game';
import { countCords } from '../sim/loot';
import { QUOTES } from '../sim/quotes';
import { buildCreatures } from './demons';
import { creatureMaterial, standing } from './etch';
import { buildFriar, poseFriar, setOpacity, type Friar } from './friar';

const MAX_PER_KIND = 128; // more than any dwelling can hold alive at once
const EYE_VERMIN = new THREE.Color(3.4, 0.55, 0.1);
const EYE_SHADE = new THREE.Color(0.4, 0.55, 1.0);

export interface Actors {
  friar: Friar;
  update(g: Game, dt: number, t: number): void;
}

// Instance tints for the creatures: pale before a blow, dull while dazed.
const TINT_NONE = new THREE.Color(1, 1, 1), TINT_TELL = new THREE.Color(6, 5.4, 4.8), TINT_STUN = new THREE.Color(0.45, 0.45, 0.6);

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

  // The modelled friar: a generated, textured figure with a skeleton and three motions.
  // Until it has loaded (or if it never does) the figure built from simple shapes stands in.
  type Motion = 'walk' | 'idle' | 'attack';
  let prayer = 0;
  // The praying pose, given as where each bone should point (in the friar's own frame:
  // +z is ahead of him, +y is up, and `side` is +1 or -1 for his two sides).
  // Order matters: a parent is set before its child.
  const PRAY: [bone: string, child: string, aim: (side: number) => [number, number, number]][] = [
    ['LeftUpLeg', 'LeftLeg', () => [0, -1, 0.12]], ['RightUpLeg', 'RightLeg', () => [0, -1, 0.12]],
    ['LeftLeg', 'LeftFoot', () => [0, -0.12, -1]], ['RightLeg', 'RightFoot', () => [0, -0.12, -1]],
    ['LeftArm', 'LeftForeArm', (s) => [0.22 * s, -0.86, 0.42]], ['RightArm', 'RightForeArm', (s) => [0.22 * s, -0.86, 0.42]],
    ['LeftForeArm', 'LeftHand', (s) => [-0.7 * s, 0.62, 0.38]], ['RightForeArm', 'RightHand', (s) => [-0.7 * s, 0.62, 0.38]],
    ['neck', 'Head', () => [0, 0.86, 0.5]], ['Head', 'head_end', () => [0, 0.62, 0.78]],
  ];
  const bones: Record<string, THREE.Object3D | null> = {};
  const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vT = new THREE.Vector3();
  const qTurn = new THREE.Quaternion(), qWorld = new THREE.Quaternion(), qParent = new THREE.Quaternion(), qGoal = new THREE.Quaternion();
  /** Turn `bone` so that the line from it to `child` points along `goal` (a world direction), by `weight`. */
  const aimBone = (bone: THREE.Object3D, child: THREE.Object3D, goal: THREE.Vector3, weight: number) => {
    bone.updateWorldMatrix(true, true);
    vB.setFromMatrixPosition(child.matrixWorld).sub(vA.setFromMatrixPosition(bone.matrixWorld)).normalize();
    qTurn.setFromUnitVectors(vB, goal);
    bone.getWorldQuaternion(qWorld);
    bone.parent!.getWorldQuaternion(qParent);
    qGoal.copy(qParent).invert().multiply(qTurn).multiply(qWorld);
    bone.quaternion.slerp(qGoal, weight);
  };
  const motions: Partial<Record<Motion, THREE.AnimationAction>> = {};
  let mixer: THREE.AnimationMixer | null = null, figure: THREE.Object3D | null = null, wasSwinging = false;
  const figureLoader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const modelUrl = (name: string) => `${import.meta.env.BASE_URL}models/${name}.glb`;
  figureLoader.loadAsync(modelUrl('friar')).then(async (main) => {
    const model = main.scene;
    const box = new THREE.Box3().setFromObject(model);
    model.scale.setScalar(1.78 / Math.max(0.01, box.max.y - box.min.y));
    model.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; } });
    mixer = new THREE.AnimationMixer(model);
    motions.walk = mixer.clipAction(main.animations[0]);
    for (const name of ['idle', 'attack'] as const) {
      try { motions[name] = mixer.clipAction((await figureLoader.loadAsync(modelUrl(`friar_${name}`))).animations[0]); } catch { /* that motion is simply left out */ }
    }
    for (const a of Object.values(motions)) { a.play(); a.setEffectiveWeight(0); }
    friar.body.visible = false;
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.034, 1.95, 7), new THREE.MeshStandardMaterial({ color: 0x6b4a2b, roughness: 0.9 }));
    staff.position.set(0.42, 0.97, 0.12); staff.castShadow = true;
    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.04, 0.04), staff.material);
    cross.position.y = 0.74; staff.add(cross);
    friar.group.add(model, staff);
    figure = model;
  }).catch(() => { /* keep the simple figure */ });

  // Creatures: one fused mesh per kind, drawn once for the whole pack.
  const models = buildCreatures();
  const kinds = Object.keys(models) as EnemyKind[];
  const hideMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, flatShading: true, side: THREE.DoubleSide });
  const bodies = {} as Record<EnemyKind, THREE.InstancedMesh>;
  for (const kind of kinds) {
    const mesh = new THREE.InstancedMesh(models[kind].geometry, hideMat, MAX_PER_KIND);
    mesh.frustumCulled = false; mesh.castShadow = true; mesh.count = 0;
    mesh.setColorAt(0, TINT_NONE); // see below
    bodies[kind] = mesh;
    scene.add(mesh);
  }

  // Generated, textured creatures replace the simple ones as each file arrives.
  // `fit` moves a model so it stands on the ground, faces forward and has the intended size.
  const SIZE: Record<EnemyKind, { span: number; turn: number }> = {
    viper: { span: 2.2, turn: 0 }, toad: { span: 1.5, turn: 0 }, glutton: { span: 1.9, turn: 0 },
    shade: { span: 2.1, turn: 0 }, pride: { span: 1.9, turn: 0 },
  };
  /** The two that stand like men bristle, as Schongauer's demons do. Lengths are in metres. */
  const SPINES: Partial<Record<EnemyKind, { count: number; length: number }>> = { glutton: { count: 34, length: 0.3 }, pride: { count: 26, length: 0.26 } };
  const fit: Partial<Record<EnemyKind, THREE.Matrix4>> = {};
  const placed = new THREE.Matrix4();
  for (const kind of kinds) {
    figureLoader.loadAsync(modelUrl(kind)).then((file) => {
      file.scene.updateWorldMatrix(true, true);
      let source: THREE.Mesh | null = null;
      file.scene.traverse((o) => { if (!source && (o as THREE.Mesh).isMesh) source = o as THREE.Mesh; });
      if (!source) return;
      const found = source as THREE.Mesh;
      const box = new THREE.Box3().setFromObject(file.scene), size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
      const scale = SIZE[kind].span / Math.max(size.x, size.y, size.z, 0.01);
      const place = new THREE.Matrix4().makeRotationY(SIZE[kind].turn)
        .multiply(new THREE.Matrix4().makeScale(scale, scale, scale))
        .multiply(new THREE.Matrix4().makeTranslation(-mid.x, -box.min.y, -mid.z))
        .multiply(found.matrixWorld);
      fit[kind] = new THREE.Matrix4(); // `standing` has already put it in its place
      // Drawn in ink or ash, and no longer in the model's own shiny paint (etch.ts).
      const geometry = standing(found.geometry, place, SPINES[kind]);
      const paint = creatureMaterial(kind, (found.material as THREE.MeshStandardMaterial).map ?? null, SIZE[kind].span, !!SPINES[kind]);
      const mesh = new THREE.InstancedMesh(geometry, paint, MAX_PER_KIND);
      mesh.frustumCulled = false; mesh.castShadow = true; mesh.count = 0;
      // The colours must be there before it is first drawn. Otherwise the material is made
      // without them, and no creature ever turns pale before a blow.
      mesh.setColorAt(0, TINT_NONE);
      scene.remove(bodies[kind]);
      bodies[kind] = mesh;
      scene.add(mesh);
    }).catch(() => { /* keep the simple creature */ });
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
  // The Name: a ring of light that spreads out from him along the ground.
  const nameMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.9, 1.3), transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  const nameRing = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 48), nameMat);
  nameRing.rotation.x = -Math.PI / 2;
  scene.add(nameRing);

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
      const kneeling = p.praying || p.recollecting || p.tending > 0;
      if (figure && mixer) {
        for (const foot of friar.feet) foot.visible = false;
        const swinging = p.swingT > 0 && !!motions.attack;
        if (swinging && !wasSwinging && motions.attack) { motions.attack.reset(); motions.attack.timeScale = motions.attack.getClip().duration / 0.5; }
        wasSwinging = swinging;
        // In prayer every motion is let go, so the figure is perfectly still and does not look about.
        const want: Motion | null = kneeling ? null : swinging ? 'attack' : p.moving ? 'walk' : motions.idle ? 'idle' : 'walk';
        const k = 1 - Math.exp(-12 * dt);
        for (const [name, action] of Object.entries(motions)) {
          action.setEffectiveWeight(action.getEffectiveWeight() + ((name === want ? 1 : 0) - action.getEffectiveWeight()) * k);
        }
        if (motions.walk) motions.walk.timeScale = p.moving ? 1.5 : motions.idle ? 1 : 0;
        mixer.update(dt);
        // Prayer: on both knees, hands joined before the breast, head bowed.
        // The pose is laid over whatever motion is playing, bone by bone.
        prayer += ((kneeling ? 1 : 0) - prayer) * (1 - Math.exp(-6 * dt));
        figure.position.y = -0.44 * prayer; // down onto the knees
        if (prayer > 0.01) {
          friar.group.updateWorldMatrix(true, false);
          friar.group.getWorldQuaternion(qWorld);
          const facing = qWorld.clone();
          const centre = vT.setFromMatrixPosition(friar.group.matrixWorld).clone();
          const right = new THREE.Vector3(1, 0, 0).applyQuaternion(facing);
          for (const [name, childName, aim] of PRAY) {
            const bone = (bones[name] ??= figure.getObjectByName(name) ?? null);
            const child = (bones[childName] ??= figure.getObjectByName(childName) ?? null);
            if (!bone || !child) continue;
            bone.updateWorldMatrix(true, false);
            const side = Math.sign(vA.setFromMatrixPosition(bone.matrixWorld).sub(centre).dot(right)) || 1;
            const [x, y, z] = aim(side);
            aimBone(bone, child, vT.set(x, y, z).normalize().applyQuaternion(facing), prayer);
          }
        }
      } else {
        poseFriar(friar, { moving: p.moving, swing: p.swingT / 0.28, kneel: kneeling, t, dt });
      }

      sweepHolder.position.set(p.x, 0, p.z);
      // In the wide sweep the whole figure goes round with the staff.
      if (p.sweepT > 0) friar.group.rotation.y = friarYaw + (1 - p.sweepT / 0.4) * Math.PI * 2;
      // In the side-step he leans low into it.
      friar.group.rotation.x = p.dodgeT > 0 ? 0.35 : 0;
      sweepHolder.rotation.y = p.face - Math.PI / 2;
      sweepMat.opacity = (p.swingT / 0.28) * 0.5;
      const spread = 1 - p.nameT / 0.6;
      nameRing.visible = p.nameT > 0;
      nameRing.position.set(p.x, 0.25, p.z);
      nameRing.scale.setScalar(0.5 + spread * 5);
      nameMat.opacity = (1 - spread) * 0.8;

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
        // The warning: it swells and rears back, and turns pale, before the blow.
        const tell = e.windT > 0 ? 1 : 0;
        const s = e.scale * (e.hitT > 0 ? 1.18 : 1 + tell * (0.12 + 0.06 * Math.sin(t * 40)));
        const lunge = e.dashT > 0 ? 1 : tell ? -0.6 : 0;
        let yaw = Math.atan2(p.x - e.x, p.z - e.z), y = 0, pitch = lunge * 0.35, roll = 0;
        if (e.kind === 'viper') { yaw += Math.sin(t * 9 + e.id) * 0.3; roll = Math.sin(t * 9 + e.id + 1) * 0.12; }
        else if (e.kind === 'toad') y = Math.abs(Math.sin(t * 4 + e.id)) * 0.28;
        else if (e.kind === 'glutton' || e.kind === 'pride') { y = Math.sin(t * 3 + e.id) * 0.05; roll = Math.sin(t * 2.2 + e.id) * 0.05; pitch += 0.12; }
        else { y = 0.08 + Math.sin(t * 1.6 + e.id) * 0.08; roll = Math.sin(t * 1.3 + e.id) * 0.07; }
        if (e.stunT > 0) { roll = 0.5; pitch = -0.25; yaw += Math.sin(t * 5 + e.id) * 0.2; }
        const fx = Math.sin(yaw), fz = Math.cos(yaw);
        const px = e.x + fx * lunge * 0.4, pz = e.z + fz * lunge * 0.4;
        dummy.position.set(px, y, pz);
        dummy.rotation.set(pitch, yaw, roll, 'YXZ');
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        const fix = fit[e.kind];
        bodies[e.kind].setMatrixAt(i, fix ? placed.multiplyMatrices(dummy.matrix, fix) : dummy.matrix);
        bodies[e.kind].setColorAt(i, tell ? TINT_TELL : e.stunT > 0 ? TINT_STUN : TINT_NONE);

        const [ex, ey, ez] = model.eye;
        // The generated creatures have eyes of their own.
        for (const side of fix ? [] : [-1, 1]) {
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
        const tint = bodies[kind].instanceColor;
        if (tint) tint.needsUpdate = true;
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
