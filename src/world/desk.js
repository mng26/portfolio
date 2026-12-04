/**
 * The desk the campus sits on, and the small things from Marita's life that
 * live around it: a film camera, a Raspberry Pi, engineering textbooks, a
 * coffee cup, a little oscilloscope and the AUB notebook.
 *
 * All of it bakes down to a single mesh.
 */

import * as THREE from 'three';
import { C, LAYOUT } from './palette.js';
import { MeshBuilder, GEO } from './kit.js';

const TOP = LAYOUT.deskY; // y of the desk surface

export function buildDesk() {
  const b = new MeshBuilder();
  const { deskW, deskD } = LAYOUT;

  // --- the desk itself
  b.box({ w: deskW, h: 2.4, d: deskD, by: TOP - 2.4, color: C.deskWood });
  b.box({ w: deskW + 0.7, h: 0.5, d: deskD + 0.7, by: TOP - 0.55, color: C.deskWoodDark });
  // a cork mat under the campus, so the island has something to sit on
  b.cyl({ w: 39, d: 39, h: 0.18, by: TOP, color: 0xc49a6c, sides: 8 });

  camera(b, -22.0, 13.0, 0.5);
  raspberryPi(b, 20.0, 13.0, -0.35);
  textbooks(b, -20.0, -12.0, 0.22);
  coffeeCup(b, 15.0, -15.5);
  oscilloscope(b, 22.5, -4.0, -0.5);
  notebook(b, -21.5, 4.5, 0.18);
  pencil(b, -20.5, 9.5, 0.9);

  return b.build({ name: 'desk' });
}

/* --------------------------------------------------------------- the props */

/** A boxy 35mm film camera, lens pointing at the campus. */
function camera(b, x, z, ry) {
  const y = TOP;
  b.box({ x, z, w: 3.4, h: 1.9, d: 1.9, by: y, ry, color: 0x4a4440 });
  // leatherette band
  b.box({ x, z, w: 3.44, h: 0.8, d: 1.94, by: y + 0.35, ry, color: 0x2f2b28 });
  // top plate
  b.box({ x, z, w: 3.4, h: 0.22, d: 1.9, by: y + 1.9, ry, color: C.metal });
  // prism hump
  b.box({ x: x + 0.1 * Math.cos(ry), z: z - 0.1 * Math.sin(ry), w: 1.2, h: 0.55, d: 1.0, by: y + 2.12, ry, color: 0x4a4440 });
  // lens barrel
  const lx = x + Math.sin(ry) * 0.0;
  b.cyl({
    x: lx + Math.cos(ry) * 0.0,
    z: z + 0.0,
    w: 1.25, d: 1.25, h: 1.5,
    y: y + 0.95,
    rx: Math.PI / 2,
    ry,
    color: 0x3a3632,
  });
  b.cyl({ x: lx, z: z + 1.35 * Math.cos(ry), w: 1.0, d: 1.0, h: 0.2, y: y + 0.95, rx: Math.PI / 2, ry, color: C.lensGlass });
  // wind lever + shutter button
  b.cyl({ x: x + 1.2, z: z - 0.4, w: 0.34, d: 0.34, h: 0.3, by: y + 2.12, color: C.metal });
  b.cyl({ x: x - 1.25, z: z + 0.2, w: 0.5, d: 0.5, h: 0.26, by: y + 2.12, color: C.metalDark });
}

/** The Raspberry Pi, green board and all. */
function raspberryPi(b, x, z, ry) {
  const y = TOP;
  b.box({ x, z, w: 3.3, h: 0.14, d: 2.3, by: y, ry, color: 0x2e6b46 });
  // GPIO header
  b.box({ x: x - 0.1, z: z - 0.95, w: 2.6, h: 0.26, d: 0.22, by: y + 0.14, ry, color: 0x23211f });
  // SoC + RAM
  b.box({ x: x - 0.2, z: z + 0.1, w: 0.75, h: 0.16, d: 0.75, by: y + 0.14, ry, color: 0x3b3a38 });
  b.box({ x: x + 0.75, z: z + 0.1, w: 0.45, h: 0.12, d: 0.45, by: y + 0.14, ry, color: 0x55524d });
  // USB + ethernet stack
  b.box({ x: x + 1.35, z: z + 0.45, w: 0.6, h: 0.42, d: 1.0, by: y + 0.14, ry, color: C.metal });
  b.box({ x: x + 1.35, z: z - 0.6, w: 0.6, h: 0.42, d: 0.8, by: y + 0.14, ry, color: C.metalDark });
  // a jumper wire curling off the header
  b.box({ x: x - 1.0, z: z - 1.5, w: 0.1, h: 0.08, d: 1.2, by: y + 0.1, ry: ry + 0.4, color: C.red });
  b.box({ x: x - 0.4, z: z - 1.8, w: 1.1, h: 0.08, d: 0.1, by: y + 0.1, ry: ry + 0.4, color: C.mustard });
}

/** A leaning stack of engineering textbooks. */
function textbooks(b, x, z, ry) {
  const y = TOP;
  const books = [
    { w: 3.2, d: 2.4, h: 0.5, color: 0x5d7a8c, turn: 0.0 },
    { w: 3.0, d: 2.3, h: 0.42, color: C.red, turn: 0.1 },
    { w: 3.1, d: 2.2, h: 0.46, color: 0x6a7f4e, turn: -0.08 },
    { w: 2.7, d: 2.0, h: 0.38, color: C.plum, turn: 0.16 },
  ];
  let top = y;
  for (const bk of books) {
    b.box({ x, z, w: bk.w, h: bk.h, d: bk.d, by: top, ry: ry + bk.turn, color: bk.color });
    // page block, slightly inset
    b.box({
      x, z,
      w: bk.w - 0.18, h: bk.h * 0.62, d: bk.d - 0.3,
      by: top + bk.h * 0.19,
      ry: ry + bk.turn,
      color: 0xf1e6d2,
    });
    top += bk.h;
  }
}

/** Coffee, obviously. */
function coffeeCup(b, x, z) {
  const y = TOP;
  b.add(GEO.taper, { x, z, w: 1.7, d: 1.7, h: 1.6, by: y, color: C.white });
  b.disc({ x, z, w: 1.44, d: 1.44, y: y + 1.42, color: 0x6b4330 });
  // handle
  b.add(new THREE.TorusGeometry(0.42, 0.11, 6, 14, Math.PI * 1.25), {
    x: x + 0.85, z, y: y + 0.85, rz: -0.4, color: C.white,
  });
  // saucer
  b.cyl({ x, z, w: 2.5, d: 2.5, h: 0.1, by: y, color: C.stoneLight });
}

/** A small bench oscilloscope with a live trace. */
function oscilloscope(b, x, z, ry) {
  const y = TOP;
  b.box({ x, z, w: 3.4, h: 2.4, d: 2.0, by: y, ry, color: 0xd9cdb8 });
  b.box({ x, z, w: 3.46, h: 0.3, d: 2.06, by: y + 2.1, ry, color: C.metal });
  // screen, facing the campus
  const fx = x - Math.cos(ry) * 1.02;
  const fz = z + Math.sin(ry) * 1.02;
  b.box({ x: fx, z: fz, w: 0.12, h: 1.4, d: 1.9, by: y + 0.7, ry, color: 0x1d2a26 });
  b.box({ x: fx - 0.08, z: fz, w: 0.06, h: 0.09, d: 1.5, by: y + 1.3, ry, color: 0x7ee0a1 });
  b.box({ x: fx - 0.08, z: fz - 0.45, w: 0.06, h: 0.5, d: 0.1, by: y + 1.05, ry, color: 0x7ee0a1 });
  b.box({ x: fx - 0.08, z: fz + 0.45, w: 0.06, h: 0.5, d: 0.1, by: y + 1.05, ry, color: 0x7ee0a1 });
  // knobs
  for (let i = 0; i < 3; i++) {
    b.cyl({
      x: x + 1.2, z: z - 0.6 + i * 0.6,
      w: 0.4, d: 0.4, h: 0.22, by: y + 2.4, ry,
      color: i === 1 ? C.mustard : C.metalDark,
    });
  }
  // feet
  b.box({ x: x - 1.3, z, w: 0.3, h: 0.22, d: 1.8, by: y - 0.02, ry, color: C.metalDark });
}

/** The AUB notebook, spiral bound, with a pen resting on it. */
function notebook(b, x, z, ry) {
  const y = TOP;
  b.box({ x, z, w: 3.0, h: 0.16, d: 4.0, by: y, ry, color: 0xf0e7d6 });
  b.box({ x, z, w: 3.1, h: 0.14, d: 4.1, by: y, ry, color: 0x7b2e35 });
  b.box({ x, z, w: 2.9, h: 0.1, d: 3.9, by: y + 0.14, ry, color: 0xfaf3e6 });
  // spiral
  for (let i = 0; i < 7; i++) {
    b.cyl({
      x: x - Math.cos(ry) * 1.5,
      z: z + Math.sin(ry) * 1.5 - 1.6 + i * 0.55,
      w: 0.22, d: 0.22, h: 0.34,
      by: y + 0.05,
      rx: Math.PI / 2, ry,
      color: C.metal,
    });
  }
  // a few lines of writing
  for (let i = 0; i < 4; i++) {
    b.box({
      x: x + 0.1, z: z - 1.0 + i * 0.62,
      w: 1.9 - i * 0.2, h: 0.03, d: 0.07,
      by: y + 0.24, ry,
      color: 0x8b98a8,
    });
  }
}

function pencil(b, x, z, ry) {
  const y = TOP;
  b.cyl({ x, z, w: 0.22, d: 0.22, h: 3.2, by: y + 0.11, rx: Math.PI / 2, rz: -ry, sides: 6, color: C.mustard });
  b.cone({ x: x + Math.sin(ry) * 1.7, z: z + Math.cos(ry) * 1.7, w: 0.22, d: 0.22, h: 0.35, y: y + 0.11, rx: Math.PI / 2, rz: -ry, color: 0xe8d6b8 });
}
