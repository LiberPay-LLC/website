// Accordion: one open at a time, keyboard friendly (buttons + aria-expanded).
export function faq(root) {
  const items = [...root.querySelectorAll('.acc__item')];
  items.forEach((item, k) => {
    const b = item.querySelector('button');
    const panel = item.querySelector('.acc__a');
    const id = `faq-a-${k}`;
    panel.id = id; panel.setAttribute('role', 'region');
    b.setAttribute('aria-controls', id);
    b.addEventListener('click', () => {
      const on = !item.classList.contains('open');
      items.forEach((o) => { o.classList.remove('open'); o.querySelector('button').setAttribute('aria-expanded', 'false'); });
      item.classList.toggle('open', on);
      b.setAttribute('aria-expanded', String(on));
      setTimeout(() => window.dispatchEvent(new Event('liberpay:layout')), 450);
    });
  });
}
