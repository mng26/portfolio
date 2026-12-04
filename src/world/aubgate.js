/**
 * AUB Main Gate - the stone archway with the university's name, standing at
 * the front edge of the island and facing the camera, so the first thing the
 * overview frames is where this campus is: the American University of Beirut.
 */

import * as THREE from 'three';
import { C, LAYOUT } from './palette.js';
import { MeshBuilder, arcGeo } from './kit.js';
import { addBox } from './colliders.js';

/** Where the gate stands: angle on the island (toward the home camera) and radius. */
export const GATE = { angle: 0.92, r: LAYOUT.ringRadius + 1.6, clear: 4.4, scale: 1.3 };
GATE.x = Math.cos(GATE.angle) * GATE.r;
GATE.z = Math.sin(GATE.angle) * GATE.r;

const SPAN = 3.0; // clear width between the piers
const PIER = 0.95;
const PIER_H = 2.7;

export function buildAUBGate() {
  const group = new THREE.Group();
  group.name = 'aub-gate';

  const b = new MeshBuilder();
  const px = SPAN / 2 + PIER / 2;

  // a paved apron running back to the ring road
  b.box({ w: SPAN + 0.4, h: 0.05, d: 3.0, z: -0.9, by: 0.02, color: C.path });

  for (const sx of [-1, 1]) {
    const x = sx * px;
    b.box({ x, w: PIER + 0.25, h: 0.35, d: PIER + 0.25, by: 0, color: C.stoneShade });
    b.box({ x, w: PIER, h: PIER_H, d: PIER, by: 0.35, color: C.stoneLight });
    b.box({ x, w: PIER + 0.18, h: 0.22, d: PIER + 0.18, by: 0.35 + PIER_H - 0.6, color: C.stone });
    // short flanking walls with a terracotta coping
    b.box({ x: sx * (px + 1.05), w: 1.2, h: 1.1, d: 0.5, by: 0, color: C.stone });
    b.box({ x: sx * (px + 1.05), w: 1.3, h: 0.14, d: 0.6, by: 1.1, color: C.roofTile });
    // a wrought-iron leaf, swung half open
    for (let i = 0; i < 5; i++) {
      const off = 0.18 + i * 0.27;
      b.box({
        x: sx * (SPAN / 2 - Math.cos(0.75) * off),
        z: Math.sin(0.75) * off,
        w: 0.05, h: 1.9, d: 0.05, by: 0.05,
        color: C.metalDark,
      });
    }
    b.box({
      x: sx * (SPAN / 2 - Math.cos(0.75) * 0.7),
      z: Math.sin(0.75) * 0.7,
      w: 1.35, h: 0.07, d: 0.06, by: 1.7,
      ry: sx * 0.75,
      color: C.metalDark,
    });
  }

  // the arch, springing from the pier tops
  const top = 0.35 + PIER_H;
  b.add(arcGeo(SPAN / 2 + 0.25, 0.26, Math.PI, 24), {
    y: top - 0.35, w: 1, h: 1, d: 1.35, color: C.stoneLight,
  });
  // the name band above, then a tiled cap
  const bandY = top + SPAN / 2 + 0.05;
  b.box({ w: SPAN + 2 * PIER + 0.3, h: 0.78, d: 0.9, by: bandY - 0.5, color: C.stone });
  b.box({ w: SPAN + 2 * PIER + 0.55, h: 0.16, d: 1.1, by: bandY + 0.28, color: C.stoneShade });
  b.cone({ w: 1.0, h: 0.55, d: 1.0, by: bandY + 0.44, sides: 4, ry: Math.PI / 4, color: C.roofTile });
  for (const sx of [-1, 1]) {
    b.sphere({ x: sx * px, w: 0.42, h: 0.42, d: 0.42, by: top + 0.05, low: true, color: C.stoneLight });
  }

  group.add(b.build({ name: 'aub-gate-stone' }));

  // lettering on both faces of the band
  const sign = makeSign();
  const w = SPAN + 2 * PIER + 0.1;
  for (const face of [1, -1]) {
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 8), sign);
    plate.position.set(0, bandY - 0.11, face * 0.46);
    if (face < 0) plate.rotation.y = Math.PI;
    group.add(plate);
  }

  group.scale.setScalar(GATE.scale);
  group.position.set(GATE.x, 0, GATE.z);
  // local +z faces outward, toward the home camera
  group.rotation.y = Math.atan2(GATE.x, GATE.z);

  // solid parts: pier + flanking wall on each side, and the two open iron
  // leaves; the middle of the arch stays walkable
  const S = GATE.scale;
  const ry = group.rotation.y;
  const c = Math.cos(ry);
  const sn = Math.sin(ry);
  const place = (lx, lz, hw, hd, lry = 0) =>
    addBox(GATE.x + S * (lx * c + lz * sn), GATE.z + S * (-lx * sn + lz * c), S * hw, S * hd, ry + lry);
  for (const sx of [-1, 1]) {
    place(sx * 2.5, 0, 1.125, 0.6);
    place(sx * (SPAN / 2 - Math.cos(0.75) * 0.7), Math.sin(0.75) * 0.7, 0.68, 0.05, sx * 0.75);
  }
  return group;
}

function makeSign() {
  const cv = document.createElement('canvas');
  cv.width = 2048;
  cv.height = 256;
  const g = cv.getContext('2d');
  g.fillStyle = '#efe0c4';
  g.fillRect(0, 0, cv.width, cv.height);
  g.fillStyle = '#5b3a2a';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '600 112px Fraunces, "Iowan Old Style", Georgia, serif';
  if ('letterSpacing' in g) g.letterSpacing = '14px';
  g.fillText('AMERICAN UNIVERSITY OF BEIRUT', cv.width / 2, cv.height / 2 + 6, cv.width - 80);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return new THREE.MeshLambertMaterial({ map: tex });
}
