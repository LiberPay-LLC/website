// Fits the giant logo (an <img>) to a width, optionally capped by a height.
export function fitWord(el, width, { maxH = Infinity } = {}) {
  const ratio = (el.naturalWidth || el.width || 1360) / (el.naturalHeight || el.height || 370);
  const w = Math.min(width, maxH * ratio);
  el.style.width = `${w}px`;
  el.style.height = 'auto';
  return w;
}
