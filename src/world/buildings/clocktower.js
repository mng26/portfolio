/** College Hall, AUB's clock tower - Home / About. The landmark you see first. */

import { C } from '../palette.js';
import { MeshBuilder, GEO, arcGeo } from '../kit.js';

export function build() {
  const b = new MeshBuilder();

  // plinth and body
  b.box({ w: 5.4, h: 0.45, d: 5.4, by: 0, color: C.stoneShade });
  b.box({ w: 4.4, h: 3.4, d: 4.4, by: 0.45, color: C.stone });
  b.box({ w: 4.7, h: 0.3, d: 4.7, by: 3.85, color: C.stoneLight });

  // shaft with corner pilasters
  b.box({ w: 3.1, h: 6.2, d: 3.1, by: 4.15, color: C.stoneWarm });
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      b.box({
        x: sx * 1.5, z: sz * 1.5,
        w: 0.45, h: 6.2, d: 0.45, by: 4.15,
        color: C.stoneLight,
      });
    }
  }

  // clock band
  b.box({ w: 3.5, h: 1.9, d: 3.5, by: 10.35, color: C.stoneLight });
  clockFace(b, 0, 11.3, 1.78, 0); // +z, facing the plaza
  clockFace(b, 1.78, 11.3, 0, Math.PI / 2);
  clockFace(b, -1.78, 11.3, 0, -Math.PI / 2);
  clockFace(b, 0, 11.3, -1.78, Math.PI);

  // balcony and roof
  b.box({ w: 4.0, h: 0.26, d: 4.0, by: 12.25, color: C.stone });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    b.box({
      x: Math.cos(a) * 1.9, z: Math.sin(a) * 1.9,
      w: a % Math.PI === 0 ? 0.14 : 3.8,
      h: 0.4,
      d: a % Math.PI === 0 ? 3.8 : 0.14,
      by: 12.51,
      color: C.stoneLight,
    });
  }
  b.cone({ w: 4.6, h: 2.9, d: 4.6, by: 12.9, sides: 4, ry: Math.PI / 4, color: C.roofTile });
  b.cyl({ w: 0.16, d: 0.16, h: 1.1, by: 15.6, color: C.metalDark });
  b.sphere({ w: 0.5, h: 0.5, d: 0.5, by: 16.6, low: true, color: C.gold });

  // door and windows on the plaza side
  b.box({ z: 2.21, w: 1.5, h: 2.3, d: 0.2, by: 0.45, color: C.woodDark });
  b.box({ z: 2.26, w: 1.1, h: 1.9, d: 0.14, by: 0.6, color: C.wood });
  b.add(GEO.cyl, { z: 2.24, y: 2.75, w: 1.5, h: 0.2, d: 1.5, rx: Math.PI / 2, color: C.woodDark });

  for (const sz of [2.21, -2.21]) {
    for (const sx of [-1.15, 1.15]) {
      b.box({ x: sx, z: sz, w: 0.8, h: 1.1, d: 0.14, by: 2.0, color: C.glassWarm });
    }
  }
  for (const sx of [-1.56, 1.56]) {
    b.box({ x: sx, w: 0.14, h: 1.1, d: 0.8, by: 2.0, color: C.glassWarm });
  }
  // louvred openings up in the shaft
  for (const [x, z, ry] of [[0, 1.56, 0], [0, -1.56, 0], [1.56, 0, Math.PI / 2], [-1.56, 0, Math.PI / 2]]) {
    b.box({ x, z, w: 1.1, h: 2.2, d: 0.14, by: 6.6, ry, color: C.woodDark });
  }

  wings(b);
  return b;
}

/** College Hall's two stone wings with red-tile hip roofs and arched windows. */
function wings(b) {
  for (const sx of [-1, 1]) {
    const cx = sx * 4.25;
    b.box({ x: cx, w: 4.1, h: 0.35, d: 3.2, by: 0, color: C.stoneShade });
    b.box({ x: cx, w: 3.9, h: 3.1, d: 3.0, by: 0.35, color: C.stone });
    b.box({ x: cx, w: 4.1, h: 0.22, d: 3.2, by: 3.45, color: C.stoneLight });
    // hip roof: a stretched four-sided pyramid reads as one from this distance
    b.cone({ x: cx, w: 5.4, h: 1.5, d: 4.2, by: 3.67, sides: 4, ry: Math.PI / 4, color: C.roofTile });
    for (const fz of [1.52, -1.52]) {
      for (const wx of [-1.1, 0, 1.1]) {
        const x = cx + wx;
        b.box({ x, z: fz, w: 0.62, h: 1.25, d: 0.1, by: 1.25, color: C.glassWarm });
        b.add(arcGeoCache, { x, z: fz, y: 2.5, w: 1, h: 1, d: 0.12, color: C.stoneLight });
      }
    }
  }
}

const arcGeoCache = arcGeo(0.34, 0.07, Math.PI, 10);

/**
 * One clock face on a wall whose outward normal is (sin ry, 0, cos ry).
 * `right` is that wall's own left-to-right axis, so hands land where they should.
 */
function clockFace(b, x, y, z, ry) {
  const nx = Math.sin(ry);
  const nz = Math.cos(ry);
  const rx2 = Math.cos(ry); // the wall's +x axis, rotated into world space
  const rz2 = -Math.sin(ry);

  // bezel, then the dial just proud of it
  b.add(GEO.cyl, {
    x: x - nx * 0.03, y, z: z - nz * 0.03,
    w: 1.66, h: 0.1, d: 1.66,
    // the axis has to end up along the wall's normal: with three's XYZ Euler
    // order, rx + ry would leave it along z on the east and west walls (half
    // the bezel then sat inside the tower), so it is turned with rz instead
    rx: Math.PI / 2, rz: -ry,
    color: C.metalDark,
  });
  b.disc({ x: x + nx * 0.03, y, z: z + nz * 0.03, w: 1.46, d: 1.46, rx: 0, ry, color: C.white });

  // hands, at ten past ten
  const hand = (len, angle, thick) => {
    const ox = -Math.sin(angle) * (len / 2);
    const oy = Math.cos(angle) * (len / 2);
    b.box({
      x: x + nx * 0.06 + rx2 * ox,
      y: y + oy,
      z: z + nz * 0.06 + rz2 * ox,
      w: thick, h: len, d: 0.07,
      ry, rz: angle,
      color: 0x3a2a2e,
    });
  };
  hand(0.92, -1.0, 0.1);
  hand(0.64, 1.1, 0.12);
  b.add(GEO.cyl, {
    x: x + nx * 0.07, y, z: z + nz * 0.07,
    w: 0.18, h: 0.1, d: 0.18,
    rx: Math.PI / 2, rz: -ry,
    color: C.gold,
  });
}
