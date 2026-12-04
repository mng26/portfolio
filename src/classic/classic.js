/**
 * Classic view: the whole portfolio as one scrollable page.
 *
 * Rendered from the same content.json the 3D world uses, so there is only ever
 * one copy of the text. Re-renders in place when the language changes.
 */

import { t, getLang, toggleLang, onLangChange } from '../i18n.js';
import { getContent, SECTION_ORDER, assetURL } from '../content.js';
import { monogramSVG } from '../ui/monogram.js';
import { skillIcon } from './skillIcons.js';

const root = () => document.getElementById('classic');

let mounted = false;
let opts = {};

/**
 * @param {{ note?: 'mobile'|'nowebgl'|null, canEnterWorld?: boolean,
 *           onEnterWorld?: () => void }} options
 */
export function mountClassic(options = {}) {
  opts = { note: null, canEnterWorld: false, onEnterWorld: null, ...options };
  const node = root();
  node.hidden = false;
  document.body.classList.remove('is-world');
  render();
  if (!mounted) {
    mounted = true;
    onLangChange(() => {
      if (!root().hidden) render();
    });
  }
}

export function unmountClassic() {
  root().hidden = true;
}

export function isClassicVisible() {
  return !root().hidden;
}

/* ------------------------------------------------------------------ render */

function render() {
  const c = getContent();
  const ui = c.ui;
  const s = c.sections;
  const keepScroll = window.scrollY;

  const node = root();
  node.innerHTML = `
    <div class="wrap">
      ${topbar(c)}
      ${hero(c)}
      ${section(1, s.clocktower, about(c))}
      ${section(2, s.lab, projects(c))}
      ${section(3, s.studentcenter, timeline(c))}
      ${section(4, s.library, education(c))}
      ${skillsSection(c)}
      ${section(6, s.postoffice, contact(c))}
      <footer class="footer">
        <span>${esc(t(ui.footer))}</span>
        ${monogramSVG({ size: 30, stroke: 7 })}
      </footer>
    </div>
  `;

  document.title = `${c.meta.name} · ${t(c.sections.clocktower.subtitle)}`;
  wire();
  window.scrollTo({ top: keepScroll, behavior: 'auto' });
}

function topbar(c) {
  const ui = c.ui;
  const other = getLang() === 'en' ? 'FR' : 'EN';
  const current = getLang().toUpperCase();
  // section links, in page order; Skills sits between Lens and Contact
  const links = SECTION_ORDER.flatMap((id) => {
    const link = { id: `c-${id}`, label: t(c.sections[id].nav || c.sections[id].title) };
    return id === 'postoffice' ? [{ id: 'c-skills', label: t(ui.skillsTitle) }, link] : [link];
  });
  return `
    <header class="topbar" data-topbar>
      <div class="topbar__pill">
        <a class="topbar__brand" href="#top" aria-label="${esc(c.meta.name)}">
          ${monogramSVG({ size: 38 })}
          <span class="topbar__name">${esc(c.meta.name)}</span>
        </a>
        <nav class="topbar__nav" aria-label="Sections">
          ${links.map((l) => `<a href="#${l.id}" data-spy="${l.id}">${esc(l.label)}</a>`).join('')}
        </nav>
        <div class="topbar__actions">
          <button class="btn btn--icon btn--ghost" data-action="theme" aria-pressed="${isDark()}"
                  title="${esc(t(isDark() ? ui.lightTheme : ui.darkTheme))}"
                  aria-label="${esc(t(isDark() ? ui.lightTheme : ui.darkTheme))}">${isDark() ? ICON.sun : ICON.moon}</button>
          <button class="btn btn--lang btn--ghost" data-action="lang"
                  title="${esc(t(ui.langLabel))}">
            <b>${current}</b><span>/</span>${other}
          </button>
          ${
            opts.canEnterWorld
              ? `<button class="btn btn--rose" data-action="world">${esc(t(ui.worldView))}</button>`
              : ''
          }
        </div>
      </div>
    </header>
  `;
}

function hero(c) {
  const ui = c.ui;
  const about = c.sections.clocktower;
  const note =
    opts.note === 'mobile'
      ? t(ui.mobileNote)
      : opts.note === 'nowebgl'
        ? t(ui.noWebglNote)
        : '';
  return `
    <section class="hero" id="top">
      ${circuitSVG()}
      <p class="eyebrow">${esc(t(c.meta.location))}</p>
      <h1 class="hero__name" aria-label="${esc(c.meta.name)}">${splitLetters(c.meta.name)}</h1>
      <p class="hero__roles">${esc(t(ui.heroLead))}
        <span class="rotator" data-rotator>${esc(t(ui.heroRoles)[0])}</span></p>
      <p class="hero__tagline">${esc(t(c.meta.tagline))}</p>
      <p class="hero__intro">${esc(t(about.intro))}</p>
      <ul class="hero__links">
        <li><a class="btn btn--solid" href="mailto:${esc(c.links.email)}">${ICON.mail}${esc(c.links.email)}</a></li>
        <li><a class="btn" href="${esc(c.links.linkedin)}" target="_blank" rel="noopener">${ICON.linkedin}LinkedIn</a></li>
        <li><a class="btn" href="${esc(c.links.github)}" target="_blank" rel="noopener">${ICON.github}GitHub</a></li>
        <li data-cv hidden><a class="btn" href="${esc(assetURL(c.links.cv))}" download>${ICON.download}${esc(t(ui.downloadCV))}</a></li>
      </ul>
      ${note ? `<p class="hero__note">${esc(note)}</p>` : ''}
      <a class="hero__cue" href="#c-clocktower"><span aria-hidden="true"></span>${esc(t(ui.scrollCue))}</a>
    </section>
  `;
}

function section(index, sec, inner) {
  return `
    <section class="section" id="c-${esc(sectionId(sec))}">
      <div class="section__head">
        <span class="section__index">${String(index).padStart(2, '0')}</span>
        <h2>${esc(t(sec.title))}</h2>
        ${sec.subtitle ? `<p class="section__sub">${esc(t(sec.subtitle))}</p>` : ''}
      </div>
      ${inner}
    </section>
  `;
}

function sectionId(sec) {
  const c = getContent();
  return SECTION_ORDER.find((id) => c.sections[id] === sec) || '';
}

function about(c) {
  const a = c.sections.clocktower;
  return `
    <div class="about">
      <figure class="portrait">
        ${photoFrame(a.photo, t(a.photoCaption), c, '4 / 5')}
        <figcaption>${esc(t(a.photoCaption))}</figcaption>
      </figure>
      <div>
        <p class="about__intro">${esc(t(a.intro))}</p>
        <dl class="facts">
          ${a.facts
            .map(
              (f) => `<div>
                <dt>${esc(t(f.label))}</dt>
                <dd>${esc(t(f.value))}</dd>
              </div>`,
            )
            .join('')}
        </dl>
      </div>
    </div>
  `;
}

function projects(c) {
  const ui = c.ui;
  return `
    <div class="cards">
      ${c.sections.lab.projects
        .map((p, i) => {
          const todo = /^TODO/i.test(t(p.summary));
          const award = t(p.award);
          return `
          <article class="card${todo ? ' todo' : ''}">
            ${
              p.image
                ? `<div class="card__image">${photoFrame(
                    p.image,
                    t(p.title),
                    c,
                    '16 / 9',
                  )}</div>`
                : ''
            }
            <div class="card__meta">
              <span>${esc(t(p.org))}</span>
              <span>${esc(t(p.date))}</span>
            </div>
            <h3>${esc(t(p.title))}</h3>
            ${award ? `<p class="award">★ ${esc(award)}</p>` : ''}
            <p class="card__summary">${esc(t(p.summary))}</p>
            ${
              t(p.body)
                ? `<div class="card__details" id="pd-${i}"><div><p class="card__body">${esc(t(p.body))}</p></div></div>
                   <button class="card__more" type="button" aria-expanded="false" aria-controls="pd-${i}"
                           data-more="${esc(t(ui.moreDetails))}" data-less="${esc(t(ui.lessDetails))}">
                     <span>${esc(t(ui.moreDetails))}</span><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                   </button>`
                : ''
            }
            ${
              p.tags?.length
                ? `<ul class="tags">${p.tags.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`
                : ''
            }
            ${
              p.link
                ? `<a class="card__link" href="${esc(p.link)}" target="_blank" rel="noopener">${esc(
                    t(ui.code),
                  )} ↗</a>`
                : ''
            }
          </article>`;
        })
        .join('')}
    </div>
  `;
}

function timeline(c) {
  const presentWords = ['present', "aujourd'hui"];
  return `
    <ol class="timeline">
      ${c.sections.studentcenter.roles
        .map((r) => {
          const period = t(r.period);
          const current = presentWords.some((w) => period.toLowerCase().includes(w));
          return `
          <li class="timeline__item${current ? '' : ' timeline__item--past'}">
            ${period ? `<p class="timeline__period">${esc(period)}</p>` : ''}
            <h3 class="timeline__role">${esc(t(r.role))}</h3>
            <p class="timeline__org">${esc(t(r.org))}</p>
            ${t(r.body) ? `<p class="timeline__body">${esc(t(r.body))}</p>` : ''}
          </li>`;
        })
        .join('')}
    </ol>
  `;
}

function education(c) {
  return `
    <div class="edu">
      ${c.sections.library.entries
        .map(
          (e) => `
        <article class="edu__item">
          <p class="edu__period">${esc(t(e.period))}</p>
          <h3>${esc(t(e.degree))}</h3>
          <p class="edu__school">${esc(t(e.school))}</p>
          ${
            e.details?.length
              ? `<ul class="edu__details">${e.details
                  .map((d) => `<li>${esc(t(d))}</li>`)
                  .join('')}</ul>`
              : ''
          }
        </article>`,
        )
        .join('')}
    </div>
  `;
}

/**
 * A photo frame that degrades gracefully: until the file exists in
 * public/photos/, it shows the monogram and a "photo coming soon" note.
 * Images are lazy-loaded and fade in.
 */
function photoFrame(src, alt, c, ratio) {
  return `
    <div class="shot__frame" style="aspect-ratio:${ratio}">
      <span class="shot__placeholder">
        ${monogramSVG({ size: 34, ring: false, stroke: 8 })}
        ${esc(t(c.ui.photoPending))}
      </span>
      ${
        src
          ? `<img data-lazy src="${esc(assetURL(src))}" alt="${esc(alt)}"
                  loading="lazy" decoding="async" />`
          : ''
      }
    </div>
  `;
}

function skillsSection(c) {
  return `
    <section class="section" id="c-skills">
      <div class="section__head">
        <span class="section__index">05</span>
        <h2>${esc(t(c.ui.skillsTitle))}</h2>
      </div>
      <div class="skills">
        ${c.skills
          .map(
            (g) => `
          <div class="skillgroup">
            <h3>${esc(t(g.label))}</h3>
            <ul>${g.items.map((i) => `<li>${skillIcon(i)}<span>${esc(i)}</span></li>`).join('')}</ul>
          </div>`,
          )
          .join('')}
      </div>
    </section>
  `;
}

function contact(c) {
  const p = c.sections.postoffice;
  const ui = c.ui;
  const topics = t(ui.topics);
  return `
    <div class="contact">
      <div class="contact__main">
        <p class="contact__note">${esc(t(p.note))}</p>

        <div class="composer">
          <p class="composer__label" id="composer-label">${esc(t(ui.topicLabel))}</p>
          <div class="composer__topics" role="radiogroup" aria-labelledby="composer-label">
            ${topics
              .map(
                (x, i) =>
                  `<button type="button" role="radio" class="chip" aria-checked="${i === 0}" data-topic="${esc(x)}">${esc(x)}</button>`,
              )
              .join('')}
          </div>
          <a class="btn btn--solid composer__go" data-compose href="${mailto(c, topics[0])}">${ICON.mail}${esc(t(ui.writeEmail))}</a>
        </div>

        <ul class="contact__tiles">
          <li class="tile-row">
            <a class="tile" href="mailto:${esc(c.links.email)}">${ICON.mail}<span><b>Email</b>${esc(c.links.email)}</span></a>
            <button type="button" class="tile__copy" data-copy="${esc(c.links.email)}"
                    data-done="${esc(t(ui.copied))}">${esc(t(ui.copyEmail))}</button>
          </li>
          <li class="tile-row"><a class="tile" href="${esc(c.links.linkedin)}" target="_blank" rel="noopener">${ICON.linkedin}<span><b>LinkedIn</b>${esc(c.links.linkedinLabel)}</span></a></li>
          <li class="tile-row"><a class="tile" href="${esc(c.links.github)}" target="_blank" rel="noopener">${ICON.github}<span><b>GitHub</b>${esc(c.links.githubLabel)}</span></a></li>
        </ul>
        <p class="contact__where">${ICON.pin}${esc(t(ui.basedIn))}</p>
      </div>

      <div class="idcard-block">
        <button type="button" class="idcard" aria-pressed="false" aria-label="${esc(t(ui.flipHint))}">
          <span class="idcard__in">
            <span class="idcard__face idcard__front">
              <span class="idcard__top">${monogramSVG({ size: 40, stroke: 7 })}<em>AUB · ECE</em></span>
              <span class="idcard__chip" aria-hidden="true"></span>
              <span class="idcard__name">${esc(c.meta.name)}</span>
              <span class="idcard__role">${esc(t(c.sections.clocktower.subtitle))}</span>
            </span>
            <span class="idcard__face idcard__back">
              <span class="idcard__stripe" aria-hidden="true"></span>
              <span class="idcard__line">${ICON.mail}${esc(c.links.email)}</span>
              <span class="idcard__line">${ICON.linkedin}${esc(c.links.linkedinLabel)}</span>
              <span class="idcard__line">${ICON.github}${esc(c.links.githubLabel)}</span>
            </span>
          </span>
        </button>
        <div class="idcard__actions">
          <button type="button" class="btn" data-vcard>${ICON.card}${esc(t(ui.saveContact))}</button>
          <a class="btn" data-cv hidden href="${esc(assetURL(c.links.cv))}" download>${ICON.download}${esc(t(ui.downloadCV))}</a>
          <span class="idcard__hint">${esc(t(ui.flipHint))}</span>
        </div>
      </div>
    </div>
  `;
}

function mailto(c, topic) {
  return `mailto:${esc(c.links.email)}?subject=${encodeURIComponent(topic)}`;
}

/** The name, one span per letter, so the hero can bring it in letter by letter. */
function splitLetters(name) {
  return [...name]
    .map((ch, i) =>
      ch === ' '
        ? '<span class="sp" aria-hidden="true"> </span>'
        : `<span class="ch" aria-hidden="true" style="--i:${i}">${esc(ch)}</span>`,
    )
    .join('');
}

/** Circuit traces behind the hero: they draw themselves in, then carry a pulse. */
function circuitSVG() {
  const traces = [
    'M640 40 H520 V120 H420',
    'M640 110 H560 V200 H470 V260',
    'M640 190 H600 V300 H520',
    'M640 270 H580 V360 H440 V420',
    'M640 350 H620 V440 H540',
    'M380 0 V80 H300',
    'M500 480 V400 H360',
  ];
  const vias = [[420, 120], [470, 260], [520, 300], [440, 420], [540, 440], [300, 80], [360, 400]];
  return `
    <svg class="circuit" viewBox="0 0 640 480" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" focusable="false">
      ${traces.map((d, i) => `<path class="circuit__trace" style="--i:${i}" d="${d}" pathLength="1"/>`).join('')}
      ${traces
        .filter((_, i) => i % 2 === 0)
        .map((d, i) => `<path class="circuit__pulse" style="--i:${i}" d="${d}" pathLength="1"/>`)
        .join('')}
      ${vias.map(([x, y], i) => `<circle class="circuit__via" style="--i:${i}" cx="${x}" cy="${y}" r="5"/>`).join('')}
    </svg>`;
}

const svg = (d) =>
  `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICON = {
  mail: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/>'),
  linkedin: svg('<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>'),
  github: svg('<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>'),
  pin: svg('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  moon: svg('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>'),
  sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  download: svg('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
  card: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.2"/><path d="M5.8 16c.6-1.6 1.8-2.4 3.2-2.4s2.6.8 3.2 2.4M14.5 10h4M14.5 13.5h3"/>'),
};

/* -------------------------------------------------------------------- wire */

function wire() {
  const node = root();

  node.querySelector('[data-action="lang"]')?.addEventListener('click', toggleLang);
  node.querySelector('[data-action="theme"]')?.addEventListener('click', (e) => {
    const btn = e.currentTarget;
    const next = isDark() ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('mg-theme', next);
    } catch {
      /* private mode: the choice just lasts for this visit */
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'dark' ? '#1E1820' : '#F8EEE8');
    // update the button in place: a full re-render would replay the hero intro
    const ui = getContent().ui;
    const label = t(isDark() ? ui.lightTheme : ui.darkTheme);
    btn.innerHTML = isDark() ? ICON.sun : ICON.moon;
    btn.title = label;
    btn.setAttribute('aria-label', label);
    btn.setAttribute('aria-pressed', String(isDark()));
  });
  node.querySelector('[data-action="world"]')?.addEventListener('click', (e) => {
    // Building the campus takes a few seconds the first time; say so, and
    // ignore further clicks meanwhile (each would start another build).
    const btn = e.currentTarget;
    if (btn.getAttribute('aria-busy') === 'true') return;
    btn.setAttribute('aria-busy', 'true');
    btn.textContent = `${t(getContent().ui.loading)}…`;
    opts.onEnterWorld?.();
  });

  // Projects: details stay folded until asked for.
  node.querySelectorAll('.card__more').forEach((btn) => {
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      btn.closest('.card').classList.toggle('is-open', open);
      btn.querySelector('span').textContent = open ? btn.dataset.less : btn.dataset.more;
    });
  });

  wireTopbar(node);
  wireContact(node);
  wireHero(node);
  wireReveal(node);
  wireCV(node);

  // Fade photos in once they decode; leave the placeholder if the file is missing.
  node.querySelectorAll('img[data-lazy]').forEach((img) => {
    const done = () => img.classList.add('is-loaded');
    if (img.complete && img.naturalWidth > 0) done();
    // already failed before we got here (a missing photo): drop it now
    else if (img.complete) img.remove();
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', () => img.remove(), { once: true });
  });
}

// Header: lifts off the page once scrolled; the link of the section in view is marked.
let spyObserver = null;
function wireTopbar(node) {
  const bar = node.querySelector('[data-topbar]');
  if (!bar) return;
  const onScroll = () => bar.classList.toggle('is-scrolled', window.scrollY > 12);
  window.removeEventListener('scroll', wireTopbar.onScroll);
  wireTopbar.onScroll = onScroll;
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Fold the section links away whenever they don't fit, whatever the
  // language: French labels are longer than English ones.
  const pill = bar.querySelector('.topbar__pill');
  // First drop the name beside the emblem, then the links.
  const fit = () => {
    bar.classList.remove('is-tight', 'is-compact');
    const over = () => pill.scrollWidth > pill.clientWidth + 1;
    if (over()) bar.classList.add('is-tight');
    if (over()) bar.classList.replace('is-tight', 'is-compact');
  };
  window.removeEventListener('resize', wireTopbar.onResize);
  wireTopbar.onResize = () => requestAnimationFrame(fit);
  window.addEventListener('resize', wireTopbar.onResize);
  fit();
  document.fonts?.ready.then(fit);

  spyObserver?.disconnect();
  const links = new Map([...bar.querySelectorAll('[data-spy]')].map((a) => [a.dataset.spy, a]));
  spyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a, id) => {
          if (id === e.target.id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    },
    // a section counts as "in view" when it crosses a band just under the header
    { rootMargin: '-30% 0px -60% 0px' },
  );
  // back at the hero, no section is current
  const top = node.querySelector('#top');
  if (top) spyObserver.observe(top);
  links.forEach((a, id) => {
    const sec = node.querySelector(`#${id}`);
    if (!sec) return;
    spyObserver.observe(sec);
    // scroll without touching the URL: the hash says which view to open on reload
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      sec.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
    });
  });
}

function wireContact(node) {
  const c = getContent();
  const go = node.querySelector('[data-compose]');
  const chips = [...node.querySelectorAll('.chip[data-topic]')];
  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chips.forEach((x) => x.setAttribute('aria-checked', String(x === chip)));
      go.href = `mailto:${c.links.email}?subject=${encodeURIComponent(chip.dataset.topic)}`;
    });
  });

  node.querySelector('[data-copy]')?.addEventListener('click', async (e) => {
    const b = e.currentTarget;
    const label = b.textContent;
    try {
      await navigator.clipboard.writeText(b.dataset.copy);
      b.textContent = b.dataset.done;
      b.classList.add('is-done');
      setTimeout(() => {
        b.textContent = label;
        b.classList.remove('is-done');
      }, 1800);
    } catch {
      location.href = `mailto:${b.dataset.copy}`;
    }
  });

  const card = node.querySelector('.idcard');
  card?.addEventListener('click', () => {
    card.setAttribute('aria-pressed', String(card.getAttribute('aria-pressed') !== 'true'));
  });

  // Save contact: a vCard built from content.json, so there is one source of truth.
  node.querySelector('[data-vcard]')?.addEventListener('click', () => {
    const [first, ...rest] = c.meta.name.split(' ');
    const vcf = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `N:${rest.join(' ')};${first};;;`,
      `FN:${c.meta.name}`,
      'ORG:American University of Beirut',
      `TITLE:${t(c.sections.clocktower.subtitle)}`,
      `EMAIL;TYPE=INTERNET:${c.links.email}`,
      `URL:${c.links.linkedin}`,
      `URL:${c.links.github}`,
      'END:VCARD',
    ].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([vcf], { type: 'text/vcard' }));
    a.download = `${c.meta.name.replace(/\s+/g, '-')}.vcf`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
}

/** The CV buttons appear only once the PDF really exists in public/cv/. */
let cvChecked = null;
function wireCV(node) {
  const href = getContent().links.cv;
  if (!href) return;
  cvChecked ??= fetch(assetURL(href), { method: 'HEAD', cache: 'no-store' })
    .then((r) => r.ok && /pdf/i.test(r.headers.get('content-type') || ''))
    .catch(() => false);
  cvChecked.then((ok) => {
    if (ok) node.querySelectorAll('[data-cv]').forEach((el) => (el.hidden = false));
  });
}

let rotatorTimer = null;
function wireHero(node) {
  clearInterval(rotatorTimer);
  const el = node.querySelector('[data-rotator]');
  if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const words = t(getContent().ui.heroRoles);
  let i = 0;
  rotatorTimer = setInterval(() => {
    if (root().hidden) return;
    i = (i + 1) % words.length;
    el.classList.add('is-out');
    setTimeout(() => {
      el.textContent = words[i];
      el.classList.remove('is-out');
    }, 320);
  }, 2600);
}

/** Blocks ease in the first time they scroll into view. Anything already on screen is never hidden. */
let revealObserver = null;
function wireReveal(node) {
  revealObserver?.disconnect();
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const items = node.querySelectorAll(
    '.section__head, .card, .timeline__item, .edu__item, .shot, .skillgroup, .contact__main, .idcard-block, .about',
  );
  revealObserver = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('is-in');
        revealObserver.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  items.forEach((el) => {
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add('reveal');
    revealObserver.observe(el);
  });
}

function isDark() {
  return document.documentElement.dataset.theme === 'dark';
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
