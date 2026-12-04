/**
 * Boot. Decides between the 3D world and the classic one-page view, loads the
 * content, and keeps the loading screen honest.
 */

import { initLang, t, onLangChange } from './i18n.js';
import { loadContent, SECTION_ORDER } from './content.js';
import { initLoader, setLabel, setProgress, hideLoader } from './ui/loader.js';
import { mountClassic, unmountClassic } from './classic/classic.js';

const SMALL_SCREEN = '(max-width: 900px)';
const COARSE = '(pointer: coarse)';

const state = {
  mode: 'classic', // 'world' | 'classic'
  world: null,
  reducedMotion: false,
};

boot();

async function boot() {
  state.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  initLang();
  initLoader();
  setProgress(0.08);

  const content = await loadContent();
  setProgress(0.3);
  setLabel(t(content.ui.loading));
  onLangChange(() => setLabel(t(content.ui.loading)));

  // Fonts matter a lot to how this looks; wait for them, but never hang on them.
  await Promise.race([document.fonts?.ready ?? Promise.resolve(), wait(2500)]);
  setProgress(0.55);

  const reason = classicOnlyReason();
  if (reason) {
    mountClassic({ note: reason, canEnterWorld: false });
    await hideLoader();
    return;
  }

  // Remember which section a shared link pointed at, before the world
  // rewrites the hash on arrival.
  const deepLink = SECTION_ORDER.includes(location.hash.slice(1))
    ? location.hash.slice(1)
    : null;

  // A "#classic" link opens the readable page straight away - handy to share.
  if (location.hash === '#classic') {
    mountClassic({ note: null, canEnterWorld: true, onEnterWorld: () => enterWorld() });
    await hideLoader();
    return;
  }

  await enterWorld({ firstRun: true });
  if (deepLink) state.world?.openSection(deepLink);
}

/** Why we would skip the 3D world: 'mobile', 'nowebgl', or null to go ahead. */
function classicOnlyReason() {
  const small =
    window.matchMedia(SMALL_SCREEN).matches ||
    (window.matchMedia(COARSE).matches && window.innerWidth < 1100);
  if (small) return 'mobile';
  if (!hasWebGL()) return 'nowebgl';
  return null;
}

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

/* --------------------------------------------------------- view switching */

async function enterWorld({ firstRun = false } = {}) {
  const content = await loadContent();

  if (!state.world) {
    try {
      setLabel(t(content.ui.loading));
      const mod = await import('./world/index.js');
      state.world = await mod.createWorld({
        canvas: document.getElementById('scene'),
        uiRoot: document.getElementById('world-ui'),
        content,
        reducedMotion: state.reducedMotion,
        onProgress: (p) => setProgress(0.55 + p * 0.44),
        onExit: showClassic,
      });
      // ?debug exposes the scene graph in the console - handy when tweaking
      // the world, and off for everybody else.
      if (new URLSearchParams(location.search).has('debug')) window.__world = state.world;
    } catch (err) {
      console.error('[world] could not start, falling back to the classic view', err);
      mountClassic({ note: 'nowebgl', canEnterWorld: false });
      await hideLoader();
      return;
    }
  }

  const show = () => {
    state.mode = 'world';
    unmountClassic();
    document.getElementById('world').hidden = false;
    document.body.classList.add('is-world');
    state.world.resume();
  };
  if (firstRun) show();
  else crossFade(show);

  if (firstRun) await hideLoader();
  history.replaceState(null, '', '#world');
}

function showClassic() {
  crossFade(showClassicNow);
}

function showClassicNow() {
  state.mode = 'classic';
  state.world?.pause();
  document.getElementById('world').hidden = true;
  // Only offer the way back in if this screen can actually run the world.
  mountClassic({
    note: null,
    canEnterWorld: !classicOnlyReason(),
    onEnterWorld: () => enterWorld(),
  });
  window.scrollTo({ top: 0, behavior: 'auto' });
  history.replaceState(null, '', '#classic');
}

/* Typing or pasting a hash should take you there from either view, the same
   way it would on a fresh load. replaceState does not fire hashchange, so the
   updates this file and the world make cannot loop back in here. */
window.addEventListener('hashchange', () => {
  const id = location.hash.slice(1);

  if (state.mode === 'world') {
    if (!state.world) return;
    if (id === 'classic') showClassic();
    else if (SECTION_ORDER.includes(id)) state.world.openSection(id);
    else if (id === 'world' || id === '') state.world.closeSection();
    return;
  }

  // In the classic view. Its own anchors (#top, #c-lab) are the browser's
  // business; only a world-bound hash means anything here, and only on a
  // screen that can run the world at all.
  if (id !== 'world' && !SECTION_ORDER.includes(id)) return;
  if (classicOnlyReason()) return;
  enterWorld().then(() => {
    // enterWorld leaves the hash at #world, so settle the section afterwards.
    // A bare #world means the world with nothing open, as it does above.
    if (!state.world) return;
    if (SECTION_ORDER.includes(id)) state.world.openSection(id);
    else state.world.closeSection();
  });
});

/* Switching between desktop and phone widths mid-session: respect the new size. */
window.matchMedia(SMALL_SCREEN).addEventListener('change', (e) => {
  if (e.matches && state.mode === 'world') {
    state.world?.pause();
    document.getElementById('world').hidden = true;
    mountClassic({ note: 'mobile', canEnterWorld: false });
    state.mode = 'classic';
  }
});

/** Swap views with a soft cross-fade where the browser supports it. */
function crossFade(fn) {
  if (!document.startViewTransition || state.reducedMotion) return fn();
  // fn still runs if the fade is cut short (e.g. the scrollbar vanishing
  // resizes the viewport); only the animation is lost, so drop that rejection.
  document.startViewTransition(fn).ready.catch(() => {});
}

function wait(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
