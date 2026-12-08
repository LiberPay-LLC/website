import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Created AFTER every pinned ScrollTrigger exists; resized on each refresh.
export function smooth({ reduced, resolveAnchor }) {
  let lenis = null;
  if (!reduced) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, autoRaf: false });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.addEventListener('refresh', () => lenis.resize());
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const hash = a.getAttribute('href');
    const y = resolveAnchor(hash);
    if (y == null) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(y, { duration: 1.6, force: true });
    else window.scrollTo(0, y);
  });
  return lenis;
}
