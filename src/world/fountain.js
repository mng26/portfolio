/**
 * The plaza fountain, with the MG monogram standing in the middle of it.
 *
 * The monogram is the same mark as the 2D logo, rebuilt out of bars and a
 * partial torus: an M whose right leg is tangent to the bowl of the G.
 */

import * as THREE from 'three';
import { C } from './palette.js';
import { MeshBuilder, arcGeo } from './kit.js';

export function buildFountain({ facing = 0.667 } = {}) {
  const group = new THREE.Group();
  group.name = 'fountain';

  /* --- basin ------------------------------------------------------------ */
  const b = new MeshBuilder();
  b.cyl({ w: 6.4, d: 6.4, h: 0.26, by: 0.02, sides: 8, color: C.stoneShade }); // footing
  b.cyl({ w: 5.9, d: 5.9, h: 0.9, by: 0.26, sides: 8, color: C.stoneLight }); // wall
  b.cyl({ w: 5.1, d: 5.1, h: 0.75, by: 0.3, sides: 8, color: C.stoneWarm }); // inner face
  b.cyl({ w: 6.1, d: 6.1, h: 0.16, by: 1.1, sides: 8, color: C.stone }); // coping
  // central plinth the monogram stands on
  b.cyl({ w: 1.7, d: 1.7, h: 1.1, by: 0.3, sides: 8, color: C.stoneLight });
  b.cyl({ w: 2.1, d: 2.1, h: 0.14, by: 1.4, sides: 8, color: C.stone });
  group.add(b.build({ name: 'fountain-basin' }));

  /* --- water ------------------------------------------------------------ */
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(2.48, 40),
    new THREE.MeshLambertMaterial({
      color: C.water,
      transparent: true,
      opacity: 0.82,
      emissive: 0x244c52,
      emissiveIntensity: 0.18,
    }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.95;
  water.receiveShadow = true;
  water.name = 'fountain-water';
  group.add(water);

  /* --- the monogram ----------------------------------------------------- */
  const mono = buildMonogram();
  mono.position.set(0, 2.55, 0);
  mono.rotation.y = facing;
  mono.scale.setScalar(0.92);
  group.add(mono);

  group.userData.tick = (elapsed) => {
    // a slow shimmer, nothing distracting
    water.position.y = 0.95 + Math.sin(elapsed * 1.1) * 0.015;
    water.material.opacity = 0.78 + Math.sin(elapsed * 0.8) * 0.05;
  };

  return group;
}

/** The MG mark as geometry, centred on its own origin, facing +z. */
function buildMonogram() {
  const b = new MeshBuilder();
  const t = 0.26; // stroke thickness, matching the 2D mark's single weight
  const depth = 0.26;
  const col = C.stoneLight;
  const shift = -0.8; // recentre: the mark runs from x -0.75 to 2.35

  // M - left leg, down-stroke, up-stroke, right leg
  bar(b, -0.75, -0.9, -0.75, 0.9, t, depth, col, shift);
  bar(b, -0.75, 0.9, 0.0, 0.0, t, depth, col, shift);
  bar(b, 0.0, 0.0, 0.75, 0.9, t, depth, col, shift);
  bar(b, 0.75, 0.9, 0.75, -0.9, t, depth, col, shift);

  // G - a bowl with its gap at the upper right, tangent to the M's right leg
  b.add(arcGeo(0.8, t / 2, Math.PI * 1.78, 30), {
    x: 1.55 + shift,
    y: 0,
    z: 0,
    rz: Math.PI * 0.22,
    color: col,
  });
  // and the G's bar
  bar(b, 2.35, 0, 1.72, 0, t, depth, col, shift);

  const mesh = b.build({ name: 'monogram' });
  return mesh;
}

/** A rectangular bar between two points in the local XY plane. */
function bar(b, x1, y1, x2, y2, thickness, depth, color, shift = 0) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  b.box({
    x: (x1 + x2) / 2 + shift,
    y: (y1 + y2) / 2,
    z: 0,
    w: thickness,
    h: len + thickness * 0.5,
    d: depth,
    rz: Math.atan2(-dx, dy),
    color,
  });
}
