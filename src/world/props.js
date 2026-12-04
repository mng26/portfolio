/**
 * Clickable things that are not buildings: the props on the desk, the
 * fountain, the AUB gate and the campus shuttle. Each gets an invisible hit
 * volume (the merged desk mesh cannot tell its parts apart), and a click
 * answers with a gold ripple where you clicked, plus a little extra for some.
 */

import * as THREE from 'three';
import { LAYOUT } from './palette.js';
import { GATE } from './aubgate.js';

const TOP = LAYOUT.deskY;

// [id, x, y, z, radius] - positions match desk.js, fountain.js and aubgate.js
const SPOTS = [
  ['camera', -22.0, TOP + 1.2, 13.0, 2.4],
  ['pi', 20.0, TOP + 0.6, 13.0, 2.4],
  ['books', -20.0, TOP + 1.2, -12.0, 2.8],
  ['coffee', 15.0, TOP + 0.9, -15.5, 1.8],
  ['scope', 22.5, TOP + 1.4, -4.0, 2.4],
  ['notebook', -21.5, TOP + 0.4, 4.5, 2.6],
  ['fountain', 0, 1.2, 0, 2.6],
  ['gate', GATE.x, 3.0, GATE.z, 3.2],
];

export function createProps({ bus, uiRoot, reducedMotion = false }) {
  const group = new THREE.Group();
  group.name = 'props';
  const meshes = [];
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const ball = new THREE.SphereGeometry(1, 10, 8);

  for (const [id, x, y, z, r] of SPOTS) {
    const m = new THREE.Mesh(ball, hitMat);
    m.position.set(x, y, z);
    m.scale.setScalar(r);
    m.userData.propId = id;
    group.add(m);
    meshes.push(m);
  }

  // the shuttle carries its own hit volume around the ring
  const busHit = new THREE.Mesh(ball, hitMat);
  busHit.scale.set(2.6, 1.6, 2.6);
  busHit.position.y = 1.2;
  busHit.userData.propId = 'bus';
  bus.add(busHit);
  meshes.push(busHit);

  /* --- ripples ----------------------------------------------------------- */

  const ringGeo = new THREE.RingGeometry(0.82, 1, 48);
  ringGeo.rotateX(-Math.PI / 2);
  const ripples = [];

  function ripple(point) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffc46b,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(ringGeo, mat);
    m.position.copy(point);
    m.position.y += 0.05;
    m.renderOrder = 10;
    group.add(m);
    ripples.push({ m, age: 0 });
  }

  /* --- the camera's flash ------------------------------------------------ */

  const flash = document.createElement('div');
  flash.className = 'world-flash';
  flash.setAttribute('aria-hidden', 'true');
  uiRoot.appendChild(flash);

  function doFlash() {
    if (reducedMotion) return;
    flash.classList.remove('is-on');
    void flash.offsetWidth; // restart the animation
    flash.classList.add('is-on');
  }

  return {
    group,
    meshes,

    react(id, point) {
      ripple(point);
      if (id === 'camera') doFlash();
      if (id === 'bus') bus.userData.hop?.();
    },

    tick(elapsed, dt) {
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.age += dt;
        const k = r.age / 0.9;
        r.m.scale.setScalar(0.4 + k * 3.2);
        r.m.material.opacity = 0.9 * (1 - k);
        if (k >= 1) {
          group.remove(r.m);
          r.m.material.dispose();
          ripples.splice(i, 1);
        }
      }
    },

    dispose() {
      flash.remove();
      ball.dispose();
      ringGeo.dispose();
      hitMat.dispose();
    },
  };
}
