/**
 * The registry that ties the five buildings to the five sections of the
 * portfolio. Everything else in the world - nav bar, pads, camera poses, Lumi's
 * lines - is driven from this list, so adding a building means adding a row.
 *
 * Each building is modelled facing +z and gets turned to face the plaza.
 *
 * Placement: the five sit 72 degrees apart, and the whole ring is symmetric
 * about the gate-to-camera axis (52.7 degrees, see GATE in ../aubgate.js). The
 * gate's walk to the fountain runs up the middle of the one gap with no
 * building in it, and the clock tower stands dead centre at the back. Each
 * building keeps its own radius, which is what holds its back wall clear of
 * the ring road - change the angle freely, the radius carefully.
 */

import * as THREE from 'three';
import { build as clocktower } from './clocktower.js';
import { build as lab } from './lab.js';
import { build as studentcenter } from './studentcenter.js';
import { build as library } from './library.js';
import { build as postoffice } from './postoffice.js';
import { addBox, PLAYER_R } from '../colliders.js';

export const BUILDINGS = [
  // pos: set so each building's back wall clears the ring road (the bus lane).
  // front: how far in front of the centre the pad sits.
  // block / extra: the old round blockers, no longer used - collision now comes from
  // each building's footprint (see buildBuildings and ../colliders.js).
  // clear: how much room to leave around it when scattering trees.
  // focusDist / focusY: the clock tower is three times the height of anything
  // else, so it needs a longer, higher camera pose to fit in frame.
  { id: 'clocktower', pos: [-6.18, -8.12], front: 4.6, block: 3.2, clear: 7.2, extra: [[-4.3, 0, 2.0], [4.3, 0, 2.0]], focusDist: 38, focusY: 7.5, build: clocktower },
  { id: 'lab', pos: [6.01, -8.67], front: 5.0, block: 4.2, clear: 6.0, build: lab },
  { id: 'studentcenter', pos: [10.06, 3.02], front: 5.4, block: 4.5, clear: 6.0, build: studentcenter },
  { id: 'library', pos: [0.23, 10.3], front: 5.4, block: 4.3, clear: 5.5, build: library },
  { id: 'postoffice', pos: [-10.95, 3.83], front: 4.4, block: 3.3, clear: 4.6, build: postoffice },
];

/**
 * Build all five as placed, clickable meshes.
 * @returns {{ group: THREE.Group, meshes: THREE.Mesh[], byId: Map<string, object> }}
 */
export function buildBuildings() {
  const group = new THREE.Group();
  group.name = 'buildings';
  const meshes = [];
  const byId = new Map();

  for (const spec of BUILDINGS) {
    const [x, z] = spec.pos;
    const len = Math.hypot(x, z);
    // face the plaza: the inward direction, as a y rotation
    const facing = Math.atan2(-x, -z);

    const mesh = spec.build().build({ name: spec.id });
    mesh.position.set(x, 0, z);
    mesh.rotation.y = facing;
    mesh.userData.sectionId = spec.id;
    group.add(mesh);
    meshes.push(mesh);

    // the pad sits on the path, just in front of the door
    const padDist = Math.max(len - spec.front, 2.5);
    const info = {
      ...spec,
      facing,
      position: new THREE.Vector3(x, 0, z),
      pad: new THREE.Vector3((x / len) * padDist, 0, (z / len) * padDist),
      mesh,
      // extra walk-through blockers, given in the building's own frame
      extraBlocks: (spec.extra ?? []).map(([lx, lz, r]) => [
        x + lx * Math.cos(facing) + lz * Math.sin(facing),
        z - lx * Math.sin(facing) + lz * Math.cos(facing),
        r,
      ]),
    };
    // Solid parts: everything at the character's body height (walls, wings,
    // planters, racks), traced on a fine grid so open ground between them stays
    // walkable. Steps and high roof eaves don't count, and nothing is solid
    // right in front of the door, so the pad there stays reachable.
    const rects = footprintRects(mesh.geometry, 0.3, 1.6, spec.front - PLAYER_R - 0.45);
    const c = Math.cos(facing);
    const sn = Math.sin(facing);
    for (const r of rects) {
      const lcx = (r.x0 + r.x1) / 2;
      const lcz = (r.z0 + r.z1) / 2;
      addBox(x + lcx * c + lcz * sn, z - lcx * sn + lcz * c, (r.x1 - r.x0) / 2, (r.z1 - r.z0) / 2, facing);
    }
    info.solidRects = rects.length;

    byId.set(spec.id, info);
  }

  return { group, meshes, byId };
}

const CELL = 0.4;

/**
 * Trace the triangles that reach into a height band onto a grid in the
 * building's own frame, drop cells in front of zMax, and merge the filled
 * cells into as few rectangles as a simple greedy pass finds.
 */
function footprintRects(geometry, y0, y1, zMax) {
  const pos = geometry.attributes.position;
  const idx = geometry.index;
  const n = idx ? idx.count : pos.count;
  const at = (k) => (idx ? idx.getX(k) : k);
  geometry.computeBoundingBox();
  const bb = geometry.boundingBox;
  const ox = bb.min.x;
  const oz = bb.min.z;
  const nx = Math.ceil((bb.max.x - ox) / CELL) + 1;
  const nz = Math.ceil((Math.min(bb.max.z, zMax) - oz) / CELL) + 1;
  if (nz <= 0) return [];
  const grid = new Uint8Array(nx * nz);

  for (let t = 0; t < n; t += 3) {
    let lo = Infinity, hi = -Infinity;
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (let k = 0; k < 3; k++) {
      const v = at(t + k);
      const y = pos.getY(v);
      lo = Math.min(lo, y);
      hi = Math.max(hi, y);
      minX = Math.min(minX, pos.getX(v));
      maxX = Math.max(maxX, pos.getX(v));
      minZ = Math.min(minZ, pos.getZ(v));
      maxZ = Math.max(maxZ, pos.getZ(v));
    }
    if (hi < y0 || lo > y1) continue;
    if (minZ > zMax) continue;
    const i0 = Math.max(0, Math.floor((minX - ox) / CELL));
    const i1 = Math.min(nx - 1, Math.floor((maxX - ox) / CELL));
    const j0 = Math.max(0, Math.floor((minZ - oz) / CELL));
    const j1 = Math.min(nz - 1, Math.floor((Math.min(maxZ, zMax) - oz) / CELL));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) grid[j * nx + i] = 1;
  }

  // greedy merge: grow each unclaimed cell right, then down while the run fits
  const rects = [];
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      if (grid[j * nx + i] !== 1) continue;
      let w = 1;
      while (i + w < nx && grid[j * nx + i + w] === 1) w++;
      let h = 1;
      grow: while (j + h < nz) {
        for (let k = 0; k < w; k++) if (grid[(j + h) * nx + i + k] !== 1) break grow;
        h++;
      }
      for (let jj = j; jj < j + h; jj++) for (let ii = i; ii < i + w; ii++) grid[jj * nx + ii] = 2;
      rects.push({
        x0: ox + i * CELL,
        x1: ox + (i + w) * CELL,
        z0: oz + j * CELL,
        z1: Math.min(oz + (j + h) * CELL, zMax),
      });
    }
  }
  return rects;
}
