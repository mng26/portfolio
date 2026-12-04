/**
 * Lumi: a small camera-headed robot who hovers along behind you and says one
 * line when you reach a building.
 *
 * Body and head are separate meshes so the head can tilt and look around while
 * the body bobs.
 */

import * as THREE from 'three';
import { C } from './palette.js';
import { MeshBuilder } from './kit.js';

export function createLumi() {
  const group = new THREE.Group();
  group.name = 'lumi';

  /* --- body: a little hovering pod ------------------------------------- */
  const b = new MeshBuilder();
  b.cyl({ w: 0.78, d: 0.78, h: 0.52, by: 0, sides: 8, color: C.lumiBody });
  b.cyl({ w: 0.86, d: 0.86, h: 0.1, by: 0.44, sides: 8, color: C.lumiShell });
  b.cyl({ w: 0.6, d: 0.6, h: 0.12, by: -0.1, sides: 8, color: C.lumiAccent }); // thruster glow
  b.sphere({ w: 0.5, h: 0.42, d: 0.5, by: -0.3, low: true, color: C.lumiShell });
  // stubby side fins
  for (const sx of [-1, 1]) {
    b.box({ x: sx * 0.5, w: 0.3, h: 0.14, d: 0.34, by: 0.2, rz: sx * 0.3, color: C.lumiShell });
    b.sphere({ x: sx * 0.66, w: 0.18, h: 0.18, d: 0.18, by: 0.18, low: true, color: C.lumiAccent });
  }
  const body = b.build({ name: 'lumi-body' });
  group.add(body);

  /* --- head: a boxy little camera -------------------------------------- */
  const h = new MeshBuilder();
  h.box({ w: 0.78, h: 0.56, d: 0.6, by: 0, color: C.lumiBody });
  h.box({ w: 0.8, h: 0.16, d: 0.62, by: 0.18, color: C.lumiShell });
  // the lens, which is also the face
  h.cyl({ z: 0.3, y: 0.26, w: 0.46, h: 0.22, d: 0.46, rx: Math.PI / 2, color: C.lens });
  h.cyl({ z: 0.42, y: 0.26, w: 0.34, h: 0.06, d: 0.34, rx: Math.PI / 2, color: C.lensGlass });
  h.cyl({ z: 0.46, y: 0.26, w: 0.14, h: 0.04, d: 0.14, rx: Math.PI / 2, color: C.cream });
  // viewfinder hump and a flash
  h.box({ y: 0.4, z: -0.08, w: 0.32, h: 0.2, d: 0.26, color: C.lumiShell });
  h.box({ x: 0.28, y: 0.38, z: 0.2, w: 0.16, h: 0.12, d: 0.08, color: C.lumiAccent });
  // antenna
  h.cyl({ x: -0.26, w: 0.05, d: 0.05, h: 0.42, by: 0.28, color: C.metalDark });
  h.sphere({ x: -0.26, w: 0.14, h: 0.14, d: 0.14, by: 0.7, low: true, color: C.red });
  const head = h.build({ name: 'lumi-head' });
  head.position.y = 0.78;
  group.add(head);

  const target = new THREE.Vector3();
  let bob = 0;

  /** Where the speech bubble should point: just above the head. */
  const anchor = new THREE.Vector3();
  group.userData.anchor = () => {
    anchor.set(0, 1.35, 0).applyMatrix4(group.matrixWorld);
    return anchor;
  };

  /**
   * Trail the player at a polite distance, slightly off to one side.
   * @param {THREE.Vector3} playerPos
   */
  group.userData.tick = (dt, elapsed, playerPos, playerFacing) => {
    // stand back and to the player's left
    target.set(
      playerPos.x - Math.sin(playerFacing) * 1.5 - Math.cos(playerFacing) * 1.2,
      1.45,
      playerPos.z - Math.cos(playerFacing) * 1.5 + Math.sin(playerFacing) * 1.2,
    );
    const k = 1 - Math.exp(-2.6 * dt);
    group.position.lerp(target, k);

    bob += dt;
    body.position.y = Math.sin(bob * 2.1) * 0.07;
    body.rotation.y += dt * 0.5;
    head.position.y = 0.78 + Math.sin(bob * 2.1 + 0.4) * 0.05;

    // the head keeps an eye on whoever it is following
    const want = Math.atan2(playerPos.x - group.position.x, playerPos.z - group.position.z);
    head.rotation.y += shortestAngle(head.rotation.y, want) * (1 - Math.exp(-4 * dt));
    head.rotation.x = Math.sin(bob * 1.3) * 0.05;
  };

  return group;
}

function shortestAngle(from, to) {
  let d = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}
