/** Engineering lab - Projects. Glass roof, antenna, things humming inside. */

import { C } from '../palette.js';
import { MeshBuilder, GEO } from '../kit.js';

export function build() {
  const b = new MeshBuilder();

  // plinth + main block
  b.box({ w: 7.4, h: 0.4, d: 5.4, by: 0, color: C.stoneShade });
  b.box({ w: 6.6, h: 3.0, d: 4.8, by: 0.4, color: C.stone });
  b.box({ w: 6.7, h: 0.22, d: 4.9, by: 3.4, color: C.stoneLight });

  // band of windows on the plaza side and the two ends
  b.box({ z: 2.42, w: 5.0, h: 1.2, d: 0.14, by: 1.5, color: C.glassWarm });
  b.box({ z: 2.47, w: 0.12, h: 1.2, d: 0.1, by: 1.5, color: C.stoneLight });
  b.box({ z: 2.47, x: -1.7, w: 0.12, h: 1.2, d: 0.1, by: 1.5, color: C.stoneLight });
  b.box({ z: 2.47, x: 1.7, w: 0.12, h: 1.2, d: 0.1, by: 1.5, color: C.stoneLight });
  for (const sx of [-3.32, 3.32]) {
    b.box({ x: sx, w: 0.14, h: 1.1, d: 2.6, by: 1.55, color: C.glassWarm });
  }

  // the sloped glass roof: high at the back, falling toward the plaza
  b.wedge({ w: 4.8, h: 1.9, d: 6.6, ry: -Math.PI / 2, by: 3.62, color: C.glass });
  // glazing bars, lying along the slope
  const slope = Math.atan2(1.9, 4.8);
  for (let i = -2; i <= 2; i++) {
    b.box({
      x: i * 1.3, y: 4.58, z: 0,
      w: 0.1, h: 0.1, d: 5.18,
      rx: slope,
      color: C.metal,
    });
  }
  b.box({ z: -2.3, w: 6.7, h: 0.22, d: 0.24, by: 5.5, color: C.metalDark });

  // service wing with the antenna on top
  b.box({ x: 4.25, w: 2.6, h: 2.3, d: 4.0, by: 0.4, color: C.stoneWarm });
  b.box({ x: 4.25, w: 2.76, h: 0.24, d: 4.16, by: 2.7, color: C.roofGrey });
  b.box({ x: 4.25, z: 2.02, w: 1.3, h: 0.9, d: 0.14, by: 1.1, color: C.glassWarm });

  // antenna
  b.cyl({ x: 4.25, z: -0.6, w: 0.34, d: 0.34, h: 0.4, by: 2.94, sides: 8, color: C.metalDark });
  b.cyl({ x: 4.25, z: -0.6, w: 0.16, d: 0.16, h: 4.4, by: 3.3, sides: 6, color: C.metal });
  for (let i = 0; i < 3; i++) {
    b.box({
      x: 4.25, z: -0.6,
      w: 1.5 - i * 0.35, h: 0.08, d: 0.08,
      by: 4.6 + i * 0.75,
      color: C.metalDark,
    });
  }
  b.sphere({ x: 4.25, z: -0.6, w: 0.34, h: 0.34, d: 0.34, by: 7.6, low: true, color: C.red });

  // a little satellite dish on the main roof
  b.cyl({ x: -2.2, z: -1.6, w: 0.3, d: 0.3, h: 0.5, by: 5.52, color: C.metalDark });
  b.add(GEO.taper, {
    x: -2.2, z: -1.6, y: 6.25,
    w: 1.5, h: 0.45, d: 1.5,
    rx: -0.75,
    color: C.stoneLight,
  });

  // door, steps, and a crate by the wall
  b.box({ z: 2.45, x: 2.25, w: 1.4, h: 2.2, d: 0.2, by: 0.4, color: C.metalDark });
  b.box({ z: 2.5, x: 2.25, w: 1.1, h: 1.9, d: 0.12, by: 0.5, color: C.glass });
  b.box({ z: 2.95, x: 2.25, w: 2.0, h: 0.2, d: 0.9, by: 0.2, color: C.stoneShade });
  b.box({ z: 2.95, x: 2.25, w: 2.3, h: 0.2, d: 1.2, by: 0.0, color: C.stoneShade });
  b.box({ x: -2.9, z: 2.9, w: 1.0, h: 0.9, d: 1.0, by: 0, color: C.wood });
  b.box({ x: -2.9, z: 2.9, w: 1.06, h: 0.12, d: 1.06, by: 0.9, color: C.woodDark });

  return b;
}
