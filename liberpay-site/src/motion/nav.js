import { t } from '../i18n/i18n.js';

// Transparent at the top; hides on scroll down, returns on scroll up with a dark translucent background.
// Dropdowns open on hover (desktop) and on click/keyboard; the mobile menu expands them inline.
export function navMotion(nav) {
  let last = window.scrollY;
  const update = () => {
    if (document.body.classList.contains('menu-open')) return;
    const y = window.scrollY, d = y - last;
    if (y < 12) nav.classList.remove('is-hidden', 'is-solid');
    else if (d > 4 && y > 120) { if (!nav.contains(document.activeElement) && !nav.querySelector('.dd.open')) nav.classList.add('is-hidden'); }
    else if (d < -4) { nav.classList.remove('is-hidden'); nav.classList.add('is-solid'); }
    if (Math.abs(d) > 4) last = y;
  };
  window.addEventListener('scroll', update, { passive: true });
  nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));
  update();

  const dds = [...nav.querySelectorAll('.dd')];
  const desktop = () => matchMedia('(min-width: 1101px) and (hover: hover)').matches;
  const close = (except) => dds.forEach((dd) => { if (dd !== except) { dd.classList.remove('open'); dd.querySelector('.dd__toggle').setAttribute('aria-expanded', 'false'); } });
  const open = (dd, on) => { dd.classList.toggle('open', on); dd.querySelector('.dd__toggle').setAttribute('aria-expanded', String(on)); };
  dds.forEach((dd) => {
    const t = dd.querySelector('.dd__toggle');
    t.addEventListener('click', () => { const on = !dd.classList.contains('open'); close(dd); open(dd, on); });
    dd.addEventListener('mouseenter', () => { if (desktop()) { close(dd); open(dd, true); } });
    dd.addEventListener('mouseleave', () => { if (desktop()) open(dd, false); });
    dd.addEventListener('keydown', (e) => { if (e.key === 'Escape') { open(dd, false); t.focus(); } });
  });
  document.addEventListener('click', (e) => { if (!nav.contains(e.target)) close(); });

  const burger = nav.querySelector('#burger');
  const setMenu = (on) => {
    document.body.classList.toggle('menu-open', on);
    burger.setAttribute('aria-expanded', String(on));
    burger.setAttribute('aria-label', t(on ? 'Close menu' : 'Open menu'));
    if (on) nav.classList.remove('is-hidden');
    window.__lenis?.[on ? 'stop' : 'start']();
  };
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  nav.querySelectorAll('.nav__menu a').forEach((a) => a.addEventListener('click', () => { setMenu(false); close(); }));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); burger.focus(); } });
}
