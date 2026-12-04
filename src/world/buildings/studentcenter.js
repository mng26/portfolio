/** Student center - Experience and leadership. Awnings, banners, noise. */

import { C } from '../palette.js';
import { MeshBuilder } from '../kit.js';

export function build() {
  const b = new MeshBuilder();

  // plinth + main block
  b.box({ w: 7.6, h: 0.4, d: 6.2, by: 0, color: C.stoneShade });
  b.box({ w: 7.0, h: 3.4, d: 5.6, by: 0.4, color: C.stoneWarm });
  b.box({ w: 7.1, h: 0.24, d: 5.7, by: 3.8, color: C.stoneLight });

  // setback upper floor
  b.box({ x: -0.6, z: -0.5, w: 4.6, h: 2.1, d: 3.6, by: 4.04, color: C.stoneLight });
  b.box({ x: -0.6, z: -0.5, w: 4.75, h: 0.22, d: 3.75, by: 6.14, color: C.roofGrey });

  // roof terrace railing
  for (const [x, z, w, d] of [
    [2.5, 0.4, 0.1, 5.0],
    [-0.6, 2.6, 6.6, 0.1],
    [-3.3, 0.4, 0.1, 5.0],
  ]) {
    b.box({ x, z, w, h: 0.5, d, by: 4.04, color: C.metal });
  }

  // window bands
  b.box({ z: 2.82, w: 5.6, h: 1.3, d: 0.14, by: 1.7, color: C.glassWarm });
  for (let i = -2; i <= 2; i++) {
    b.box({ x: i * 1.15, z: 2.88, w: 0.12, h: 1.3, d: 0.1, by: 1.7, color: C.stoneLight });
  }
  for (const sx of [-3.52, 3.52]) {
    b.box({ x: sx, w: 0.14, h: 1.2, d: 3.4, by: 1.75, color: C.glassWarm });
  }
  b.box({ x: -0.6, z: 1.32, w: 3.6, h: 1.0, d: 0.14, by: 4.6, color: C.glassWarm });

  // entrance canopy on two slim posts
  b.box({ z: 3.6, w: 5.4, h: 0.24, d: 2.2, by: 3.0, color: C.roof });
  b.box({ z: 3.6, w: 5.5, h: 0.1, d: 2.3, by: 3.24, color: C.roofDeep });
  for (const sx of [-2.4, 2.4]) {
    b.cyl({ x: sx, z: 4.5, w: 0.2, d: 0.2, h: 3.0, by: 0.1, color: C.metalDark });
  }

  // doors and steps
  b.box({ z: 2.84, w: 2.6, h: 2.4, d: 0.18, by: 0.4, color: C.woodDark });
  b.box({ z: 2.9, x: -0.67, w: 1.1, h: 2.1, d: 0.1, by: 0.5, color: C.glass });
  b.box({ z: 2.9, x: 0.67, w: 1.1, h: 2.1, d: 0.1, by: 0.5, color: C.glass });
  b.box({ z: 3.35, w: 3.4, h: 0.2, d: 0.9, by: 0.2, color: C.stoneShade });
  b.box({ z: 3.75, w: 3.8, h: 0.2, d: 0.9, by: 0.0, color: C.stoneShade });

  // banners down the facade, because there is always an event on
  b.box({ x: -2.9, z: 2.9, w: 0.9, h: 2.4, d: 0.08, by: 1.3, color: C.mustard });
  b.box({ x: 2.9, z: 2.9, w: 0.9, h: 2.4, d: 0.08, by: 1.3, color: C.teal });
  b.box({ x: -2.9, z: 2.95, w: 0.5, h: 0.16, d: 0.06, by: 2.5, color: C.cream });
  b.box({ x: 2.9, z: 2.95, w: 0.5, h: 0.16, d: 0.06, by: 2.5, color: C.cream });

  // noticeboard on two legs, and a stray chair nobody put back. The board
  // stands flat along the side wall, facing the walk in from the AUB gate: out
  // at the front corner it blocked that walk.
  b.box({ x: 3.95, z: 0.6, w: 1.8, h: 1.2, d: 0.12, by: 0.9, ry: Math.PI / 2, color: C.cream });
  b.box({ x: 3.95, z: 0.6, w: 1.9, h: 0.12, d: 0.16, by: 2.1, ry: Math.PI / 2, color: C.woodDark });
  for (const sz of [-0.7, 0.7]) {
    b.cyl({ x: 3.95, z: 0.6 + sz, w: 0.12, d: 0.12, h: 0.95, by: 0, color: C.woodDark });
  }
  b.box({ x: -4.4, z: 3.5, w: 0.7, h: 0.1, d: 0.7, by: 0.45, ry: 0.5, color: C.red });
  b.box({ x: -4.4, z: 3.5, w: 0.7, h: 0.6, d: 0.08, by: 0.55, ry: 0.5, color: C.red });
  for (const [cx, cz] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) {
    b.box({ x: -4.4 + cx, z: 3.5 + cz, w: 0.08, h: 0.45, d: 0.08, by: 0, color: C.metalDark });
  }

  return b;
}
