import '@fontsource-variable/manrope';
import '@fontsource/ibm-plex-mono/400.css';

import './styles/tokens.css';
import './styles/base.css';
import './sections/nav.css';
import './sections/hero.css';
import './sections/solutions.css';
import './sections/compare.css';
import './sections/flow.css';
import './sections/split.css';
import './sections/benefits.css';
import './sections/industries.css';
import './sections/film.css';
import './sections/faq.css';
import './sections/cta.css';
import './sections/contact.css';
import './sections/footer.css';
import './sections/langs.css';

import { sitePath, scopeNavigation } from './paths.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createCard } from './motion/card3d.js';
import { heroScroll } from './motion/hero-scroll.js';
import { compareMotion } from './motion/compare.js';
import { flowMotion } from './motion/flow.js';
import { appScreens } from './motion/app-screens.js';
import { faq } from './motion/faq.js';
import { leadForm } from './motion/form.js';
import { filmMotion } from './motion/film.js';
import { mountCromoImage } from './components/cromo/cromo-logo.js';
import { reveals } from './motion/reveals.js';
import { navMotion } from './motion/nav.js';
import { smooth } from './motion/smooth.js';
import { fitWord } from './motion/fit-word.js';
import { applyLanguage, walk, takeSavedScroll, revealPage } from './i18n/i18n.js';

gsap.registerPlugin(ScrollTrigger);
// the page is written in English; swap the texts before anything measures or listens to them
applyLanguage();
scopeNavigation();
// after a language switch, come back to the same place; otherwise show the page right away
// "Employee Portal" is the app: Android phones go to Google Play, everyone else to the App Store
if (/android/i.test(navigator.userAgent)) {
  document.querySelectorAll('a[href^="https://apps.apple.com/"]:not([data-store])').forEach((a) => {
    a.href = 'https://play.google.com/store/apps/details?id=co.liberpay';
  });
}
const savedScroll = takeSavedScroll();
if (savedScroll == null) revealPage();
if (import.meta.env.DEV) window.__walk = walk;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

const gutter = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--gutter')) || 32;

function refitWords() {
  const w = document.documentElement.clientWidth - gutter() * 2;
  fitWord(document.querySelector('.hero__word'), w, { maxH: innerHeight * 0.36 });
}

const formCard = document.querySelector('#formCard');
leadForm({
  form: document.querySelector('#leadForm'),
  onDone() {
    formCard.querySelector('form').hidden = true;
    const ok = formCard.querySelector('#formOk');
    ok.hidden = false; ok.focus();
    ScrollTrigger.refresh();
  },
});


faq(document.querySelector('#acc'));

async function init() {
  // fonts + logo ready, but never wait more than 1.5 s (background tabs can stall decode())
  await Promise.race([
    Promise.all([
      document.fonts.load('500 100px "Manrope Variable"'),
      document.fonts.load('400 15px "IBM Plex Mono"'),
      document.querySelector('.hero__word').decode().catch(() => {}),
    ]).catch(() => {}),
    new Promise((r) => setTimeout(r, 1500)),
  ]);
  refitWords();
  navMotion(document.querySelector('#nav'));

  const stage = document.querySelector('#stage');
  const canvas = document.querySelector('#card3d');
  const card = await createCard({ canvas, stage, reduced }).catch((error) => {
    console.warn('3D card unavailable; using the static card.', error);
    const fallback = document.createElement('img');
    fallback.src = sitePath('img/card-front.png');
    fallback.alt = 'LiberPay Salary Card';
    fallback.style.cssText = 'position:absolute;width:min(60%,420px);top:35%;left:50%;transform:translateX(-50%);z-index:2';
    canvas.replaceWith(fallback);
    return null;
  });
  if (card) card.canvas = canvas;
  if (import.meta.env.DEV) window.__card = card;

  // 1) every pinned ScrollTrigger, top to bottom…
  if (card) heroScroll({ stage, card, reduced });
  compareMotion({ section: document.querySelector('#salary-distribution'), reduced });
  flowMotion({ section: document.querySelector('#how-it-works'), reduced });
  reveals({ reduced });
  appScreens({ section: document.querySelector('#mobile-app'), reduced });
  filmMotion({ section: document.querySelector('#film'), reduced });

  // footer: the official logo in liquid metal (falls back to the plain logo without WebGL2)
  const metal = document.querySelector('#footerMetal');
  if (metal && document.createElement('canvas').getContext('webgl2')) {
    mountCromoImage(metal, sitePath('img/logo-white.png'), { onReady: () => metal.parentElement.classList.add('is-metal') });
  }

  // 2) …then Lenis
  window.__lenis = smooth({
    reduced,
    resolveAnchor(hash) {
      if (hash === '#' || hash.length < 2) return null;
      if (hash === '#home') return 0;
      const el = document.querySelector(hash);
      if (!el) return null;
      const st = ScrollTrigger.getAll().find((t) => t.pin && (t.trigger === el || el.contains(t.trigger)));
      if (st) return st.start;
      return el.getBoundingClientRect().top + scrollY - (document.querySelector('#nav').offsetHeight + 8);
    },
  });

  ScrollTrigger.addEventListener('refreshInit', () => { refitWords(); card?.resize(); });
  window.addEventListener('liberpay:layout', () => ScrollTrigger.refresh());

  // render the card only while the stage is on screen
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(stage);
  gsap.ticker.add(() => { if (visible) card?.render(); });

  const pct = document.querySelector('#scrollPct');
  const updatePct = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    pct.textContent = Math.round(Math.min(1, Math.max(0, scrollY / (max || 1))) * 100);
  };
  addEventListener('scroll', updatePct, { passive: true });

  ScrollTrigger.refresh();
  if (savedScroll != null) {
    window.__lenis?.scrollTo(savedScroll, { immediate: true, force: true });
    ScrollTrigger.update();
    revealPage();
  }
  updatePct();
}

init();
