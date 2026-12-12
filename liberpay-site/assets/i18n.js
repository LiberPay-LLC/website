/**
 * Site languages: English (the source, written in the HTML), Portuguese and Spanish.
 *
 * The HTML stays in English. On load, before any motion or listener is set up, applyLanguage() walks the page and
 * swaps every text "unit" for its translation. A unit is an element whose content is only text and inline tags
 * (b, i, span, a, br, small…), so a sentence with a link or a bold word is translated as one piece; it is looked up
 * by its English innerHTML, whitespace collapsed. Loose text beside block children is looked up by its trimmed text.
 * A few attributes (alt, aria-label, placeholder, title, meta content) are looked up by their English value.
 * Anything without a translation stays in English.
 *
 * Choosing a language reloads the page with ?lang=…, so the pinned scroll scenes are measured once, in the right
 * language. Order of choice: ?lang= in the URL, then the last choice (localStorage), then the browser's language.
 */
import pt from './pt.js';
import es from './es.js';
import additions from './translations.js';
for (const [lang, dict] of Object.entries({pt, es})) {
  Object.assign(dict.units, additions[lang].units);
  Object.assign(dict.attrs, additions[lang].attrs);
}

export const LANGS = {
  en: { code: 'en', html: 'en', param: 'en-US', short: 'EN', name: 'English', dict: null },
  pt: { code: 'pt', html: 'pt-BR', param: 'pt-BR', short: 'PT', name: 'Português', dict: pt },
  es: { code: 'es', html: 'es', param: 'es-US', short: 'ES', name: 'Español', dict: es },
};
const KEY = 'liberpay-lang';
const SCROLL_KEY = 'liberpay-scroll';

/** The scroll position saved by a language switch on this page, once (then forgotten). */
export function takeSavedScroll() {
  try {
    const v = sessionStorage.getItem(SCROLL_KEY);
    sessionStorage.removeItem(SCROLL_KEY);
    return v == null ? null : Number(v) || 0;
  } catch { return null; }
}

/** Shows the page (hidden by the inline script in <head> until the texts are in place). */
export function revealPage() {
  requestAnimationFrame(() => document.documentElement.classList.remove('lang-wait'));
}

// back/forward cache: a page left mid-fade comes back visible
addEventListener('pageshow', () => document.documentElement.classList.remove('lang-leaving'));

const pick = (v) => {
  const s = String(v || '').toLowerCase();
  if (s.startsWith('pt')) return 'pt';
  if (s.startsWith('es')) return 'es';
  if (s.startsWith('en')) return 'en';
  return null;
};

export function currentLang() {
  const fromUrl = pick(new URLSearchParams(location.search).get('lang'));
  if (fromUrl) {
    try { localStorage.setItem(KEY, fromUrl); } catch {}
    return fromUrl;
  }
  let saved = null;
  try { saved = pick(localStorage.getItem(KEY)); } catch {}
  return saved || pick(navigator.languages?.[0] || navigator.language) || 'en';
}

let active = 'en';

/** Translates a string used by the scripts (button states, errors). */
export function t(en) {
  const d = LANGS[active].dict;
  return (d && d.strings?.[en]) || en;
}

const INLINE = new Set(['B', 'I', 'EM', 'STRONG', 'SPAN', 'A', 'BR', 'SMALL', 'SUP', 'SUB', 'U', 'MARK', 'S', 'CODE', 'TIME', 'ABBR', 'LABEL']);
const SKIP = new Set(['SCRIPT', 'STYLE', 'SVG', 'NOSCRIPT', 'TEMPLATE', 'CANVAS', 'TEXTAREA']);
const ATTRS = ['alt', 'aria-label', 'placeholder', 'title'];
export const norm = (s) => s.replace(/\s+/g, ' ').trim();
const hasWords = (s) => /\p{L}{2,}/u.test(s);

function isUnit(el) {
  let words = false;
  for (const n of el.childNodes) {
    if (n.nodeType === 3) { if (hasWords(n.data)) words = true; continue; }
    if (n.nodeType !== 1) continue;
    if (n.hasAttribute('data-i18n-skip') || !INLINE.has(n.tagName) || !isUnit(n)) return false;
    if (hasWords(n.textContent)) words = true;
  }
  return words || !el.children.length;
}

/** Calls onUnit(el, key) for each unit, onText(node, key) for loose text, onAttr(el, name, key) for attributes. */
export function walk(root, { onUnit, onText, onAttr }) {
  const visit = (el) => {
    if (SKIP.has(el.tagName) || el.hasAttribute('data-i18n-skip')) return;
    for (const a of ATTRS) { const v = el.getAttribute(a); if (v && hasWords(v)) onAttr(el, a, norm(v)); }
    if (el.tagName === 'META' && el.content && /description|title/.test(el.getAttribute('name') || el.getAttribute('property') || '')) onAttr(el, 'content', norm(el.content));
    if (hasWords(el.textContent) && isUnit(el) && el.tagName !== 'HTML' && el.tagName !== 'BODY') {
      onUnit(el, norm(el.innerHTML));
      // attributes inside the unit still need their own lookup
      el.querySelectorAll('*').forEach((c) => ATTRS.forEach((a) => { const v = c.getAttribute(a); if (v && hasWords(v)) onAttr(c, a, norm(v)); }));
      return;
    }
    for (const n of [...el.childNodes]) {
      if (n.nodeType === 3 && hasWords(n.data)) onText(n, norm(n.data));
      else if (n.nodeType === 1) visit(n);
    }
  };
  visit(root);
}

/** extra: more translations for this page only, e.g. { pt: { units, attrs }, es: { units, attrs } } */
export function applyLanguage(lang = currentLang(), extra = {}) {
  active = LANGS[lang] ? lang : 'en';
  const L = LANGS[active];
  document.documentElement.lang = L.html;
  document.documentElement.dataset.lang = active;

  // form options keep their English value, so the leads reach the CRM in one language
  document.querySelectorAll('option:not([value])').forEach((o) => { o.value = o.textContent.trim(); });

  const d = L.dict;
  if (d) {
    const missing = [];
    const units = { ...d.units, ...extra[active]?.units };
    const attrs = { ...d.attrs, ...extra[active]?.attrs };
    document.title = units[norm(document.title)] || attrs[norm(document.title)] || document.title;
    walk(document.documentElement.querySelector('head'), {
      onUnit() {}, onText() {},
      onAttr(el, a, key) { if (attrs[key]) el.setAttribute(a, attrs[key]); },
    });
    walk(document.body, {
      onUnit(el, key) { if (units[key] != null) el.innerHTML = units[key]; else missing.push(key); },
      onText(node, key) {
        const tr = units[key];
        if (tr == null) { missing.push(key); return; }
        const lead = node.data.match(/^\s*/)[0], trail = node.data.match(/\s*$/)[0];
        node.data = lead + tr + trail;
      },
      onAttr(el, a, key) { if (attrs[key] != null) el.setAttribute(a, attrs[key]); else missing.push(`@${a}: ${key}`); },
    });
    if (missing.length) console.warn(`[i18n] ${missing.length} untranslated (${active})`, missing);
  }

  mountSwitchers();
  document.dispatchEvent(new CustomEvent("liberpay:language", {detail: active}));
  return active;
}

/** Fills every [data-lang-switch] with the three language links. */
function mountSwitchers() {
  document.querySelectorAll('[data-lang-switch]').forEach((box) => {
    box.innerHTML = '';
    for (const L of Object.values(LANGS)) {
      const a = document.createElement('a');
      const url = new URL(location.href);
      url.searchParams.set('lang', L.param);
      url.hash = '';
      a.href = url.pathname + url.search;
      a.hreflang = L.html;
      a.lang = L.html;
      a.textContent = L.short;
      a.title = L.name;
      a.setAttribute('aria-label', L.name);
      if (L.code === active) { a.setAttribute('aria-current', 'true'); a.className = 'is-on'; }
      a.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; // new tab: let the browser do it
        e.preventDefault();
        if (L.code === active) return;
        try {
          localStorage.setItem(KEY, L.code);
          sessionStorage.setItem(SCROLL_KEY, String(Math.round(window.scrollY)));
        } catch {}
        // fade the page out, then load it in the other language (it fades back in once translated)
        document.documentElement.classList.add('lang-leaving');
        setTimeout(() => location.assign(a.href), 200);
      });
      box.append(a);
    }
  });
}
