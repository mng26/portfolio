/**
 * The side panel: one section of the portfolio at a time, rendered from
 * content.json. Projects open a detail view inside the same panel.
 */

import { t, getLang } from '../i18n.js';
import { esc, photoFrame, wireLazyImages } from './dom.js';

export function createPanel(root, content, { onClose } = {}) {
  const node = document.createElement('aside');
  node.className = 'panel';
  node.hidden = true;
  node.inert = true;
  node.setAttribute('aria-hidden', 'true');
  node.setAttribute('role', 'dialog');
  node.setAttribute('aria-modal', 'false');
  node.innerHTML = `
    <div class="panel__head">
      <div>
        <p class="panel__eyebrow" data-eyebrow></p>
        <h2 class="panel__title" data-title></h2>
        <p class="panel__sub" data-sub></p>
      </div>
      <button class="panel__close" data-close aria-label="Close"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
    </div>
    <div class="panel__body" data-body tabindex="-1"></div>
  `;
  root.appendChild(node);

  const body = node.querySelector('[data-body]');
  const elTitle = node.querySelector('[data-title]');
  const elEyebrow = node.querySelector('[data-eyebrow]');
  const elSub = node.querySelector('[data-sub]');

  node.querySelector('[data-close]').addEventListener('click', () => onClose?.());
  node.querySelector('[data-close]').title = t(content.ui.close);

  let sectionId = null;
  let projectIndex = null;

  function render() {
    if (!sectionId) return;
    const sec = content.sections[sectionId];
    elEyebrow.textContent = t(sec.building);
    elTitle.textContent = t(sec.title);
    elSub.textContent = t(sec.subtitle) || '';
    elSub.hidden = !t(sec.subtitle);
    node.querySelector('[data-close]').title = t(content.ui.close);

    body.innerHTML = projectIndex !== null ? projectDetail() : sectionBody();
    wire();
    body.scrollTop = 0;
  }

  function sectionBody() {
    switch (sectionId) {
      case 'clocktower':
        return about();
      case 'lab':
        return projectList();
      case 'studentcenter':
        return timeline();
      case 'library':
        return education();
      case 'postoffice':
        return contact();
      default:
        return '';
    }
  }

  /* ----------------------------------------------------------- sections */

  function about() {
    const a = content.sections.clocktower;
    return `
      <figure class="p-portrait">
        ${photoFrame(a.photo, t(a.photoCaption), t(content.ui.photoPending), '4 / 5')}
      </figure>
      <p>${esc(t(a.intro))}</p>
      <dl class="p-facts">
        ${a.facts
          .map((f) => `<div><dt>${esc(t(f.label))}</dt><dd>${esc(t(f.value))}</dd></div>`)
          .join('')}
      </dl>
    `;
  }

  function projectList() {
    return `
      <div class="p-list">
        ${content.sections.lab.projects
          .map(
            (p, i) => `
          <button class="p-card" data-project="${i}">
            <span class="p-card__meta">${esc(t(p.org))} · ${esc(t(p.date))}</span>
            <h3>${esc(t(p.title))}</h3>
            <p>${esc(t(p.summary))}</p>
            ${t(p.award) ? `<p class="p-award">★ ${esc(t(p.award))}</p>` : ''}
          </button>`,
          )
          .join('')}
      </div>`;
  }

  function projectDetail() {
    const p = content.sections.lab.projects[projectIndex];
    return `
      <button class="p-back" data-back>← ${esc(t(content.ui.allProjects))}</button>
      <div class="p-detail">
        ${
          p.image
            ? `<figure class="p-portrait">${photoFrame(
                p.image,
                t(p.title),
                t(content.ui.photoPending),
                '16 / 9',
              )}</figure>`
            : ''
        }
        <h3>${esc(t(p.title))}</h3>
        <p class="p-card__meta">${esc(t(p.org))} · ${esc(t(p.date))}</p>
        ${t(p.award) ? `<p class="p-award">★ ${esc(t(p.award))}</p>` : ''}
        <p>${esc(t(p.summary))}</p>
        <p>${esc(t(p.body))}</p>
        ${
          p.tags?.length
            ? `<ul class="p-tags">${p.tags.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`
            : ''
        }
        ${
          p.link
            ? `<a class="p-link" href="${esc(p.link)}" target="_blank" rel="noopener">${esc(
                t(content.ui.code),
              )} ↗</a>`
            : ''
        }
      </div>`;
  }

  function timeline() {
    const present = ['present', "aujourd'hui"];
    return `
      <ol class="p-timeline">
        ${content.sections.studentcenter.roles
          .map((r) => {
            const period = t(r.period);
            const current = present.some((w) => period.toLowerCase().includes(w));
            return `
            <li class="${current ? '' : 'is-past'}">
              ${period ? `<p class="p-period">${esc(period)}</p>` : ''}
              <h3 class="p-role">${esc(t(r.role))}</h3>
              <p class="p-org">${esc(t(r.org))}</p>
              ${t(r.body) ? `<p class="p-note">${esc(t(r.body))}</p>` : ''}
            </li>`;
          })
          .join('')}
      </ol>`;
  }

  function education() {
    return `
      <div class="p-list">
        ${content.sections.library.entries
          .map(
            (e) => `
          <div class="p-card">
            <span class="p-card__meta">${esc(t(e.period))}</span>
            <h3>${esc(t(e.degree))}</h3>
            <p>${esc(t(e.school))}</p>
            ${
              e.details?.length
                ? `<ul class="p-tags" style="flex-direction:column;align-items:flex-start">
                     ${e.details.map((d) => `<li>${esc(t(d))}</li>`).join('')}
                   </ul>`
                : ''
            }
          </div>`,
          )
          .join('')}
      </div>`;
  }

  function contact() {
    const l = content.links;
    return `
      <p class="contact__note" style="font-family:var(--font-display);font-size:1.15rem">
        ${esc(t(content.sections.postoffice.note))}
      </p>
      <ul class="p-contact">
        <li><span>Email</span><a href="mailto:${esc(l.email)}">${esc(l.email)}</a></li>
        <li><span>LinkedIn</span>
          <a href="${esc(l.linkedin)}" target="_blank" rel="noopener">${esc(l.linkedinLabel)}</a></li>
        <li><span>GitHub</span>
          <a href="${esc(l.github)}" target="_blank" rel="noopener">${esc(l.githubLabel)}</a></li>
      </ul>`;
  }

  /* --------------------------------------------------------------- wire */

  function wire() {
    wireLazyImages(body);
    body.querySelectorAll('[data-project]').forEach((btn) => {
      btn.addEventListener('click', () => {
        projectIndex = Number(btn.dataset.project);
        render();
      });
    });
    body.querySelector('[data-back]')?.addEventListener('click', () => {
      projectIndex = null;
      render();
    });
  }

  return {
    node,

    open(id) {
      if (sectionId !== id) projectIndex = null;
      sectionId = id;
      node.hidden = false;
      node.inert = false;
      node.removeAttribute('aria-hidden');
      render();
      // Force a reflow so the slide-in transition has a "from" state to run
      // from. Doing this on a rAF instead would let a queued callback land
      // after a close and silently re-open the panel.
      void node.offsetWidth;
      node.classList.add('is-open');
    },

    close() {
      node.classList.remove('is-open');
      // keep it out of the tab order and off screen readers while it is away
      node.inert = true;
      node.setAttribute('aria-hidden', 'true');
      sectionId = null;
      projectIndex = null;
    },

    refresh() {
      if (sectionId) render();
    },

    get isOpen() {
      return !!sectionId;
    },

    get lang() {
      return getLang();
    },
  };
}
