/**
 * Input: WASD / arrow keys for walking, and clicking a building to open its
 * section. Reports an axis rather than moving anything itself.
 */

import * as THREE from 'three';

const LEFT = new Set(['KeyA', 'ArrowLeft']);
const RIGHT = new Set(['KeyD', 'ArrowRight']);
const FORWARD = new Set(['KeyW', 'ArrowUp']);
const BACK = new Set(['KeyS', 'ArrowDown']);
const ALL = new Set([...LEFT, ...RIGHT, ...FORWARD, ...BACK]);

export function createControls({
  canvas,
  camera,
  pickables,
  onPick,
  onProp,
  onOrbit,
  onZoom,
  onEscape,
  isActive = () => true,
}) {
  const held = new Set();
  const axis = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pressedAt = null;

  const typing = (e) => {
    const el = e.target;
    return el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
  };

  function onKeyDown(e) {
    // While the classic view is up the world must not swallow the arrow keys,
    // or the page stops scrolling.
    if (!isActive() || typing(e)) return;
    if (e.code === 'Escape') {
      onEscape?.();
      return;
    }
    if (!ALL.has(e.code)) return;
    // arrow keys would otherwise scroll the page behind the canvas
    e.preventDefault();
    held.add(e.code);
  }

  function onKeyUp(e) {
    held.delete(e.code);
  }

  // Alt-tabbing away while holding a key would otherwise leave you walking.
  function onBlur() {
    held.clear();
  }

  function setPointer(e) {
    const r = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  }

  function hit() {
    raycaster.setFromCamera(pointer, camera);
    const found = raycaster.intersectObjects(pickables, false);
    if (!found.length) return null;
    const o = found[0].object;
    if (o.userData.sectionId) return { section: o.userData.sectionId };
    if (o.userData.propId) return { prop: o.userData.propId, point: found[0].point };
    return null;
  }

  let dragging = false;
  let last = null;

  function onPointerDown(e) {
    if (e.button !== 0 || !isActive()) return;
    pressedAt = { x: e.clientX, y: e.clientY };
    last = { x: e.clientX, y: e.clientY };
    dragging = false;
    canvas.setPointerCapture?.(e.pointerId);
  }

  function onPointerUp(e) {
    if (e.button !== 0 || !pressedAt) return;
    const moved = Math.hypot(e.clientX - pressedAt.x, e.clientY - pressedAt.y);
    pressedAt = null;
    last = null;
    canvas.releasePointerCapture?.(e.pointerId);
    if (dragging || moved > 6) {
      dragging = false;
      canvas.style.cursor = '';
      return; // a drag, not a click
    }
    setPointer(e);
    const h = hit();
    if (h?.section) onPick?.(h.section);
    else if (h?.prop) onProp?.(h.prop, h.point);
  }

  function onPointerMove(e) {
    if (!isActive()) return;
    if (pressedAt && last) {
      const dx = e.clientX - last.x;
      const dy = e.clientY - last.y;
      last = { x: e.clientX, y: e.clientY };
      if (!dragging && Math.hypot(e.clientX - pressedAt.x, e.clientY - pressedAt.y) > 6) dragging = true;
      if (dragging) {
        canvas.style.cursor = 'grabbing';
        onOrbit?.(dx, dy);
      }
      return;
    }
    setPointer(e);
    canvas.style.cursor = hit() ? 'pointer' : 'grab';
  }

  function onWheel(e) {
    if (!isActive()) return;
    e.preventDefault();
    onZoom?.(e.deltaY);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('wheel', onWheel, { passive: false });

  return {
    /** @returns {THREE.Vector2} x = strafe, y = forward, each in -1..1 */
    axis() {
      let x = 0;
      let y = 0;
      for (const code of held) {
        if (LEFT.has(code)) x -= 1;
        else if (RIGHT.has(code)) x += 1;
        else if (FORWARD.has(code)) y += 1;
        else if (BACK.has(code)) y -= 1;
      }
      axis.set(x, y);
      if (axis.lengthSq() > 1) axis.normalize();
      return axis;
    },

    get walking() {
      return held.size > 0;
    },

    clear() {
      held.clear();
    },

    dispose() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('wheel', onWheel);
    },
  };
}
