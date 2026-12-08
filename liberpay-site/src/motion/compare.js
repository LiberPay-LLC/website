import gsap from 'gsap';

// Payroll ≠ Salary Distribution: the provider's lines come in, the ≠ lands, then LiberPay's lines write themselves.
// Wide screens: pinned and scrubbed. Narrow screens (section taller than the phone): plain scroll, no pin,
// so nothing scrolls past while still hidden.
export function compareMotion({ section, reduced }) {
  const left = section.querySelectorAll('[data-side="payroll"] li');
  const right = [...section.querySelectorAll('[data-side="liberpay"] li')];
  const sign = section.querySelector('.compare__sign');
  const foot = section.querySelector('.compare__foot');
  const mark = (n) => right.forEach((li, i) => li.classList.toggle('is-new', i === n - 1));
  if (reduced) { mark(right.length); return null; }

  const mm = gsap.matchMedia();
  mm.add('(min-width: 761px)', () => {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: () => (section.offsetHeight > innerHeight + 1 ? 'bottom bottom' : 'top top'),
        end: () => `+=${innerHeight * 1.3}`,
        pin: true,
        scrub: 0.6,
      },
      onUpdate() {
        const t = tl.time();
        mark(right.filter((_, i) => t >= 1.9 + i * 0.45 + 0.2).length);
      },
    });
    tl.from(left, { autoAlpha: 0, x: -20, stagger: 0.3, duration: 0.5 }, 0)
      .from(sign, { autoAlpha: 0, scale: 0.6, duration: 0.6, ease: 'power3.out' }, 1.2)
      .from(right, { autoAlpha: 0, x: 20, stagger: 0.45, duration: 0.5 }, 1.9)
      .from(foot, { autoAlpha: 0, y: 20, duration: 0.6 }, 3.9)
      .to({}, { duration: 0.6 });
  });

  mm.add('(max-width: 760px)', () => {
    const reveal = (els, from) => gsap.utils.toArray(els).forEach((el) =>
      gsap.from(el, { ...from, duration: 0.6, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
    reveal(left, { autoAlpha: 0, x: -20 });
    reveal(sign, { autoAlpha: 0, scale: 0.6 });
    right.forEach((li, i) =>
      gsap.from(li, {
        autoAlpha: 0, x: 20, duration: 0.6, ease: 'power2.out',
        scrollTrigger: { trigger: li, start: 'top 88%', onEnter: () => mark(i + 1), onLeaveBack: () => mark(i) },
      }));
    reveal(foot, { autoAlpha: 0, y: 20 });
  });
  return mm;
}
