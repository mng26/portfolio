/** Post office - Contact. Small, red, and expecting letters. */

import { C } from '../palette.js';
import { MeshBuilder, GEO } from '../kit.js';
import { gable } from './library.js';

export function build() {
  const b = new MeshBuilder();

  // plinth + body
  b.box({ w: 5.2, h: 0.4, d: 4.6, by: 0, color: C.stoneShade });
  b.box({ w: 4.6, h: 2.7, d: 4.0, by: 0.4, color: C.stoneLight });
  b.box({ w: 4.75, h: 0.2, d: 4.15, by: 3.1, color: C.stone });

  // gable roof
  gable(b, { width: 5.1, height: 1.5, depth: 4.4, baseY: 3.3, color: C.roof });
  b.box({ w: 0.26, h: 0.2, d: 4.5, by: 4.72, color: C.roofDeep });
  // chimney
  b.box({ x: -1.4, z: -1.2, w: 0.6, h: 1.9, d: 0.6, by: 3.3, color: C.brick });
  b.box({ x: -1.4, z: -1.2, w: 0.78, h: 0.16, d: 0.78, by: 5.2, color: C.roofGrey });

  // arched doorway
  b.box({ z: 2.03, w: 1.4, h: 2.0, d: 0.18, by: 0.4, color: C.woodDark });
  b.box({ z: 2.08, w: 1.1, h: 1.7, d: 0.1, by: 0.5, color: C.wood });
  b.add(GEO.cyl, { z: 2.05, y: 2.4, w: 1.4, h: 0.18, d: 1.4, rx: Math.PI / 2, color: C.woodDark });
  b.box({ z: 2.5, w: 1.9, h: 0.2, d: 0.8, by: 0.2, color: C.stoneShade });

  // counter window with a little ledge
  b.box({ x: 1.55, z: 2.03, w: 1.3, h: 1.1, d: 0.14, by: 1.2, color: C.glassWarm });
  b.box({ x: 1.55, z: 2.14, w: 1.5, h: 0.12, d: 0.36, by: 1.1, color: C.stone });
  b.box({ x: -1.55, z: 2.03, w: 1.1, h: 1.0, d: 0.14, by: 1.25, color: C.glassWarm });

  // sign board over the door
  b.box({ z: 2.12, w: 2.6, h: 0.6, d: 0.12, by: 2.55, color: C.red });
  b.box({ z: 2.19, w: 2.3, h: 0.14, d: 0.06, by: 2.72, color: C.cream });
  b.box({ z: 2.19, w: 1.6, h: 0.12, d: 0.06, by: 2.62, color: C.cream });

  // the postbox: a proper cylinder with a slot and a domed cap
  const px = 2.9;
  const pz = 2.3;
  b.cyl({ x: px, z: pz, w: 1.1, d: 1.1, h: 0.18, by: 0, color: C.metalDark });
  b.cyl({ x: px, z: pz, w: 0.95, d: 0.95, h: 1.7, by: 0.18, color: C.red });
  b.box({ x: px, z: pz + 0.48, w: 0.5, h: 0.1, d: 0.06, by: 1.45, color: 0x3a2a2e });
  b.cyl({ x: px, z: pz, w: 1.1, d: 1.1, h: 0.14, by: 1.88, color: 0x8e3a2e });
  b.sphere({ x: px, z: pz, w: 1.0, h: 0.6, d: 1.0, by: 2.02, low: true, color: 0x8e3a2e });

  // flagpole with a small pennant
  b.cyl({ x: -2.6, z: 2.4, w: 0.14, d: 0.14, h: 4.2, by: 0, color: C.metal });
  b.box({ x: -2.1, z: 2.4, w: 0.9, h: 0.55, d: 0.04, by: 3.5, color: C.mustard });
  b.sphere({ x: -2.6, z: 2.4, w: 0.24, h: 0.24, d: 0.24, by: 4.2, low: true, color: C.gold });

  // a couple of parcels waiting by the wall
  b.box({ x: -2.0, z: 2.9, w: 0.7, h: 0.6, d: 0.7, by: 0, ry: 0.35, color: C.sand });
  b.box({ x: -2.0, z: 2.9, w: 0.72, h: 0.08, d: 0.2, by: 0.3, ry: 0.35, color: C.roofDeep });
  b.box({ x: -1.4, z: 3.3, w: 0.55, h: 0.45, d: 0.55, by: 0, ry: -0.2, color: C.stoneWarm });

  return b;
}
