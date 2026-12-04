/**
 * Renderer, camera and golden-hour lighting.
 *
 * The camera is a long lens looking down at a shallow angle - that is what
 * makes the campus read as a miniature on a desk rather than a place you are
 * standing in.
 */

import * as THREE from 'three';
import { C } from './palette.js';
import { createFilmPass } from './postfx.js';

export const CAMERA = {
  // A long lens from far away: that is what makes a model look like a model.
  fov: 25,
  /** Overview pose: the whole desk in frame. */
  home: { pos: new THREE.Vector3(38, 46, 50), target: new THREE.Vector3(0, 1.2, 0) },
};

export function createStage(canvas, { reducedMotion = false } = {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false, // the render target does the anti-aliasing instead
    alpha: false,
    powerPreference: 'high-performance',
  });
  // Crisp on every screen: retina renders at its native density (capped at 2),
  // and standard screens are supersampled at 1.5x, which with the MSAA target
  // below removes the stair-stepping on roof edges and the clock tower.
  renderer.setPixelRatio(Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0xf6eddf, 1);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf3e3c6);
  scene.fog = new THREE.Fog(0xf3e3c6, 88, 200);

  const camera = new THREE.PerspectiveCamera(CAMERA.fov, 1, 1, 300);
  camera.position.copy(CAMERA.home.pos);
  camera.lookAt(CAMERA.home.target);

  /* --- light ------------------------------------------------------------ */

  // Warm sky, sandy bounce from the desk.
  const hemi = new THREE.HemisphereLight(C.sky, C.bounce, 0.78);
  scene.add(hemi);

  // The sun: low, warm, long shadows. Kept well under 2 so the lawn and the
  // roofs keep their colour instead of blowing out to pale sand.
  const sun = new THREE.DirectionalLight(C.sun, 1.55);
  sun.position.set(-46, 30, 26);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  sun.shadow.camera.near = 10;
  sun.shadow.camera.far = 140;
  sun.shadow.camera.left = -34;
  sun.shadow.camera.right = 34;
  sun.shadow.camera.top = 30;
  sun.shadow.camera.bottom = -26;
  sun.shadow.bias = -0.0012;
  sun.shadow.normalBias = 0.035;
  sun.shadow.radius = 3;
  scene.add(sun);
  scene.add(sun.target);
  sun.target.position.set(0, 0, 0);

  // A soft fill from the opposite side so the shaded faces keep their colour.
  const fill = new THREE.DirectionalLight(0xffc98f, 0.38);
  fill.position.set(38, 18, -30);
  scene.add(fill);

  /* --- offscreen target + film pass -------------------------------------- */

  const target = new THREE.WebGLRenderTarget(1, 1, {
    type: THREE.HalfFloatType,
    samples: renderer.capabilities.isWebGL2 ? 4 : 0,
    depthBuffer: true,
    stencilBuffer: false,
  });
  target.texture.colorSpace = THREE.LinearSRGBColorSpace;
  target.texture.minFilter = THREE.LinearFilter;
  target.texture.magFilter = THREE.LinearFilter;

  const film = createFilmPass({ reducedMotion });
  film.material.uniforms.tDiffuse.value = target.texture;

  /* --- sizing ------------------------------------------------------------ */

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    const dpr = renderer.getPixelRatio();
    renderer.setSize(w, h, false);
    target.setSize(Math.round(w * dpr), Math.round(h * dpr));
    film.setSize(Math.round(w * dpr), Math.round(h * dpr));
    camera.aspect = w / Math.max(h, 1);
    camera.updateProjectionMatrix();
  }

  function render(elapsed) {
    film.update(elapsed);
    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(film.scene, film.camera);
  }

  function dispose() {
    film.dispose();
    target.dispose();
    renderer.dispose();
  }

  return { renderer, scene, camera, sun, hemi, fill, film, resize, render, dispose };
}
