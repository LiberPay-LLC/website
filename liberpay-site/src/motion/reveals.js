import gsap from 'gsap';

export function reveals({ reduced }) {
  // pending links (official URLs not provided yet) never jump to the top
  document.querySelectorAll('a[data-pending]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));

  if (reduced) return;

  // hairline columns draw themselves, then their content comes in
  gsap.utils.toArray('.cols.draw').forEach((grid) => {
    const cols = grid.querySelectorAll('.col');
    gsap.set(cols, { '--draw': 0 });
    gsap.set(grid.querySelectorAll('.col > *'), { autoAlpha: 0, y: 16 });
    gsap.timeline({ scrollTrigger: { trigger: grid, start: 'top 78%' } })
      .to(cols, { '--draw': 1, duration: 1.1, ease: 'power2.inOut', stagger: 0.12 })
      .to(grid.querySelectorAll('.col > *'), { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.03, ease: 'power3.out' }, 0.35);
  });

  // headings and copy come up softly
  gsap.utils.toArray('.solutions .label, .sec-head > *, .split__text > *, .benefits > .wrap > .label, .statement, .industries .label, .ind li, .ind__foot, .faq__head > *, .acc__item, .cta__inner > *, .contact__aside > *, .form-card').forEach((el) => {
    gsap.from(el, { autoAlpha: 0, y: 24, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });

  // dashboard: laptop rises, callouts land
  gsap.from('.dash .laptop', { autoAlpha: 0, y: 60, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.dash .laptop', start: 'top 85%' } });
  gsap.from('.callout', { autoAlpha: 0, scale: 0.9, y: 10, stagger: 0.2, duration: 0.6, ease: 'back.out(2)', scrollTrigger: { trigger: '.dash .laptop', start: 'top 60%' } });

  // card showcase: ring draws in, card follows the pointer
  gsap.from('.cardshow__ring', { scale: 0.7, autoAlpha: 0, rotate: -40, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: '.cardshow', start: 'top 75%' } });
  gsap.from('.cardshow__img', { autoAlpha: 0, y: 60, rotateY: -40, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '.cardshow', start: 'top 75%' } });
  const show = document.querySelector('#cardShow');
  const img = show?.querySelector('.cardshow__img');
  if (show && matchMedia('(hover: hover)').matches) {
    show.addEventListener('pointermove', (e) => {
      const r = show.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      img.style.transform = `rotateX(${8 - y * 16}deg) rotateY(${-14 + x * 26}deg) rotateZ(-4deg)`;
    });
    show.addEventListener('pointerleave', () => { img.style.transform = ''; });
  }

  // footer: the giant logo rises with the scroll
  gsap.fromTo('.footer__word', { yPercent: 55 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: 0.5 } });
}
