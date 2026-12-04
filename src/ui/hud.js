/** Brand, language toggle, "classic view", and the walking hint. */

import { t, getLang, toggleLang } from '../i18n.js';
import { monogramSVG } from './monogram.js';
import { esc } from './dom.js';

const MOON = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>';
const SUN = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></g></svg>';

export function createHUD(root, content, { onExit, onNight, night: startNight = false } = {}) {
  const brand = document.createElement('div');
  brand.className = 'hud-brand';
  brand.innerHTML = `
    ${monogramSVG({ size: 36, stroke: 7 })}
    <span class="hud-brand__text">
      <span class="hud-brand__name">${esc(content.meta.name)}</span>
      <span class="hud-brand__sub" data-world-name></span>
    </span>`;

  const controls = document.createElement('div');
  controls.className = 'hud-controls';
  controls.innerHTML = `
    <button class="hud-btn hud-btn--icon" data-night aria-pressed="false"></button>
    <button class="hud-btn hud-btn--lang" data-lang></button>
    <button class="hud-btn" data-classic></button>`;

  const hint = document.createElement('p');
  hint.className = 'hud-hint';

  root.append(brand, controls, hint);

  const langBtn = controls.querySelector('[data-lang]');
  const classicBtn = controls.querySelector('[data-classic]');

  const nightBtn = controls.querySelector('[data-night]');
  let night = startNight;
  nightBtn.setAttribute('aria-pressed', String(night));
  nightBtn.addEventListener('click', () => {
    night = !night;
    nightBtn.setAttribute('aria-pressed', String(night));
    onNight?.(night);
    render();
  });

  langBtn.addEventListener('click', toggleLang);
  classicBtn.addEventListener('click', () => onExit?.());

  let hintTimer = null;

  function render() {
    brand.querySelector('[data-world-name]').textContent = t(content.meta.worldName);
    const cur = getLang().toUpperCase();
    const other = getLang() === 'en' ? 'FR' : 'EN';
    langBtn.innerHTML = `<b>${cur}</b><span>/</span>${other}`;
    langBtn.title = t(content.ui.langLabel);
    classicBtn.textContent = t(content.ui.classicView);
    const label = t(night ? content.ui.dayMode : content.ui.nightMode);
    nightBtn.innerHTML = night ? SUN : MOON;
    nightBtn.title = label;
    nightBtn.setAttribute('aria-label', label);
    hint.textContent = t(content.ui.hint);
  }

  render();

  return {
    refresh: render,

    /** Fade the hint out once the visitor has clearly got the idea. */
    dismissHint(delay = 0) {
      if (hintTimer) return;
      hintTimer = setTimeout(() => hint.classList.add('is-faded'), delay);
    },
  };
}
