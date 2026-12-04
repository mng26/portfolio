/**
 * Lumi's speech bubble. Plain HTML tracking a point in the 3D scene, which
 * keeps the type crisp and selectable instead of painting it into the canvas.
 */

import { esc } from './dom.js';

export function createSpeech(root, who) {
  const node = document.createElement('div');
  node.className = 'bubble';
  node.setAttribute('role', 'status');
  node.innerHTML = `<span class="bubble__who"></span><span class="bubble__text"></span>`;
  root.appendChild(node);

  const elWho = node.querySelector('.bubble__who');
  const elText = node.querySelector('.bubble__text');
  elWho.textContent = who;

  let timer = null;
  let showing = false;

  return {
    node,

    say(text, ms = 5200) {
      if (!text) return;
      clearTimeout(timer);
      elText.innerHTML = esc(text);
      showing = true;
      node.classList.add('is-on');
      timer = setTimeout(() => {
        showing = false;
        node.classList.remove('is-on');
      }, ms);
    },

    hide() {
      clearTimeout(timer);
      showing = false;
      node.classList.remove('is-on');
    },

    /** Follow a world-space point. Called every frame while the bubble is up. */
    update(camera, worldPos, canvas) {
      if (!showing) return;
      const v = worldPos.clone().project(camera);
      if (v.z > 1) {
        node.style.opacity = '0';
        return;
      }
      node.style.opacity = '';
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const x = Math.min(Math.max((v.x * 0.5 + 0.5) * w, 150), w - 150);
      const y = Math.min(Math.max((-v.y * 0.5 + 0.5) * h, 90), h - 120);
      node.style.left = `${x}px`;
      node.style.top = `${y}px`;
    },
  };
}
