/** The loading screen: monogram, progress bar, one line of text. */

import { monogramSVG } from './monogram.js';

const el = {
  root: null,
  bar: null,
  label: null,
  mark: null,
};

let value = 0;
let startedAt = 0;
// Long enough for the monogram to finish drawing itself - the intro moment.
const MIN_SHOW_MS = 1400;

export function initLoader(labelText = '') {
  startedAt = performance.now();
  el.root = document.getElementById('loader');
  el.bar = document.getElementById('loader-bar');
  el.label = document.getElementById('loader-label');
  el.mark = document.getElementById('loader-mark');
  if (el.mark && !el.mark.firstChild) {
    el.mark.innerHTML = monogramSVG({ size: 96 });
  }
  if (labelText) setLabel(labelText);
  return el.root;
}

export function setLabel(text) {
  if (el.label) el.label.textContent = text;
}

/** Progress never goes backwards, so independent loaders can't fight. */
export function setProgress(next) {
  value = Math.max(value, Math.min(1, next));
  if (el.bar) el.bar.style.width = `${(value * 100).toFixed(1)}%`;
}

export async function hideLoader({ delay = 220 } = {}) {
  setProgress(1);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const left = reduce ? 0 : MIN_SHOW_MS - (performance.now() - startedAt);
  await wait(Math.max(delay, left));
  el.root?.classList.add('is-gone');
  await wait(650);
  if (el.root) el.root.hidden = true;
}

function wait(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
