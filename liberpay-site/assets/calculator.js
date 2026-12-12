import { LANGS } from './i18n.js';

export function initCalculator() {
  const fields = ['calc-emp', 'calc-freq', 'calc-min', 'calc-hour', 'calc-check'].map(id => document.getElementById(id));
  if (fields.some(field => !field)) return;
  const calculate = () => {
    const lang = document.documentElement.dataset.lang || 'en';
    const locale = LANGS[lang].param;
    const month = {en: 'month', pt: 'mês', es: 'mes'}[lang];
    const [employees, frequency, minutes, hourlyCost, checkCost] = fields.map(field => Math.max(0, Number(field.value) || 0));
    const hours = employees * minutes * frequency / 60;
    const total = hours * hourlyCost + employees * frequency * checkCost;
    const money = value => new Intl.NumberFormat(locale, {style: 'currency', currency: 'USD', maximumFractionDigits: 0}).format(value);
    document.getElementById('calc-month').textContent = `${money(total)} / ${month}`;
    document.getElementById('calc-hours').textContent = `${new Intl.NumberFormat(locale, {maximumFractionDigits: 1}).format(hours)} h / ${month}`;
    document.getElementById('calc-year').textContent = money(total * 12);
  };
  fields.forEach(field => {
    field.addEventListener('input', calculate);
    field.addEventListener('change', calculate);
  });
  document.addEventListener('liberpay:language', calculate);
  calculate();
}
