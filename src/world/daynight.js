/**
 * Day and night. Night swaps the golden-hour sun for a cool moon, turns the
 * sky violet, lights the campus lamps (real point lights plus bright bulbs the
 * film pass blooms) and scatters a few stars. Everything blends over about a
 * second and a half, so the switch reads as dusk falling, not a cut.
 */

import * as THREE from 'three';
import { LAMP_SPOTS } from './campus.js';

const DAY = {
  bg: new THREE.Color(0xf3e3c6),
  hemiSky: new THREE.Color(0xffe9c9),
  hemiGround: new THREE.Color(0xc9a07a),
  hemi: 0.78,
  sunColor: new THREE.Color(0xffd9a0),
  sun: 1.55,
  fill: 0.38,
  warmth: 1.0,
  vignette: 0.36,
};

const NIGHT = {
  bg: new THREE.Color(0x2b2540),
  hemiSky: new THREE.Color(0x7d86b8),
  hemiGround: new THREE.Color(0x3a2c3c),
  hemi: 0.42,
  sunColor: new THREE.Color(0xaec4ff),
  sun: 0.55,
  fill: 0.08,
  warmth: 0.25,
  vignette: 0.55,
};

export function createDayNight(stage, { reducedMotion = false } = {}) {
  const { scene, hemi, sun, fill, film } = stage;
  const group = new THREE.Group();
  group.name = 'night-lights';
  scene.add(group);

  // lamp heads, matching the lamp posts in campus.js
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const bulbGeo = new THREE.SphereGeometry(0.24, 12, 8);
  const lights = [];
  const bulbs = [];
  for (const [x, lz] of LAMP_SPOTS) {
    const z = lz + 0.42;
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.set(x, 3.0, z);
    group.add(bulb);
    bulbs.push(bulb);
    const light = new THREE.PointLight(0xffb45e, 0, 9, 2);
    light.position.set(x, 2.7, z);
    group.add(light);
    lights.push(light);
  }

  // a soft glow over the fountain and in College Hall's door
  for (const [x, y, z] of [[0, 2.2, 0], [0, 2.4, -7.5]]) {
    const light = new THREE.PointLight(0xffc98a, 0, 8, 2);
    light.position.set(x, y, z);
    group.add(light);
    lights.push(light);
  }

  // stars on a dome above the desk
  const starGeo = new THREE.BufferGeometry();
  const pts = [];
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 260; i++) {
    const th = rnd() * Math.PI * 2;
    const ph = rnd() * 1.1;
    const rad = 160;
    pts.push(Math.sin(ph) * Math.cos(th) * rad, 40 + Math.cos(ph) * rad * 0.6, Math.sin(ph) * Math.sin(th) * rad);
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xfff3dc,
    size: 1.4,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    fog: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  group.add(stars);

  let target = 0; // 0 day, 1 night
  let n = 0;
  const bulbHot = new THREE.Color().setRGB(5.0, 3.4, 1.7); // above 1: the film pass blooms it

  function apply() {
    const k = n * n * (3 - 2 * n); // smoothstep
    scene.background.copy(DAY.bg).lerp(NIGHT.bg, k);
    scene.fog?.color.copy(scene.background);
    hemi.color.copy(DAY.hemiSky).lerp(NIGHT.hemiSky, k);
    hemi.groundColor.copy(DAY.hemiGround).lerp(NIGHT.hemiGround, k);
    hemi.intensity = THREE.MathUtils.lerp(DAY.hemi, NIGHT.hemi, k);
    sun.color.copy(DAY.sunColor).lerp(NIGHT.sunColor, k);
    sun.intensity = THREE.MathUtils.lerp(DAY.sun, NIGHT.sun, k);
    fill.intensity = THREE.MathUtils.lerp(DAY.fill, NIGHT.fill, k);
    film.material.uniforms.uWarmth.value = THREE.MathUtils.lerp(DAY.warmth, NIGHT.warmth, k);
    film.material.uniforms.uVignette.value = THREE.MathUtils.lerp(DAY.vignette, NIGHT.vignette, k);
    const lampK = THREE.MathUtils.clamp((k - 0.35) / 0.65, 0, 1);
    for (const l of lights) l.intensity = 26 * lampK;
    bulbMat.color.setRGB(0.25, 0.22, 0.18).lerp(bulbHot, lampK);
    starMat.opacity = lampK;
    // by day the bulbs hide, so the lamps keep their own gold heads
    for (const b of bulbs) b.visible = lampK > 0.01;
    stars.visible = lampK > 0.01;
  }

  return {
    get night() {
      return target === 1;
    },
    /** @param {boolean} night @param {boolean} [now] skip the dusk fade */
    set(night, now = false) {
      target = night ? 1 : 0;
      if (reducedMotion || now) {
        n = target;
        apply();
      }
    },
    tick(elapsed, dt) {
      if (n === target) return;
      n = target > n ? Math.min(n + dt / 1.5, 1) : Math.max(n - dt / 1.5, 0);
      apply();
    },
    dispose() {
      bulbGeo.dispose();
      bulbMat.dispose();
      starGeo.dispose();
      starMat.dispose();
    },
  };
}
