/**
 * The glowing pad in front of each building's door.
 *
 * Walking onto one opens that section. Leaving has hysteresis - you have to
 * step well clear before it can fire again - so standing on the edge of a pad
 * never flickers the panel open and shut.
 */

import * as THREE from 'three';
import { C } from './palette.js';

const RADIUS = 2.0;
const RELEASE = RADIUS * 1.45;

export function createPads(byId, { reducedMotion = false } = {}) {
  const group = new THREE.Group();
  group.name = 'pads';
  const pads = [];

  for (const info of byId.values()) {
    const discMat = new THREE.MeshBasicMaterial({
      color: C.pad,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
    });
    const ringMat = new THREE.MeshBasicMaterial({
      color: C.pad,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
    });

    const disc = new THREE.Mesh(new THREE.CircleGeometry(RADIUS, 40), discMat);
    const ring = new THREE.Mesh(new THREE.RingGeometry(RADIUS * 0.88, RADIUS, 40), ringMat);
    disc.rotation.x = -Math.PI / 2;
    ring.rotation.x = -Math.PI / 2;
    disc.position.set(info.pad.x, 0.07, info.pad.z);
    ring.position.set(info.pad.x, 0.075, info.pad.z);
    disc.renderOrder = 2;
    ring.renderOrder = 3;
    group.add(disc, ring);

    pads.push({ id: info.id, pos: info.pad, disc, ring, discMat, ringMat, inside: false });
  }

  let active = null;

  return {
    group,

    /** @returns {string|null} the id to open, if the player just stepped on. */
    test(playerPos) {
      let entered = null;
      for (const p of pads) {
        const d = Math.hypot(playerPos.x - p.pos.x, playerPos.z - p.pos.z);
        if (!p.inside && d < RADIUS) {
          p.inside = true;
          entered = p.id;
        } else if (p.inside && d > RELEASE) {
          p.inside = false;
        }
      }
      return entered;
    },

    /** Let the pad under an already-open section stay lit. */
    setActive(id) {
      active = id;
    },

    /** Stop a pad re-firing the moment a section is closed while standing on it. */
    suppress(id) {
      const p = pads.find((x) => x.id === id);
      if (p) p.inside = true;
    },

    tick(elapsed, playerPos) {
      for (const p of pads) {
        const d = Math.hypot(playerPos.x - p.pos.x, playerPos.z - p.pos.z);
        const near = THREE.MathUtils.clamp(1 - (d - RADIUS) / 6, 0, 1);
        const beat = reducedMotion ? 0.5 : (Math.sin(elapsed * 2.1 + p.pos.x) + 1) / 2;
        const lit = p.id === active ? 1 : 0;

        p.discMat.opacity = 0.12 + near * 0.16 + beat * 0.05 + lit * 0.12;
        p.ringMat.opacity = 0.42 + near * 0.3 + beat * 0.16 + lit * 0.2;
        const s = 1 + beat * 0.055 + near * 0.03;
        p.ring.scale.set(s, s, 1);
      }
    },

    dispose() {
      for (const p of pads) {
        p.disc.geometry.dispose();
        p.ring.geometry.dispose();
        p.discMat.dispose();
        p.ringMat.dispose();
      }
    },
  };
}
