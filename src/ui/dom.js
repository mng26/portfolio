/** Tiny shared DOM helpers for the world's HTML layer. */

import { t } from '../i18n.js';
import { assetURL } from '../content.js';
import { monogramSVG } from './monogram.js';

export function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * A photo slot that shows the monogram and a note until the real file exists
 * in public/photos/. Images load lazily and fade in.
 */
export function photoFrame(src, alt, pendingLabel, ratio = '4 / 3') {
  return `
    <div class="shot__frame" style="aspect-ratio:${ratio}">
      <span class="shot__placeholder">
        ${monogramSVG({ size: 30, ring: false, stroke: 8 })}
        ${esc(pendingLabel)}
      </span>
      ${
        src
          ? `<img data-lazy src="${esc(assetURL(src))}" alt="${esc(alt)}"
                  loading="lazy" decoding="async" />`
          : ''
      }
    </div>`;
}

/** Fade in what loads; drop what does not, so the placeholder stays. */
export function wireLazyImages(scope) {
  scope.querySelectorAll('img[data-lazy]').forEach((img) => {
    const done = () => img.classList.add('is-loaded');
    if (img.complete && img.naturalWidth > 0) done();
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', () => img.remove(), { once: true });
  });
}

export { t };
