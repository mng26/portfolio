/** Library - Education. Columns, a pediment, and a gable roof. */

import { C } from '../palette.js';
import { MeshBuilder, GEO } from '../kit.js';

export function build() {
  const b = new MeshBuilder();

  // stylobate: three steps running the full width
  b.box({ w: 8.0, h: 0.26, d: 6.6, by: 0, color: C.stoneShade });
  b.box({ w: 7.4, h: 0.26, d: 6.0, by: 0.26, color: C.stone });
  b.box({ w: 6.9, h: 0.26, d: 5.5, by: 0.52, color: C.stoneLight });

  // cella
  b.box({ w: 6.0, h: 3.6, d: 4.2, z: -0.5, by: 0.78, color: C.stoneLight });
  b.box({ z: 1.62, w: 6.0, h: 3.6, d: 0.2, by: 0.78, color: C.stone });

  // six columns across the front
  for (let i = 0; i < 6; i++) {
    const x = -2.5 + i * 1.0;
    b.cyl({ x, z: 2.3, w: 0.52, d: 0.52, h: 0.16, by: 0.78, color: C.stone });
    b.cyl({ x, z: 2.3, w: 0.44, d: 0.44, h: 3.2, by: 0.94, color: C.stoneLight });
    b.cyl({ x, z: 2.3, w: 0.58, d: 0.58, h: 0.22, by: 4.14, color: C.stone });
  }
  // and two at each side, for depth
  for (const z of [0.6, -1.0]) {
    for (const sx of [-2.5, 2.5]) {
      b.cyl({ x: sx, z, w: 0.44, d: 0.44, h: 3.2, by: 0.94, color: C.stoneLight });
      b.cyl({ x: sx, z, w: 0.58, d: 0.58, h: 0.22, by: 4.14, color: C.stone });
    }
  }

  // entablature
  b.box({ w: 6.8, h: 0.55, d: 5.3, by: 4.36, color: C.stone });
  b.box({ w: 7.0, h: 0.2, d: 5.5, by: 4.91, color: C.stoneLight });

  // gable roof - two mirrored wedges meeting at the ridge
  gable(b, { width: 7.0, height: 1.5, depth: 5.5, baseY: 5.11, color: C.roof });
  b.box({ w: 0.3, h: 0.22, d: 5.6, by: 6.55, color: C.roofDeep });
  // pediment face, just inside the roof line
  b.wedge({ w: 3.5, h: 1.42, d: 0.14, z: 2.76, by: 5.11, ry: Math.PI, color: C.stoneWarm });
  b.wedge({ w: 3.5, h: 1.42, d: 0.14, x: -1.75, z: 2.76, by: 5.11, color: C.stoneWarm });

  // doorway, tall and dark
  b.box({ z: 1.74, w: 1.8, h: 2.8, d: 0.2, by: 0.78, color: C.woodDark });
  b.box({ z: 1.8, w: 1.4, h: 2.4, d: 0.12, by: 0.9, color: C.wood });
  b.add(GEO.cyl, { z: 1.78, y: 3.58, w: 1.8, h: 0.2, d: 1.8, rx: Math.PI / 2, color: C.woodDark });

  // windows down the long sides
  for (const z of [-0.2, -1.6]) {
    for (const sx of [-3.01, 3.01]) {
      b.box({ x: sx, z, w: 0.14, h: 1.5, d: 0.9, by: 1.5, color: C.glassWarm });
    }
  }

  // a stone bench and a stack of books left by the steps
  b.box({ x: 3.3, z: 3.3, w: 1.8, h: 0.45, d: 0.6, by: 0, color: C.stone });
  b.box({ x: -3.2, z: 3.2, w: 0.9, h: 0.18, d: 0.66, by: 0, ry: 0.3, color: C.red });
  b.box({ x: -3.2, z: 3.2, w: 0.85, h: 0.16, d: 0.62, by: 0.18, ry: 0.1, color: C.teal });
  b.box({ x: -3.2, z: 3.2, w: 0.8, h: 0.15, d: 0.6, by: 0.34, ry: 0.45, color: C.mustard });

  return b;
}

/** Two mirrored wedges forming a symmetrical gable. */
export function gable(b, { width, height, depth, baseY, color, x = 0, z = 0 }) {
  const half = width / 2;
  b.wedge({ x: x + half / 2, z, w: half, h: height, d: depth, by: baseY, color });
  b.wedge({ x: x - half / 2, z, w: half, h: height, d: depth, by: baseY, ry: Math.PI, color });
}
