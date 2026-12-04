/**
 * The little person you walk around the campus, and the walk cycle itself.
 *
 * Torso and head are one baked mesh; the four limbs are their own meshes so
 * they can swing. Each limb is modelled hanging from y = 0 so rotating it
 * about x pivots at the shoulder or hip, which is the whole trick.
 */

import * as THREE from 'three';
import { C } from './palette.js';
import { MeshBuilder } from './kit.js';

export function createPlayer() {
  const group = new THREE.Group();
  group.name = 'player';

  // --- torso, head, hair, tote bag
  const t = new MeshBuilder();
  t.box({ w: 0.62, h: 0.78, d: 0.4, by: 0.72, color: C.shirt });
  t.box({ w: 0.64, h: 0.14, d: 0.42, by: 1.38, color: C.cream }); // collar
  t.cyl({ w: 0.2, d: 0.2, h: 0.12, by: 1.5, color: C.skin }); // neck
  t.sphere({ w: 0.46, h: 0.5, d: 0.44, by: 1.58, color: C.skin });
  // hair: a cap plus a low bun at the back
  t.sphere({ w: 0.52, h: 0.44, d: 0.5, by: 1.72, color: C.hair });
  t.sphere({ z: -0.24, w: 0.3, h: 0.3, d: 0.3, by: 1.66, low: true, color: C.hair });
  // tote bag over one shoulder
  t.box({ x: 0.26, z: -0.04, w: 0.06, h: 0.6, d: 0.3, by: 1.0, rz: 0.18, color: C.mustard });
  t.box({ x: 0.34, z: -0.06, w: 0.26, h: 0.4, d: 0.3, by: 0.62, color: C.mustard });
  const torso = t.build({ name: 'player-torso' });
  group.add(torso);

  const legL = limb(0.22, 0.72, C.jeans, C.shoe);
  const legR = limb(0.22, 0.72, C.jeans, C.shoe);
  legL.position.set(-0.16, 0.74, 0);
  legR.position.set(0.16, 0.74, 0);

  const armL = limb(0.17, 0.62, C.shirt, C.skin);
  const armR = limb(0.17, 0.62, C.shirt, C.skin);
  armL.position.set(-0.37, 1.36, 0);
  armR.position.set(0.37, 1.36, 0);

  group.add(legL, legR, armL, armR);

  let phase = 0;

  /**
   * @param {number} dt seconds
   * @param {number} speed 0..1, how fast they are actually walking
   */
  group.userData.tick = (dt, speed) => {
    phase += dt * (3.2 + speed * 7.5);
    const swing = Math.sin(phase) * 0.72 * speed;
    const counter = Math.sin(phase + Math.PI) * 0.56 * speed;
    legL.rotation.x = swing;
    legR.rotation.x = -swing;
    armL.rotation.x = counter;
    armR.rotation.x = -counter;
    // a small bounce while walking, and a breath when standing still
    const bounce = Math.abs(Math.sin(phase)) * 0.055 * speed;
    const idle = (1 - speed) * Math.sin(phase * 0.5) * 0.015;
    torso.position.y = bounce + idle;
    torso.rotation.z = Math.sin(phase) * 0.03 * speed;
  };

  return group;
}

/** One arm or leg: hangs from the origin so rotation pivots at the joint. */
function limb(width, length, color, endColor) {
  const b = new MeshBuilder();
  b.box({ w: width, h: length, d: width + 0.02, y: -length / 2, color });
  b.box({ w: width + 0.04, h: 0.16, d: width + 0.14, y: -length - 0.04, z: 0.04, color: endColor });
  return b.build({ name: 'limb' });
}
