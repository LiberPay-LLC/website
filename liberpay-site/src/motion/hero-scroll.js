import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const KEYS = ['cx', 'cy', 'len', 'rx', 'ry', 'rz', 'env', 'shadow', 'tilt', 'light'];

// The main piece: hero → flip (back) → dock into the app's slot.
// Card states are functions of the stage size and are recomputed on every refresh.
export function heroScroll({ stage, card, reduced }) {
  const q = (s) => stage.querySelector(s);
  const word = q('.hero__word');
  const phone = q('.phone');
  const slot = q('.app__slot');
  const foot = q('.hero__foot');
  const hint = q('.hero__scroll');
  const back = q('.back__copy');
  const dock = q('.dock__copy');
  const appIn = stage.querySelectorAll('.app__in');
  const bar = q('.app__bar i');
  const S = card.state;
  const isMobile = () => stage.clientWidth < 720;
  // tall screens up to 1099 px wide (tablets in portrait, narrow windows) use the phone composition in the hero;
  // keep in step with the (max-width: 1099px) and (max-aspect-ratio: 20/23) rule in hero.css
  const isTall = () => isMobile() || (stage.clientWidth < 1100 && stage.clientWidth / stage.clientHeight <= 20 / 23);

  const rel = (el) => {
    const r = el.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height };
  };

  const states = {
    hero() {
      const w = stage.clientWidth, h = stage.clientHeight;
      const wr = rel(word);
      const look = { rx: 0.4, ry: 0.4, rz: -0.24, env: 0, shadow: 1, tilt: 1, light: 2.2 }; // tilted like the brand photography
      if (isTall()) {
        // phone: the whole logo on top, the card centered below it (overlapping only the logo's lower edge), sized
        // to the free space down to the hero text and to the width. The tilted card's projected box is about
        // 0.85·len tall and 0.9·len wide, plus room for the touch tilt.
        const top = wr.y + wr.h * 0.72;
        const bottom = foot.offsetTop - 16; // layout position, unaffected by the scroll tweens
        const avail = Math.max(120, bottom - top);
        const len = Math.min(w * (isMobile() ? 0.74 : 0.6), avail / 0.95);
        return { cx: w / 2, cy: top + avail / 2, len, ...look };
      }
      return {
        cx: wr.x + wr.w * 0.56,               // desktop: over the middle of the logo's wordmark
        cy: wr.y + wr.h * 0.5,
        len: Math.min(w * 0.34, h * 0.62),
        ...look,
      };
    },
    back() {
      const w = stage.clientWidth, h = stage.clientHeight;
      const m = isMobile();
      return {
        cx: w / 2, cy: h * (m ? 0.4 : 0.44),
        len: m ? w * 0.84 : Math.min(w * 0.44, h * 0.78),
        rx: 0.04, ry: Math.PI, rz: 0,
        env: 1.4, shadow: 0.3, tilt: 0.25, light: 0.04,
      };
    },
    dock() {
      // measure the slot with the phone's transform switched off for a moment
      const prev = phone.style.transform;
      phone.style.transform = 'none';
      const r = rel(slot);
      phone.style.transform = prev;
      return {
        cx: r.x + r.w / 2, cy: r.y + r.h / 2, len: r.w,
        rx: 0, ry: Math.PI * 2, rz: 0,
        env: 2.4, shadow: 0, tilt: 0, light: 0,
      };
    },
  };

  // one measurement per refresh
  let cache = {};
  const get = (name) => (cache[name] ||= states[name]());
  ScrollTrigger.addEventListener('refreshInit', () => { cache = {}; });
  const fn = (name, extra = {}) => {
    const o = { ...extra };
    KEYS.forEach((k) => { o[k] = () => get(name)[k]; });
    return o;
  };

  Object.assign(S, states.hero());

  if (reduced) {
    // no spin, no tilt: a soft cut from the hero to the app screen
    S.tilt = 0;
    let showingApp = false;
    const show = (app) => {
      gsap.to([foot, hint], { autoAlpha: app ? 0 : 1, duration: 0.4 });
      gsap.to(word, { opacity: app ? (isMobile() ? 0 : 0.18) : 0.9, duration: 0.4 });
      gsap.to([phone, dock, ...appIn], { autoAlpha: app ? 1 : 0, duration: 0.4 });
      gsap.set(bar, { scaleX: 1 });
      gsap.to(card.canvas || stage.querySelector('canvas'), {
        autoAlpha: 0, duration: 0.2,
        onComplete: () => {
          Object.assign(S, app ? states.dock() : states.hero(), { tilt: 0 });
          gsap.to(stage.querySelector('canvas'), { autoAlpha: 1, duration: 0.3 });
        },
      });
    };
    return ScrollTrigger.create({
      trigger: stage, start: 'top top', end: () => `+=${innerHeight * 1.4}`, pin: true,
      onUpdate(self) {
        const app = self.progress > 0.3;
        if (app !== showingApp) { showingApp = app; show(app); }
      },
      onRefresh() { cache = {}; Object.assign(S, showingApp ? states.dock() : states.hero(), { tilt: 0 }); },
    });
  }

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: stage,
      start: 'top top',
      end: () => `+=${innerHeight * 3.4}`,
      pin: true,
      scrub: 0.9,
      invalidateOnRefresh: true,
    },
  });

  tl
    // hero text leaves
    .to(foot, { autoAlpha: 0, y: -28, duration: 0.7 }, 0)
    .to(hint, { autoAlpha: 0, duration: 0.4 }, 0)
    // flip: straighten, grow, turn 180° to the back; the word darkens
    .fromTo(S, fn('hero'), fn('back', { duration: 3, ease: 'power2.inOut' }), 0)
    .to(word, { opacity: 0.12, duration: 2.2 }, 0.4)
    .fromTo(back, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 2.3)
    .to(back, { autoAlpha: 0, y: -28, duration: 0.6 }, 4.1)
    // dock: the phone rises (opacity 0 → 1, never opaque from the start)
    .fromTo(phone, { autoAlpha: 0, y: () => stage.clientHeight * 0.6 }, { autoAlpha: 1, y: 0, duration: 3, ease: 'power2.out' }, 4.3)
    .fromTo(S, fn('back'), fn('dock', { duration: 3, ease: 'power2.inOut', immediateRender: false }), 4.4)
    .to(word, { opacity: () => (isMobile() ? 0 : 0.2), duration: 1.5 }, 5.5) // phone: the logo sits under the dock title, so it goes
    // app around the card
    .fromTo(appIn, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, stagger: 0.18, duration: 0.7 }, 6.7)
    .fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 0.9 }, 7.2)
    .fromTo(dock, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 7.1)
    .to({}, { duration: 1.4 });

  return tl.scrollTrigger;
}
