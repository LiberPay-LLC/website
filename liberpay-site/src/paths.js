export const sitePath = (path = '') => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

// Run after translation, since translated HTML contains navigation links too.
export function scopeNavigation() {
  document.querySelectorAll('a[href="/"], a[href^="/privacy-policy/"]').forEach((link) => {
    link.setAttribute('href', sitePath(link.getAttribute('href')));
  });
}
