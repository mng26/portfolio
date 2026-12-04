/** The bottom nav bar: one button per building, always available. */

import { t } from '../i18n.js';
import { SECTION_ORDER } from '../content.js';
import { esc } from './dom.js';

export function createNavbar(root, content, { onSelect } = {}) {
  const nav = document.createElement('nav');
  nav.className = 'navbar';
  nav.setAttribute('aria-label', 'Sections');
  root.appendChild(nav);

  function render() {
    nav.innerHTML = SECTION_ORDER.map(
      (id) => `<button class="navbar__btn" data-id="${id}">${esc(
        t(content.sections[id].nav),
      )}</button>`,
    ).join('');
    nav.querySelectorAll('[data-id]').forEach((btn) => {
      btn.addEventListener('click', () => onSelect?.(btn.dataset.id));
    });
    setActive(current);
  }

  let current = null;

  function setActive(id) {
    current = id;
    nav.querySelectorAll('[data-id]').forEach((btn) => {
      const on = btn.dataset.id === id;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-current', on ? 'true' : 'false');
    });
  }

  render();

  return { node: nav, setActive, refresh: render };
}
