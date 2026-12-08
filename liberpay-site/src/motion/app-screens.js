// Employee app: the phone moves through the screens; the list on the left picks a screen.
export function appScreens({ section, reduced }) {
  const screens = [...section.querySelectorAll('.scr')];
  const tabs = [...section.querySelectorAll('[data-screen]')];
  let i = 0, timer = null, visible = false;
  const show = (n) => {
    i = (n + screens.length) % screens.length;
    screens.forEach((s, k) => s.classList.toggle('is-on', k === i));
    tabs.forEach((t, k) => t.setAttribute('aria-selected', String(k === i)));
  };
  const start = () => { if (reduced || timer || !visible) return; timer = setInterval(() => show(i + 1), 3200); };
  const stop = () => { clearInterval(timer); timer = null; };
  tabs.forEach((t, k) => {
    t.addEventListener('click', () => { stop(); show(k); });
    t.addEventListener('mouseenter', () => { stop(); show(k); });
    t.addEventListener('mouseleave', start);
  });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }, { threshold: 0.3 }).observe(section);
  show(0);
}
