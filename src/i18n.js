/**
 * Language store. Every visible string in content.json is { en, fr };
 * t() picks the right one and falls back to English, then to an empty string.
 */

const STORAGE_KEY = 'mg-lang';
export const LANGS = ['en', 'fr'];

let lang = 'en';
const listeners = new Set();

export function initLang() {
  let saved = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch {
    /* private window, blocked storage - fine, we just use the default */
  }
  if (saved && LANGS.includes(saved)) {
    lang = saved;
  } else if (typeof navigator !== 'undefined' && /^fr\b/i.test(navigator.language || '')) {
    lang = 'fr';
  }
  applyHtmlLang();
  return lang;
}

export function getLang() {
  return lang;
}

export function setLang(next) {
  if (!LANGS.includes(next) || next === lang) return;
  lang = next;
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* ignore */
  }
  applyHtmlLang();
  listeners.forEach((fn) => fn(lang));
}

export function toggleLang() {
  setLang(lang === 'en' ? 'fr' : 'en');
}

export function onLangChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function applyHtmlLang() {
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
}

/**
 * Resolve a localized value.
 * t({en:'Hi', fr:'Salut'}) -> 'Hi' | 'Salut'
 * t('Marita')              -> 'Marita'   (language-neutral strings pass through)
 */
export function t(node) {
  if (node == null) return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  return node[lang] ?? node.en ?? '';
}
