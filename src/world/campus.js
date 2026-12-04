/**
 * The campus island: ground, ring road, plaza, radial paths, and the greenery
 * and street furniture that make it feel lived in.
 *
 * Trees, lamp posts and benches are each baked into one mesh, so the whole
 * campus is a handful of draw calls. Placement is seeded, so it never changes
 * between loads.
 */

import * as THREE from 'three';
import { C, LAYOUT } from './palette.js';
import { MeshBuilder, ringGeo, GEO, seeded } from './kit.js';
import { BUILDINGS } from './buildings/index.js';
import { GATE } from './aubgate.js';
import { addCircle, addBox } from './colliders.js';

const { islandRadius: R, islandHeight, ringRadius, ringWidth, plazaRadius } = LAYOUT;

// Directions of the radial paths (plaza to each door), so plaza furniture can
// sit between them instead of on them.
const PATH_ANGLES = BUILDINGS.map((s) => Math.atan2(s.pos[1], s.pos[0])).sort((a, b) => a - b);
// The walk in from the AUB gate to the fountain is kept clear like a path, so
// the character can head straight for the plaza from where it starts.
const WALK_ANGLES = [...PATH_ANGLES, GATE.angle];
const onPath = (a, r, halfWidth) =>
  WALK_ANGLES.some((p) => {
    const d = Math.atan2(Math.sin(a - p), Math.cos(a - p));
    return Math.abs(d) < Math.PI / 2 && Math.abs(r * Math.sin(d)) < halfWidth;
  });
/**
 * Lamp posts just inside the ring road. Ten evenly spaced spots, each slid
 * along the road until it is clear of the buildings and the gate (several used
 * to stand inside a wall). daynight.js hangs its night lights on these.
 */
export const LAMP_SPOTS = (() => {
  const r = ringRadius - 1.5;
  const blocked = (a) => {
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (Math.hypot(x - GATE.x, z - GATE.z) < GATE.clear) return true;
    return BUILDINGS.some((s) => Math.hypot(x - s.pos[0], z - s.pos[1]) < (s.clear ?? 5) - 0.5);
  };
  const spots = [];
  for (let i = 0; i < 10; i++) {
    const a0 = (i / 10) * Math.PI * 2 + 0.31;
    let a = a0;
    // try further and further either side until a clear spot turns up
    for (let k = 1; blocked(a) && k < 40; k++) a = a0 + Math.ceil(k / 2) * 0.04 * (k % 2 ? 1 : -1);
    spots.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return spots;
})();

/** Halfway between each pair of neighbouring paths, going round. */
const GAP_ANGLES = PATH_ANGLES.map((a, i) => {
  const next = PATH_ANGLES[(i + 1) % PATH_ANGLES.length] + (i === PATH_ANGLES.length - 1 ? Math.PI * 2 : 0);
  return (a + next) / 2;
});

export function buildCampus() {
  const group = new THREE.Group();
  group.name = 'campus';

  group.add(buildGround());
  group.add(buildGreenery());
  group.add(buildStreetFurniture());

  return group;
}

/* -------------------------------------------------------------- the ground */

function buildGround() {
  const b = new MeshBuilder();

  // island: earth sides, grass on top
  b.cyl({ w: R * 2, d: R * 2, h: islandHeight, by: -islandHeight, color: C.earth });
  b.cyl({ w: R * 2 + 0.5, d: R * 2 + 0.5, h: 0.5, by: -islandHeight - 0.45, color: C.earthDark });
  b.disc({ w: R * 2, d: R * 2, y: 0.01, color: C.grass });

  // a couple of lighter mown patches, so the lawn is not one flat colour
  b.disc({ x: -6.5, z: 3.5, w: 11, d: 11, y: 0.02, color: C.grassLight });
  b.disc({ x: 7.0, z: -2.0, w: 9, d: 9, y: 0.02, color: C.grassDark });

  // ring road + kerbs
  b.add(ringGeo(ringRadius - ringWidth / 2 - 0.22, ringRadius + ringWidth / 2 + 0.22), {
    y: 0.03, color: C.roadEdge,
  });
  b.add(ringGeo(ringRadius - ringWidth / 2, ringRadius + ringWidth / 2), {
    y: 0.04, color: C.road,
  });
  // dashed centre line
  const dashes = 44;
  for (let i = 0; i < dashes; i++) {
    const a = (i / dashes) * Math.PI * 2;
    b.box({
      x: Math.cos(a) * ringRadius,
      z: Math.sin(a) * ringRadius,
      w: 0.14, h: 0.02, d: 0.75,
      by: 0.05,
      ry: -a,
      color: C.pathWarm,
    });
  }

  // plaza
  b.disc({ w: plazaRadius * 2 + 0.9, d: plazaRadius * 2 + 0.9, y: 0.03, color: C.pathWarm });
  b.disc({ w: plazaRadius * 2, d: plazaRadius * 2, y: 0.04, color: C.path });

  // radial paths from the plaza out to each building door
  for (const spec of BUILDINGS) {
    const [bx, bz] = spec.pos;
    const len = Math.hypot(bx, bz);
    const a = Math.atan2(bx, bz);
    b.box({
      x: (bx / len) * (len / 2 + 0.6),
      z: (bz / len) * (len / 2 + 0.6),
      w: 1.7, h: 0.05, d: len + 1.6,
      by: 0.03,
      ry: a,
      color: C.path,
    });
  }

  // a path crossing the ring road out to the island edge, north side
  b.box({ x: 0, z: -(ringRadius + 2.2), w: 1.4, h: 0.05, d: 5.0, by: 0.03, color: C.path });

  return b.build({ name: 'ground', castShadow: false, receiveShadow: true });
}

/* ------------------------------------------------------------- the planting */

function buildGreenery() {
  const b = new MeshBuilder();
  const rnd = seeded(20260112);
  const spots = [];

  const tooClose = (x, z) => {
    if (Math.hypot(x, z) > R - 1.4) return true;
    if (Math.hypot(x, z) < plazaRadius + 1.6) return true;
    if (Math.abs(Math.hypot(x, z) - ringRadius) < ringWidth / 2 + 1.0) return true;
    for (const spec of BUILDINGS) {
      const [bx, bz] = spec.pos;
      if (Math.hypot(x - bx, z - bz) < (spec.clear ?? 5)) return true;
    }
    // keep the radial paths clear
    for (const spec of BUILDINGS) {
      const len = Math.hypot(...spec.pos);
      const ux = spec.pos[0] / len;
      const uz = spec.pos[1] / len;
      const along = x * ux + z * uz;
      const across = Math.abs(x * -uz + z * ux);
      if (along > 0 && along < len && across < 1.7) return true;
    }
    if (Math.hypot(x - GATE.x, z - GATE.z) < GATE.clear) return true;
    for (const s of spots) if (Math.hypot(x - s[0], z - s[1]) < 2.5) return true;
    return false;
  };

  // scatter trees over the lawn
  let tries = 0;
  while (spots.length < 26 && tries < 1200) {
    tries++;
    const a = rnd() * Math.PI * 2;
    const r = 3 + rnd() * (R - 3.5);
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (tooClose(x, z)) continue;
    spots.push([x, z]);
    const kind = rnd();
    const scale = 0.8 + rnd() * 0.55;
    if (kind < 0.46) roundTree(b, x, z, scale, rnd);
    else if (kind < 0.78) pineTree(b, x, z, scale);
    else palmTree(b, x, z, scale);
  }

  // a ring of trees just inside the island edge, lining the road
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + 0.18;
    const r = R - 1.0;
    if (Math.hypot(Math.cos(a) * r - GATE.x, Math.sin(a) * r - GATE.z) < GATE.clear) continue;
    roundTree(b, Math.cos(a) * r, Math.sin(a) * r, 0.78, rnd);
  }

  // low hedges around the plaza
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.3;
    const r = plazaRadius + 1.1;
    if (onPath(a, r, 0.85 + 0.75)) continue; // leave the paths to the doors open
    b.sphere({
      x: Math.cos(a) * r, z: Math.sin(a) * r,
      w: 1.5, h: 0.95, d: 1.5, by: 0.02, low: true,
      color: i % 2 ? C.leaf : C.leafOlive,
    });
    addCircle(Math.cos(a) * r, Math.sin(a) * r, 0.7);
  }

  return b.build({ name: 'greenery' });
}

function roundTree(b, x, z, s, rnd) {
  const h = 1.5 * s;
  addCircle(x, z, 0.45 * s); // trunk, plus room so the head stays clear of the low canopy
  b.cyl({ x, z, w: 0.38 * s, d: 0.38 * s, h, by: 0, sides: 6, color: C.wood });
  b.sphere({ x, z, w: 2.5 * s, h: 2.4 * s, d: 2.5 * s, by: h - 0.3 * s, low: true, color: C.leaf });
  b.sphere({
    x: x + 0.5 * s, z: z - 0.35 * s,
    w: 1.7 * s, h: 1.6 * s, d: 1.7 * s,
    by: h + 0.5 * s, low: true,
    color: rnd && rnd() > 0.5 ? C.leafOlive : C.leafDark,
  });
}

function pineTree(b, x, z, s) {
  addCircle(x, z, 0.85 * s); // the lowest cone hangs wide and low
  b.cyl({ x, z, w: 0.34 * s, d: 0.34 * s, h: 1.1 * s, by: 0, sides: 6, color: C.woodDark });
  b.cone({ x, z, w: 2.3 * s, h: 2.0 * s, d: 2.3 * s, by: 0.9 * s, color: C.leafDark });
  b.cone({ x, z, w: 1.8 * s, h: 1.7 * s, d: 1.8 * s, by: 2.1 * s, color: C.leaf });
  b.cone({ x, z, w: 1.2 * s, h: 1.3 * s, d: 1.2 * s, by: 3.2 * s, color: C.leafOlive });
}

function palmTree(b, x, z, s) {
  const h = 3.4 * s;
  addCircle(x, z, 0.3 * s);
  for (let i = 0; i < 4; i++) {
    b.cyl({
      x: x + i * 0.06 * s, z: z + i * 0.04 * s,
      w: 0.34 * s, d: 0.34 * s, h: h / 4,
      by: (h / 4) * i, sides: 6, color: C.wood,
    });
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    b.box({
      x: x + Math.cos(a) * 0.95 * s,
      z: z + Math.sin(a) * 0.95 * s,
      w: 0.55 * s, h: 0.14 * s, d: 2.1 * s,
      by: h - 0.1,
      ry: -a + Math.PI / 2,
      rx: -0.22,
      color: i % 2 ? C.leaf : C.leafOlive,
    });
  }
}

/* ------------------------------------------------- lamps, benches and bins */

function buildStreetFurniture() {
  const b = new MeshBuilder();

  // lamp posts just inside the ring road
  for (const [x, z] of LAMP_SPOTS) lamp(b, x, z);

  // benches facing the fountain, in the gaps between the paths
  const benchR = plazaRadius + 2.4;
  for (const a0 of GAP_ANGLES) {
    // the gap the gate walk runs through: slide its bench clear of that line
    const d = Math.atan2(Math.sin(a0 - GATE.angle), Math.cos(a0 - GATE.angle));
    const a = Math.abs(d) < 0.35 ? GATE.angle + Math.sign(d || 1) * 0.31 : a0;
    bench(b, Math.cos(a) * benchR, Math.sin(a) * benchR, -a + Math.PI / 2);
  }

  // a couple of benches out on the lawn
  bench(b, -8.6, -8.2, 0.9);
  bench(b, 9.4, 8.0, -2.3);

  // bins beside two of the plaza benches (not the one moved for the gate walk)
  for (const i of [0, 4]) {
    const a = GAP_ANGLES[i] + 1.75 / benchR; // just past the bench's end
    bin(b, Math.cos(a) * benchR, Math.sin(a) * benchR);
  }

  return b.build({ name: 'street-furniture' });
}

function lamp(b, x, z) {
  addCircle(x, z, 0.25);
  b.cyl({ x, z, w: 0.46, d: 0.46, h: 0.22, by: 0.02, sides: 8, color: C.metalDark });
  b.cyl({ x, z, w: 0.2, d: 0.2, h: 3.1, by: 0.2, sides: 6, color: C.metalDark });
  b.box({ x, z, w: 0.14, h: 0.14, d: 0.9, by: 3.2, color: C.metalDark });
  b.cone({ x, z: z + 0.42, w: 0.72, h: 0.5, d: 0.72, by: 3.1, rx: Math.PI, color: C.metal });
  b.sphere({ x, z: z + 0.42, w: 0.42, h: 0.42, d: 0.42, y: 3.02, low: true, color: C.gold });
}

function bench(b, x, z, ry) {
  const seat = 0.62;
  // seat and backrest together, a little behind the seat's centre
  addBox(x - Math.sin(ry) * 0.1, z - Math.cos(ry) * 0.1, 1.15, 0.42, ry);
  b.box({ x, z, w: 2.3, h: 0.14, d: 0.62, by: seat, ry, color: C.wood });
  b.box({
    x: x - Math.sin(ry) * 0.26, z: z - Math.cos(ry) * 0.26,
    w: 2.3, h: 0.62, d: 0.12, by: seat + 0.14, ry, rx: 0.12,
    color: C.wood,
  });
  for (const side of [-0.9, 0.9]) {
    b.box({
      x: x + Math.cos(ry) * side, z: z - Math.sin(ry) * side,
      w: 0.16, h: seat, d: 0.56, by: 0, ry,
      color: C.metalDark,
    });
  }
}

function bin(b, x, z) {
  addCircle(x, z, 0.4);
  b.add(GEO.taper, { x, z, w: 0.7, d: 0.7, h: 0.9, by: 0.02, color: C.metalDark });
  b.cyl({ x, z, w: 0.78, d: 0.78, h: 0.1, by: 0.9, color: C.metal });
}
