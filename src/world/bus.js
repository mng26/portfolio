/** A tiny bus, going round and round the ring road and never arriving. */

import * as THREE from 'three';
import { C, LAYOUT } from './palette.js';
import { MeshBuilder } from './kit.js';

const SPEED = 2.4; // units per second along the road

export function createBus() {
  const b = new MeshBuilder();

  // chassis and body
  b.box({ w: 1.5, h: 0.9, d: 3.3, by: 0.32, color: C.mustard });
  b.box({ w: 1.56, h: 0.3, d: 3.36, by: 0.95, color: C.cream });
  b.box({ w: 1.42, h: 0.16, d: 3.1, by: 1.22, color: C.gold });
  // windows all round
  b.box({ w: 1.58, h: 0.42, d: 2.5, by: 0.78, color: C.lens });
  b.box({ z: 1.68, w: 1.2, h: 0.46, d: 0.1, by: 0.74, color: C.lens });
  b.box({ z: -1.68, w: 1.2, h: 0.42, d: 0.1, by: 0.74, color: C.lens });
  // a stripe, a door and two lamps
  b.box({ x: 0.77, w: 0.06, h: 0.18, d: 3.2, by: 0.52, color: C.red });
  b.box({ x: -0.77, w: 0.06, h: 0.18, d: 3.2, by: 0.52, color: C.red });
  b.box({ x: 0.76, z: 0.5, w: 0.06, h: 0.72, d: 0.8, by: 0.34, color: C.cream });
  for (const sx of [-0.45, 0.45]) {
    b.sphere({ x: sx, z: 1.66, w: 0.2, h: 0.2, d: 0.2, by: 0.42, low: true, color: C.cream });
    b.box({ x: sx, z: -1.7, w: 0.16, h: 0.14, d: 0.06, by: 0.5, color: C.red });
  }
  // wheels
  for (const sx of [-0.78, 0.78]) {
    for (const sz of [-1.05, 1.05]) {
      b.cyl({
        x: sx, z: sz, y: 0.34,
        w: 0.62, h: 0.2, d: 0.62,
        rz: Math.PI / 2,
        sides: 8,
        color: 0x3b3330,
      });
    }
  }

  const mesh = b.build({ name: 'bus' });
  const group = new THREE.Group();
  group.name = 'bus-rig';
  group.add(mesh);

  let angle = Math.PI * 0.35;
  const R = LAYOUT.ringRadius;

  let hop = 0;
  // clicked: a little jump, like a bus taking a speed bump too fast
  group.userData.hop = () => {
    hop = 0.55;
  };

  group.userData.tick = (elapsed, dt) => {
    angle += (SPEED / R) * dt;
    group.position.set(Math.cos(angle) * R, 0, Math.sin(angle) * R);
    // face along the road, and lean a touch into the bend
    group.rotation.y = Math.atan2(-Math.sin(angle), Math.cos(angle));
    group.rotation.z = -0.03;
    mesh.position.y = Math.sin(elapsed * 9) * 0.012; // a gentle rattle
    if (hop > 0) {
      hop = Math.max(hop - dt, 0);
      const k = 1 - hop / 0.55;
      mesh.position.y += Math.sin(k * Math.PI) * 0.9;
    }
  };

  return group;
}
