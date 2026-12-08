// Entry for the legal pages (privacy-policy/): same fonts and tokens as the home page, no 3D or scroll motion.
import '@fontsource-variable/manrope';
import '@fontsource/ibm-plex-mono/400.css';

import './styles/tokens.css';
import './styles/base.css';
import './sections/legal.css';
import './sections/langs.css';

import { applyLanguage, takeSavedScroll, revealPage } from './i18n/i18n.js';
import { scopeNavigation } from './paths.js';
import privacy from './i18n/privacy.js';

applyLanguage(undefined, privacy);
const savedScroll = takeSavedScroll();
if (savedScroll) scrollTo(0, savedScroll);
revealPage();

// the home link keeps the chosen language
scopeNavigation();
document.querySelectorAll('.legal-nav a').forEach((a) => {
  if (a.pathname === import.meta.env.BASE_URL) a.search = location.search;
});
