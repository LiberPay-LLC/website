// Lead form: client-side validation, honeypot, POST to the endpoint;
// the confirmation only appears after a successful response.
import { submitContact } from '../contact.js';
import { t } from '../i18n/i18n.js';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function leadForm({ form, onDone }) {
  const errBox = form.querySelector('#formError');
  const btn = form.querySelector('button[type="submit"]');
  const label = btn.innerHTML;
  const base = import.meta.env.VITE_API_BASE_URL || (location.hostname === 'liberpay.co' || location.hostname.endsWith('.liberpay.co') ? 'https://liberpay-website-backend.onrender.com/api' : '/api');
  const endpoint = `${base.replace(/\/$/, '')}/contacts`;

  const checks = {
    firstName: (v) => v.trim().length > 0 && v.trim().length <= 59,
    lastName: (v) => v.trim().length > 0 && v.trim().length <= 60,
    email: (v) => EMAIL.test(v.trim()) && v.trim().length <= 120,
    company: (v) => v.trim().length > 0,
    location: (v) => v.trim().length > 0 && v.trim().length <= 120,
    phone: (v) => /^[0-9+()\-. ]{7,30}$/.test(v.trim()),
  };
  const validate = (el) => {
    const fld = el.closest('.fld');
    const ok = el.type === 'checkbox' ? el.checked : (checks[el.name] ? checks[el.name](el.value) : true);
    fld?.classList.toggle('invalid', !ok);
    el.setAttribute('aria-invalid', String(!ok));
    return ok;
  };
  const required = () => [...form.querySelectorAll('[required]')];
  required().forEach((el) => {
    const err = el.closest('.fld')?.querySelector('.err');
    if (err) { err.id ||= `${el.id}-err`; el.setAttribute('aria-describedby', err.id); }
    el.addEventListener('blur', () => { if (el.value || el.type === 'checkbox') validate(el); });
    el.addEventListener('input', () => { if (el.closest('.fld').classList.contains('invalid')) validate(el); });
    el.addEventListener('change', () => { if (el.type === 'checkbox') validate(el); });
  });

  // industry rows pre-select the industry
  document.querySelectorAll('[data-industry]').forEach((a) => a.addEventListener('click', () => {
    const sel = form.querySelector('#f-industry');
    [...sel.options].forEach((o) => { if (o.value === a.dataset.industry) sel.value = o.value; });
  }));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (btn.disabled) return;
    errBox.hidden = true;
    const bad = required().filter((el) => !validate(el));
    if (bad.length) { bad[0].focus(); return; }

    const data = Object.fromEntries(new FormData(form).entries());
    data.consent = form.querySelector('#f-consent').checked;
    // Ignore honeypot submissions without showing a false confirmation.
    if (data.website) return;

    btn.disabled = true; btn.textContent = t('Sending…');
    try {
      await submitContact(endpoint, data);
      onDone();
    } catch (err) {
      errBox.textContent = t('We couldn’t send your request right now. Please try again in a moment, or email us at contact@liberpay.co.');
      errBox.hidden = false;
    } finally {
      btn.disabled = false; btn.innerHTML = label;
    }
  });
}
