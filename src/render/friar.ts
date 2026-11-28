// A Discalced Carmelite friar, sculpted from simple shapes: pleated brown
// habit, leather cincture with a rosary, scapular, white mantle with its hood
// lying on the back, tonsured head, sandals. The long habit hides the legs,
// so only the feet need to step.

import * as THREE from 'three/webgpu';

export interface FriarOptions { habit?: number; mantle?: number; staff?: boolean; ghost?: boolean; hoodUp?: boolean; veil?: number }

export interface Friar {
  group: THREE.Group;
  body: THREE.Group;
  armR: THREE.Group;
  armL: THREE.Group;
  feet: THREE.Mesh[];
  mantle: THREE.Mesh;
  staff: THREE.Group | null;
  materials: THREE.MeshStandardMaterial[];
}

/** Push a turned shape in and out around its axis so cloth reads as folds. */
function pleat(geo: THREE.BufferGeometry, folds: number, depth: number, topY: number): THREE.BufferGeometry {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const f = 1 + depth * Math.sin(folds * Math.atan2(x, z)) * Math.max(0, 1 - y / topY);
    pos.setXYZ(i, x * f, y, z * f);
  }
  geo.computeVertexNormals();
  return geo;
}

export function buildFriar(opts: FriarOptions = {}): Friar {
  const materials: THREE.MeshStandardMaterial[] = [];
  const mat = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.92, ...extra });
    if (opts.ghost) { m.transparent = true; m.emissive = new THREE.Color(color).multiplyScalar(0.4); }
    materials.push(m);
    return m;
  };
  const brown = mat(opts.habit ?? 0x4f3422);
  const scapularBrown = mat(0x432b1c);
  const white = mat(opts.mantle ?? 0xe9dfc9, { side: THREE.DoubleSide });
  const leather = mat(0x1c120b, { roughness: 0.6 });
  const bead = mat(0x0d0906, { roughness: 0.4 });
  const skin = mat(0xc79c7a, { roughness: 0.8 });
  const hair = mat(0x1e1611);
  const wood = mat(0x6b4a2b);

  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, parent: THREE.Object3D = body) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = !opts.ghost;
    parent.add(mesh);
    return mesh;
  };
  const v = (r: number, y: number) => new THREE.Vector2(r, y);
  const lathe = (pts: THREE.Vector2[], start = 0, length = Math.PI * 2) => new THREE.LatheGeometry(pts, 28, start, length);

  // Habit, gathered at the waist by the cincture.
  add(pleat(lathe([v(0.5, 0), v(0.47, 0.25), v(0.39, 0.7), v(0.3, 0.98), v(0.27, 1.06), v(0.31, 1.24), v(0.28, 1.38), v(0.1, 1.47)]), 9, 0.06, 1.05), brown);
  add(new THREE.TorusGeometry(0.29, 0.032, 6, 18), leather, 0, 1.03, 0).rotation.x = Math.PI / 2;
  add(new THREE.BoxGeometry(0.05, 0.42, 0.02), leather, 0.13, 0.82, 0.34).rotation.x = -0.16;

  // Scapular: a long panel front and back, over the cincture.
  add(new THREE.BoxGeometry(0.31, 1.22, 0.025), scapularBrown, 0, 0.74, 0.4).rotation.x = -0.15;
  add(new THREE.BoxGeometry(0.31, 1.22, 0.025), scapularBrown, 0, 0.74, -0.4).rotation.x = 0.15;

  // Rosary hanging from the left hip.
  for (let i = 0; i < 9; i++) add(new THREE.SphereGeometry(0.021, 6, 5), bead, -0.3 - Math.sin(i * 0.4) * 0.03, 1.0 - i * 0.055, 0.12 + i * 0.008);
  add(new THREE.BoxGeometry(0.02, 0.1, 0.015), bead, -0.31, 0.47, 0.19);
  add(new THREE.BoxGeometry(0.06, 0.02, 0.015), bead, -0.31, 0.49, 0.19);

  // White mantle, open at the front, with its hood.
  const mantle = add(pleat(lathe([v(0.58, 0.3), v(0.52, 0.7), v(0.41, 1.1), v(0.33, 1.34), v(0.2, 1.47), v(0.11, 1.52)], 0.6, Math.PI * 2 - 1.2), 7, 0.05, 1.5), white);
  if (opts.hoodUp) {
    // A friar's white hood, or a nun's black veil over a white coif.
    const over = opts.veil === undefined ? white : mat(opts.veil, { side: THREE.DoubleSide });
    add(new THREE.SphereGeometry(0.21, 14, 10, 0.75, Math.PI * 2 - 1.5), over, 0, 1.66, 0).scale.set(1, 1.12, 1.1);
    if (opts.veil !== undefined) {
      add(new THREE.SphereGeometry(0.185, 14, 10, 0.9, Math.PI * 2 - 1.8), white, 0, 1.655, 0.01).scale.set(1, 1.1, 1.05);
      add(new THREE.BoxGeometry(0.36, 0.5, 0.03), over, 0, 1.4, -0.2).rotation.x = 0.25;
    }
  } else {
    const hood = add(new THREE.ConeGeometry(0.19, 0.36, 10), white, 0, 1.36, -0.25);
    hood.rotation.x = -2.5; hood.scale.z = 0.6;
  }

  // Head: tonsure, short beard, a plain face.
  add(new THREE.CylinderGeometry(0.065, 0.08, 0.12, 8), skin, 0, 1.5, 0);
  add(new THREE.SphereGeometry(0.15, 16, 12), skin, 0, 1.65, 0.02).scale.y = 1.08;
  if (opts.veil === undefined) {
    add(new THREE.TorusGeometry(0.132, 0.042, 6, 16), hair, 0, 1.7, 0.0).rotation.x = Math.PI / 2 + 0.12;
    add(new THREE.SphereGeometry(0.105, 10, 8), hair, 0, 1.565, 0.085).scale.set(1, 0.85, 0.75);
  }
  add(new THREE.ConeGeometry(0.024, 0.07, 4), skin, 0, 1.635, 0.175).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.016, 6, 5), bead, 0.052 * s, 1.675, 0.142);

  // Wide sleeves and hands.
  const arm = (side: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(0.31 * side, 1.33, 0);
    body.add(pivot);
    add(new THREE.CylinderGeometry(0.075, 0.135, 0.58, 9), brown, 0, -0.29, 0, pivot);
    add(new THREE.SphereGeometry(0.055, 8, 6), skin, 0, -0.62, 0, pivot);
    return pivot;
  };
  const armR = arm(1), armL = arm(-1);

  // Sandalled feet under the hem.
  const feet = [-1, 1].map((s) => {
    const foot = add(new THREE.BoxGeometry(0.1, 0.05, 0.24), skin, 0.13 * s, 0.035, 0.3, group);
    add(new THREE.BoxGeometry(0.12, 0.02, 0.26), leather, 0, -0.03, 0, foot);
    add(new THREE.BoxGeometry(0.115, 0.06, 0.03), leather, 0, 0.005, 0.03, foot);
    return foot;
  });

  let staff: THREE.Group | null = null;
  if (opts.staff !== false) {
    staff = new THREE.Group();
    armR.add(staff);
    add(new THREE.CylinderGeometry(0.026, 0.034, 1.95, 7), wood, 0, 0, 0, staff);
    add(new THREE.BoxGeometry(0.3, 0.04, 0.04), wood, 0, 0.74, 0, staff);
    add(new THREE.SphereGeometry(0.045, 8, 6), wood, 0, 0.99, 0, staff);
  }
  return { group, body, armR, armL, feet, mantle, staff, materials };
}

export interface Pose { moving: boolean; swing: number; kneel: boolean; t: number; dt: number }

/** swing runs from 1 (just begun) down to 0 (finished). */
export function poseFriar(f: Friar, p: Pose): void {
  const k = 1 - Math.exp(-12 * p.dt);
  const to = (now: number, goal: number) => now + (goal - now) * k;
  const walk = p.moving ? 1 : 0, ph = p.t * 9, stride = Math.sin(ph) * walk;
  const swinging = p.swing > 0;

  f.body.position.y = to(f.body.position.y, (p.kneel ? -0.42 : 0) + Math.abs(stride) * 0.04);
  f.body.rotation.x = to(f.body.rotation.x, p.kneel ? 0.2 : walk * 0.07);
  f.body.rotation.z = stride * 0.03;
  f.mantle.rotation.x = to(f.mantle.rotation.x, -walk * 0.07);
  f.feet.forEach((foot, i) => {
    foot.visible = !p.kneel;
    foot.position.z = 0.3 + stride * 0.15 * (i ? 1 : -1);
    foot.position.y = 0.035 + Math.max(0, stride * (i ? 1 : -1)) * 0.05;
  });

  if (swinging) {
    // A level sweep: the whole body turns and the staff reaches out.
    const s = 1 - p.swing, ease = s * s * (3 - 2 * s);
    f.body.rotation.y = 1.1 - ease * 2.2;
    f.armR.rotation.set(-1.45, 0, 0);
  } else {
    f.body.rotation.y = to(f.body.rotation.y, 0);
    f.armR.rotation.x = to(f.armR.rotation.x, p.kneel ? -1.25 : -0.35 + stride * 0.15);
    f.armR.rotation.z = to(f.armR.rotation.z, p.kneel ? -0.45 : 0);
  }
  f.armL.rotation.x = to(f.armL.rotation.x, p.kneel ? -1.25 : -0.1 - stride * 0.3);
  f.armL.rotation.z = to(f.armL.rotation.z, p.kneel ? 0.45 : 0);
  if (f.staff) {
    f.staff.position.y = to(f.staff.position.y, swinging ? -1.35 : -0.33);
    f.staff.rotation.x = swinging ? 0 : to(f.staff.rotation.x, -f.armR.rotation.x);
  }
}

export function setOpacity(f: Friar, opacity: number): void {
  for (const m of f.materials) m.opacity = opacity;
  f.group.visible = opacity > 0.01;
}
