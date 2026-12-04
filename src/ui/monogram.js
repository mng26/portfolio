/**
 * The MG emblem - an original mark for Marita Gereige.
 *
 * A Didone-style M and G - thick stems, hairline joins and serifs, the
 * contrast of a fashion masthead - set inside a fine double ring. The outer
 * ring opens at the top for a small four-point sparkle. Ring and sparkle are
 * rose gold; the letters take the text colour.
 *
 * Letters are filled shapes (no font), so the mark is identical everywhere:
 * loading screen, header, panel, placeholders. favicon.svg, the app icons and
 * the link-preview card carry the same geometry (see BRAND.md).
 */

// Geometry on a 100-unit square. Change it here and in BRAND.md together.
export const EMBLEM = {
  // outer ring r44, open 10 degrees either side of the top for the sparkle
  ring: 'M57.64 6.67 A44 44 0 1 1 42.36 6.67',
  ring2: { r: 40 },
  spark: 'M50 1 Q50.8 5.7 55.5 6.5 Q50.8 7.3 50 12 Q49.2 7.3 44.5 6.5 Q49.2 5.7 50 1Z',
  // M: stems, diagonals, serifs; G: stressed bowl, top beak, crossbar, spur
  letters: [
    'M21.7 34 L22.9 34 L22.9 66 L21.7 66Z',
    'M21.7 34 L26.5 34 L34.6 66 L32.4 66Z',
    'M42.9 34 L44.2 34 L33.9 66 L32.6 66Z',
    'M42.6 34 L46.8 34 L46.8 66 L42.6 66Z',
    'M18.4 34 L24 34 L24 35.1 L18.4 35.1Z',
    'M18.6 64.9 L26 64.9 L26 66 L18.6 66Z',
    'M40 34 L49 34 L49 35.1 L40 35.1Z',
    'M39.8 64.9 L49.4 64.9 L49.4 66 L39.8 66Z',
    'M76.88 62.26 L76 62.94 L75.08 63.57 L74.11 64.13 L73.11 64.62 L72.07 65.04 L71.01 65.38 L69.93 65.65 L68.83 65.84 L67.72 65.96 L66.6 66 L65.48 65.96 L64.37 65.84 L63.27 65.65 L62.19 65.38 L61.13 65.04 L60.09 64.62 L59.09 64.13 L58.12 63.57 L57.2 62.94 L56.32 62.26 L55.49 61.51 L54.71 60.71 L53.99 59.85 L53.34 58.95 L52.74 58 L52.22 57.01 L51.77 55.99 L51.38 54.94 L51.08 53.87 L50.84 52.78 L50.69 51.67 L50.61 50.56 L50.61 49.44 L50.69 48.33 L50.84 47.22 L51.08 46.13 L51.38 45.06 L51.77 44.01 L52.22 42.99 L52.74 42 L53.34 41.05 L53.99 40.15 L54.71 39.29 L55.49 38.49 L56.32 37.74 L57.2 37.06 L58.12 36.43 L59.09 35.87 L60.09 35.38 L61.13 34.96 L62.19 34.62 L63.27 34.35 L64.37 34.16 L65.48 34.04 L66.6 34 L67.72 34.04 L68.83 34.16 L69.93 34.35 L71.01 34.62 L72.07 34.96 L73.11 35.38 L74.11 35.87 L75.08 36.43 L76 37.06 L76.88 37.74 L77.71 38.49 L78.49 39.29 L78.31 40.03 L77.65 39.28 L76.94 38.59 L76.19 37.95 L75.41 37.36 L74.58 36.84 L73.73 36.39 L72.85 36 L71.95 35.68 L71.03 35.43 L70.09 35.25 L69.15 35.14 L68.2 35.1 L67.25 35.14 L66.31 35.25 L65.37 35.43 L64.45 35.68 L63.55 36 L62.67 36.39 L61.82 36.84 L60.99 37.36 L60.21 37.95 L59.46 38.59 L58.75 39.28 L58.09 40.03 L57.48 40.83 L56.93 41.67 L56.42 42.55 L55.98 43.47 L55.59 44.42 L55.27 45.4 L55 46.4 L54.81 47.41 L54.67 48.44 L54.61 49.48 L54.61 50.52 L54.67 51.56 L54.81 52.59 L55 53.6 L55.27 54.6 L55.59 55.58 L55.98 56.53 L56.42 57.45 L56.93 58.33 L57.48 59.17 L58.09 59.97 L58.75 60.72 L59.46 61.41 L60.21 62.05 L60.99 62.64 L61.82 63.16 L62.67 63.61 L63.55 64 L64.45 64.32 L65.37 64.57 L66.31 64.75 L67.25 64.86 L68.2 64.9 L69.15 64.86 L70.09 64.75 L71.03 64.57 L71.95 64.32 L72.85 64 L73.73 63.61 L74.58 63.16 L75.41 62.64 L76.19 62.05 L76.94 61.41Z',
    'M77.09 35.4 L78.89 35.4 L79.09 40.89 L77.29 39.89Z',
    'M71.4 52.6 L82 52.6 L82 53.7 L71.4 53.7Z',
    'M76.68 52.6 L80.88 52.6 L80.88 63.2 L76.68 62.66Z',
  ],
};

/**
 * @param {{size?: number, ring?: boolean}} o
 *   ring: draw the rings and sparkle (off for tiny placeholders)
 * @returns {string} SVG markup. Letters use currentColor; ring and sparkle
 *   use --mg-accent (falls back to the brand rose gold).
 */
export function monogramSVG({ size = 96, ring = true } = {}) {
  // hairlines would vanish at header sizes: a thin outline thickens every part
  const small = size < 48;
  const accent = 'var(--mg-accent, #C98F7E)';
  return `<svg class="monogram" viewBox="0 0 100 100" width="${size}" height="${size}"
     role="img" aria-label="MG emblem" xmlns="http://www.w3.org/2000/svg">
  ${
    ring
      ? `<g fill="none" stroke="${accent}" stroke-linecap="round">
    <path class="mg-ring" d="${EMBLEM.ring}" stroke-width="${small ? 2.6 : 1.6}" pathLength="1" />
    <circle class="mg-ring2" cx="50" cy="50" r="${EMBLEM.ring2.r}" stroke-width="${small ? 1.2 : 0.7}" opacity="0.55" pathLength="1" />
  </g>
  <path class="mg-spark" d="${EMBLEM.spark}" fill="${accent}" />`
      : ''
  }
  <path class="mg-letters" d="${EMBLEM.letters.join(' ')}" fill="currentColor"${
    small ? ' stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"' : ''
  } />
</svg>`;
}

/** Standalone favicon version on its own blush disc. */
export function monogramFavicon() {
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <circle cx="50" cy="50" r="50" fill="#F8EEE8"/>
  <g transform="translate(5 5) scale(0.9)">
    <path d="${EMBLEM.ring}" fill="none" stroke="#C98F7E" stroke-width="3" stroke-linecap="round"/>
    <path d="${EMBLEM.spark}" fill="#C98F7E"/>
    <path d="${EMBLEM.letters.join(' ')}" fill="#3A2A2E" stroke="#3A2A2E" stroke-width="1.4" stroke-linejoin="round"/>
  </g>
</svg>`;
}
