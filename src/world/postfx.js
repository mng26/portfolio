/**
 * The film look, in one fullscreen pass.
 *
 * The scene renders into a half-float target, then this shader grades it:
 * a warm golden-hour tint, lifted shadows, a soft filmic shoulder, a gentle
 * vignette and animated grain. Written by hand rather than pulled from
 * three/addons, so the world needs nothing but the three core module.
 */

import * as THREE from 'three';

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;

  uniform sampler2D tDiffuse;
  uniform vec2  uResolution;
  uniform float uTime;
  uniform float uGrain;
  uniform float uVignette;
  uniform float uWarmth;
  uniform float uTilt;    // tilt-shift blur strength, in pixels at the frame edge
  uniform float uFocusY;  // centre of the sharp band (0 = bottom, 1 = top)
  uniform float uGlow;    // soft highlight bloom

  varying vec2 vUv;

  // Tilt-shift: a sharp horizontal band, blurring toward top and bottom, is
  // what makes a photograph of a real place read as a miniature. Here it does
  // the opposite job - it makes a miniature read as a photograph of one.
  vec3 tiltShift(vec2 uv, out vec3 glow) {
    float off = abs(uv.y - uFocusY);
    float r = uTilt * smoothstep(0.26, 0.62, off);
    vec2 px = 1.0 / uResolution;
    vec3 acc = texture2D(tDiffuse, uv).rgb;
    float w = 1.0;
    glow = vec3(0.0);
    // 16 taps on a golden-angle spiral: smooth bokeh, no visible pattern.
    for (int i = 1; i <= 16; i++) {
      float fi = float(i);
      float a = fi * 2.39996323;
      float rr = sqrt(fi / 16.0);
      vec2 dir = vec2(cos(a), sin(a)) * rr;
      vec3 s = texture2D(tDiffuse, uv + dir * r * px).rgb;
      acc += s;
      w += 1.0;
      // the glow samples a wider ring, independent of focus
      vec3 g = texture2D(tDiffuse, uv + dir * 26.0 * px * (uResolution.y / 1080.0)).rgb;
      glow += max(g - 1.05, 0.0);
    }
    glow /= 16.0;
    return acc / w;
  }

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    vec3 glow;
    vec3 c = tiltShift(vUv, glow);
    c += glow * uGlow * vec3(1.0, 0.86, 0.66);

    // --- golden hour: push the highlights warm, cool the deepest shadows a touch
    float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
    vec3 warm = vec3(1.0 + 0.085 * uWarmth, 1.0, 1.0 - 0.075 * uWarmth);
    c *= mix(vec3(1.0), warm, smoothstep(0.02, 0.75, luma));

    // --- lift the shadows onto warm paper instead of black
    c += vec3(0.020, 0.014, 0.009) * uWarmth * (1.0 - smoothstep(0.0, 0.40, luma));

    // --- filmic shoulder: rolls off gently, maps white to white
    c = c / (c + 0.78) * 1.78;

    // --- a little contrast and saturation, the way a warm film stock behaves
    float g = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c = mix(vec3(g), c, 1.16);
    c = (c - 0.5) * 1.05 + 0.5;

    // --- vignette
    vec2 uv = vUv - 0.5;
    uv.x *= uResolution.x / max(uResolution.y, 1.0);
    float d = length(uv) / 1.1;
    c *= 1.0 - uVignette * smoothstep(0.34, 1.0, d);

    // --- grain, scaled so it stays the same size on any screen
    float n = hash(floor(vUv * uResolution / 1.4) + uTime);
    c += (n - 0.5) * uGrain * (1.25 - 0.6 * luma);

    // --- linear -> sRGB (raw ShaderMaterial, so three does not do this for us)
    c = max(c, vec3(0.0));
    vec3 lo = c * 12.92;
    vec3 hi = 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055;
    gl_FragColor = vec4(mix(lo, hi, step(vec3(0.0031308), c)), 1.0);
  }
`;

export function createFilmPass({ reducedMotion = false } = {}) {
  const material = new THREE.ShaderMaterial({
    uniforms: {
      tDiffuse: { value: null },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uTime: { value: 0 },
      uGrain: { value: reducedMotion ? 0.012 : 0.016 },
      uVignette: { value: 0.36 },
      uWarmth: { value: 1.0 },
      uTilt: { value: 0 },
      uFocusY: { value: 0.42 },
      uGlow: { value: 0.9 },
    },
    vertexShader: VERT,
    fragmentShader: FRAG,
    depthTest: false,
    depthWrite: false,
  });

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  scene.add(quad);

  return {
    material,
    scene,
    camera,
    setSize(w, h) {
      material.uniforms.uResolution.value.set(w, h);
      // blur scales with the frame so it looks the same on any screen
      material.uniforms.uTilt.value = 3.2 * (h / 1080);
    },
    update(elapsed) {
      // Grain steps rather than slides, like real projected film.
      material.uniforms.uTime.value = reducedMotion ? 0 : Math.floor(elapsed * 18);
    },
    dispose() {
      quad.geometry.dispose();
      material.dispose();
    },
  };
}
