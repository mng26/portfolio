/**
 * Loads src/content.json once and hands the same object to every view, so the
 * 3D world and the classic page can never drift apart.
 *
 * `new URL(..., import.meta.url)` keeps this working in three situations:
 *   - unbuilt, served as plain static files
 *   - the Vite dev server
 *   - a Vite build (Vite rewrites the URL and emits the JSON as an asset)
 */

let cache = null;

export async function loadContent() {
  if (cache) return cache;
  const url = new URL('./content.json', import.meta.url);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load content.json (${res.status})`);
  cache = await res.json();
  return cache;
}

export function getContent() {
  if (!cache) throw new Error('loadContent() must finish before getContent()');
  return cache;
}

/** Section ids, in the order they appear in the nav bar and on the classic page. */
export const SECTION_ORDER = [
  'clocktower',
  'lab',
  'studentcenter',
  'library',
  'postoffice',
];

/** Resolve a content-relative asset path ("photos/01.jpg") against the page. */
export function assetURL(path) {
  if (!path) return '';
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:')) return path;
  return new URL(path, document.baseURI).href;
}
