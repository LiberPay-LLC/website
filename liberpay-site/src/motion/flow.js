import gsap from 'gsap';

// How LiberPay works: a marker runs along the real funding workflow while the three steps take turns.
export function flowMotion({ section, reduced }) {
  const steps = [...section.querySelectorAll('.step')];
  const nodes = [...section.querySelectorAll('.rail__nodes li')];
  const fill = section.querySelector('.rail__fill');
  const marker = section.querySelector('.rail__marker');
  const line = section.querySelector('.rail__line');
  // which nodes belong to each step: 01 → provider + net pay, 02 → platform, 03 → bank funding + card
  const stepOf = (p) => (p < 0.36 ? 0 : p < 0.7 ? 1 : 2);
  const set = (p) => {
    fill.style.transform = `scaleX(${p})`;
    marker.style.left = `${p * 100}%`;
    nodes.forEach((n, i) => n.classList.toggle('on', p >= i / (nodes.length - 1) - 0.001));
    const s = stepOf(p);
    steps.forEach((el, i) => { el.classList.toggle('is-active', i === s); el.classList.toggle('is-done', i < s); });
  };
  if (reduced) {
    set(1);
    steps.forEach((el) => { el.classList.add('is-active'); el.classList.remove('is-done'); });
    return null;
  }
  set(0);
  const state = { p: 0 };
  return gsap.timeline({
    scrollTrigger: { trigger: section, start: () => (section.offsetHeight > innerHeight + 1 ? 'bottom bottom' : 'top top'), end: () => `+=${innerHeight * 1.6}`, pin: true, scrub: 0.6 },
  })
    .to(state, { p: 1, duration: 3, ease: 'none', onUpdate: () => set(state.p) })
    .to({}, { duration: 0.4 });
}
