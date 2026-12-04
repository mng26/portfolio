/**
 * Camera moves. One overview pose, plus a pose per building that swings round
 * to look at its front door - buildings face the plaza, so approaching from
 * the plaza side is the only way to actually see the facade.
 *
 * On top of the pose, the visitor can orbit (drag), tilt and zoom (wheel).
 * In the overview the camera also leans gently toward the character, so
 * walking to the far side of the campus never leaves her out of frame.
 *
 * With prefers-reduced-motion the rig snaps instead of gliding, and there is
 * no arrival move or idle drift.
 */

import * as THREE from 'three';
import { CAMERA } from './scene.js';

const UP = new THREE.Vector3(0, 1, 0);
const FOCUS_DIST = 32;
const PHI_MIN = 0.32; // how close to straight down the camera may tilt
const PHI_MAX = 1.22; // how close to the horizon
const ZOOM_MIN = 0.5;
const ZOOM_MAX = 1.45;
// Close-up poses may pull back this far (about the overview's own zoom-out
// limit), not just ZOOM_MAX times their own short distance.
const MAX_DIST = 110;
const FOLLOW = 0.4; // share of the character's offset the overview follows

export function createCameraRig(camera, { reducedMotion = false } = {}) {
  const pos = CAMERA.home.pos.clone();
  const target = CAMERA.home.target.clone();
  const wantPos = pos.clone();
  const wantTarget = target.clone();

  // Arrival: start high and swung round, then glide down onto the desk.
  if (!reducedMotion) {
    pos.sub(target).applyAxisAngle(UP, -0.55).multiplyScalar(1.55);
    pos.y *= 1.25;
    pos.add(target);
  }

  const baseDir = CAMERA.home.pos.clone().sub(CAMERA.home.target).normalize();
  const _right = new THREE.Vector3();
  const _tmp = new THREE.Vector3();
  const _sph = new THREE.Spherical();

  let panelOpen = false;
  let atHome = true;
  let t = 0;
  let lastInput = -10;
  // user orbit, layered on whatever pose is active
  let yaw = 0;
  let pitch = 0;
  let zoom = 1;
  let baseDist = 1; // the active pose's distance, before zoom
  const follow = new THREE.Vector3();

  function commit(p, tg) {
    wantPos.copy(p);
    wantTarget.copy(tg);
  }

  function resetOrbit() {
    yaw = 0;
    pitch = 0;
    zoom = 1;
  }

  /**
   * Slide the whole framing left when the panel covers the right side.
   * _tmp points from the target back to the camera, so screen-right is
   * up x _tmp - the other way round would shove the subject under the panel.
   */
  function panelOffset(p, tg, out) {
    if (!panelOpen) return out.set(0, 0, 0);
    _tmp.copy(p).sub(tg);
    _right.crossVectors(UP, _tmp).normalize();
    return out.copy(_right).multiplyScalar(_tmp.length() * 0.16);
  }

  const _off = new THREE.Vector3();
  const _p = new THREE.Vector3();
  const _t = new THREE.Vector3();

  return {
    home() {
      atHome = true;
      resetOrbit();
      commit(CAMERA.home.pos, CAMERA.home.target);
    },

    /** @param {{position: THREE.Vector3}} info a row from the building registry */
    focus(info) {
      atHome = false;
      resetOrbit();
      const p = info.position;
      // Lean the view a little toward the plaza to catch the facade - but only
      // a little, or the fountain fills the lens.
      const toPlaza = new THREE.Vector3(-p.x, 0, -p.z).normalize();
      const flatBase = new THREE.Vector3(baseDir.x, 0, baseDir.z).normalize();
      const flat = flatBase.multiplyScalar(0.7).addScaledVector(toPlaza, 0.3);
      if (flat.lengthSq() < 0.02) flat.copy(flatBase);
      flat.normalize();

      // Blend on the horizontal plane only, then add elevation.
      const dir = new THREE.Vector3(flat.x, 0.62, flat.z).normalize();

      const dist = info.focusDist ?? FOCUS_DIST;
      _t.set(p.x, info.focusY ?? 3.4, p.z).addScaledVector(toPlaza, 1.0);
      _p.copy(_t).addScaledVector(dir, dist);
      commit(_p, _t);
    },

    setPanelOpen(open) {
      panelOpen = open;
    },

    /** Drag in pixels: x turns round the target, y tilts. */
    orbit(dx, dy) {
      yaw -= dx * 0.0035;
      pitch -= dy * 0.003;
      lastInput = t;
    },

    /** Wheel delta: positive pulls back. */
    zoomBy(delta) {
      const max = Math.max(ZOOM_MAX, MAX_DIST / baseDist);
      zoom = THREE.MathUtils.clamp(zoom * Math.exp(delta * 0.0012), ZOOM_MIN, max);
      lastInput = t;
    },

    /** Called every frame with the character's position, for the overview to lean toward. */
    follow(p) {
      follow.set(p.x * FOLLOW, 0, p.z * FOLLOW);
    },

    /** Something the visitor did (walking counts) - holds the idle drift off. */
    poke() {
      lastInput = t;
    },

    tick(dt) {
      t += dt;
      panelOffset(wantPos, wantTarget, _off);
      _p.copy(wantPos).add(_off);
      _t.copy(wantTarget).add(_off);
      if (atHome) {
        _p.add(follow);
        _t.add(follow);
      }

      // The visitor's orbit, as spherical offsets on the active pose.
      _sph.setFromVector3(_tmp.copy(_p).sub(_t));
      _sph.theta += yaw;
      const phi = THREE.MathUtils.clamp(_sph.phi + pitch, PHI_MIN, PHI_MAX);
      pitch = phi - (_sph.phi); // keep the stored tilt inside the limits
      _sph.phi = phi;
      baseDist = _sph.radius;
      _sph.radius *= zoom;

      // A slow drift, only once the visitor has left the controls alone.
      if (!reducedMotion && !panelOpen && t - lastInput > 6) {
        _sph.theta += Math.sin(t * 0.11) * 0.04 * Math.min((t - lastInput - 6) / 4, 1);
      }
      _p.setFromSpherical(_sph).add(_t);

      if (reducedMotion) {
        pos.copy(_p);
        target.copy(_t);
      } else {
        // Gentle on arrival, quicker while the visitor is steering.
        const rate = t < 3 ? 1.2 + t * 0.55 : t - lastInput < 0.4 ? 7 : 3.2;
        const k = 1 - Math.exp(-rate * dt);
        pos.lerp(_p, k);
        target.lerp(_t, k);
      }

      camera.position.copy(pos);
      camera.lookAt(target);
    },

    get settled() {
      return pos.distanceToSquared(wantPos) < 0.04;
    },
  };
}
