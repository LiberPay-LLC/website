// Text added or changed in the static site after the original dictionaries.
const rows = [
  ['Everything your workforce needs<br>for a better payment&nbsp;experience.', 'Tudo o que sua equipe precisa<br>para uma experiência de pagamento melhor.', 'Todo lo que tu equipo necesita<br>para una mejor experiencia de pago.'],
  ['Cost calculator', 'Calculadora de custos', 'Calculadora de costos'],
  ['What payday costs you today.', 'Quanto custa o dia de pagamento hoje.', 'Cuánto te cuesta hoy el día de pago.'],
  ['Paper checks and manual payment runs take real time and money. Estimate what distributing pay costs your company today, with your own numbers.', 'Cheques em papel e pagamentos manuais consomem tempo e dinheiro. Use os seus próprios números para estimar quanto a distribuição de salários custa hoje à sua empresa.', 'Los cheques en papel y los pagos manuales consumen tiempo y dinero. Usa tus propios datos para estimar cuánto le cuesta hoy a tu empresa distribuir los salarios.'],
  ['Paydays per month', 'Pagamentos por mês', 'Días de pago al mes'],
  ['Weekly', 'Semanalmente', 'Semanalmente'],
  ['Every two weeks', 'A cada duas semanas', 'Cada dos semanas'],
  ['Twice a month', 'Duas vezes por mês', 'Dos veces al mes'],
  ['Monthly', 'Mensalmente', 'Mensualmente'],
  ['Minutes your team spends per employee, per payday', 'Minutos que sua equipe gasta por colaborador em cada pagamento', 'Minutos que dedica tu equipo por empleado en cada día de pago'],
  ["Your team's hourly cost (USD)", 'Custo por hora da sua equipe (USD)', 'Costo por hora de tu equipo (USD)'],
  ['Cost per paper check: printing, envelope, postage (USD)', 'Custo por cheque: impressão, envelope e postagem (USD)', 'Costo por cheque: impresión, sobre y envío (USD)'],
  ['Payday costs you about', 'O pagamento custa aproximadamente', 'El día de pago te cuesta aproximadamente'],
  ['Team hours lost to payday tasks', 'Horas da equipe gastas com pagamentos', 'Horas del equipo dedicadas a los pagos'],
  ['Cost per year', 'Custo por ano', 'Costo por año'],
  ['Illustrative estimate based on the numbers you enter. Book a demo to see how LiberPay removes most of this work.', 'Estimativa ilustrativa baseada nos valores informados. Agende uma demonstração para saber como a LiberPay elimina grande parte desse trabalho.', 'Estimación ilustrativa basada en los valores ingresados. Agenda una demostración para conocer cómo LiberPay elimina gran parte de este trabajo.'],
  ['Book a Demo', 'Agendar Demo', 'Agenda una Demo'],
  ['<a class="btn btn--ghost" href="#contact">See How LiberPay Works</a>', '<a class="btn btn--ghost" href="#contact">Veja como a LiberPay funciona</a>', '<a class="btn btn--ghost" href="#contact">Descubre cómo funciona LiberPay</a>'],
  ['<a class="btn btn--primary" href="#contact">Find the Right Solution for Your Business <i class="dot" aria-hidden="true"></i></a>', '<a class="btn btn--primary" href="#contact">Encontre a solução ideal para sua empresa <i class="dot" aria-hidden="true"></i></a>', '<a class="btn btn--primary" href="#contact">Encuentra la solución ideal para tu empresa <i class="dot" aria-hidden="true"></i></a>'],
  ['I acknowledge the LiberPay <a href="https://www.liberpay.co/privacy-policy/" target="_blank" rel="noopener">Privacy Policy</a> and agree to be contacted regarding my request.', 'Declaro que li a <a href="https://www.liberpay.co/privacy-policy/?lang=pt-BR" target="_blank" rel="noopener">Política de Privacidade</a> da LiberPay e concordo em ser contatado sobre minha solicitação.', 'Confirmo que leí la <a href="https://www.liberpay.co/privacy-policy/?lang=es-US" target="_blank" rel="noopener">Política de Privacidad</a> de LiberPay y acepto que me contacten sobre mi solicitud.'],
  ['<a href="https://www.liberpay.co/privacy-policy/">Privacy Policy</a>', '<a href="https://www.liberpay.co/privacy-policy/?lang=pt-BR">Política de Privacidade</a>', '<a href="https://www.liberpay.co/privacy-policy/?lang=es-US">Política de Privacidad</a>'],
];

const industries = [
  ['Construction', 'Construção', 'Construcción', 'Salary distribution for contractors and field-based workforces.', 'Distribuição de salários para empreiteiras e equipes em campo.', 'Distribución de salarios para contratistas y equipos de campo.'],
  ['Restaurants &amp; Food Services', 'Restaurantes e alimentação', 'Restaurantes y servicios de alimentación', 'A better payment experience for restaurant and food service teams.', 'Uma experiência de pagamento melhor para equipes de restaurantes e alimentação.', 'Una mejor experiencia de pago para equipos de restaurantes y alimentación.'],
  ['Hospitality', 'Hotelaria', 'Hotelería', 'Workforce payments for hotels, resorts, and hospitality teams.', 'Pagamentos para equipes de hotéis, resorts e hotelaria.', 'Pagos para equipos de hoteles, resorts y hotelería.'],
  ['Cleaning &amp; Facility Services', 'Limpeza e manutenção', 'Limpieza y mantenimiento', 'Workforce payments across multiple locations, on one platform.', 'Pagamentos para equipes em vários locais, em uma única plataforma.', 'Pagos para equipos en varias ubicaciones, en una sola plataforma.'],
  ['Logistics &amp; Transportation', 'Logística e transporte', 'Logística y transporte', 'Salary distribution for mobile and distributed workforces.', 'Distribuição de salários para equipes móveis e distribuídas.', 'Distribución de salarios para equipos móviles y distribuidos.'],
  ['Staffing Agencies', 'Agências de trabalho temporário', 'Agencias de empleo temporal', 'Centralized, flexible salary distribution for dynamic workforces.', 'Distribuição de salários centralizada e flexível para equipes dinâmicas.', 'Distribución de salarios centralizada y flexible para equipos dinámicos.'],
  ['Healthcare', 'Saúde', 'Salud', 'A better payment experience for healthcare teams.', 'Uma experiência de pagamento melhor para equipes de saúde.', 'Una mejor experiencia de pago para equipos de salud.'],
  ['Manufacturing', 'Indústria', 'Manufactura', 'Modern workforce payments for factories and industrial operations.', 'Pagamentos modernos para equipes de fábricas e operações industriais.', 'Pagos modernos para equipos de fábricas y operaciones industriales.'],
  ['Security Services', 'Serviços de segurança', 'Servicios de seguridad', 'Salary distribution for teams working across multiple locations.', 'Distribuição de salários para equipes que trabalham em vários locais.', 'Distribución de salarios para equipos que trabajan en varias ubicaciones.'],
];

industries.forEach(([value, pt, es, description, ptDescription, esDescription], index) => {
  const row = (title, text, cta) => `<a href="#contact" data-industry="${value}"><span class="ind__n">${String(index + 1).padStart(2, '0')}</span><b>${title}</b><span class="ind__d">${text}</span><span class="ind__go">${cta}</span></a>`;
  rows.push([row(value, description, 'Talk to us'), row(pt, ptDescription, 'Fale conosco'), row(es, esDescription, 'Habla con nosotros')]);
});

const attrs = [
  ['Business owner holding his phone, smiling', 'Empresário sorrindo enquanto segura o celular', 'Empresario sonriendo mientras sostiene su teléfono'],
  ['Logistics manager on the phone in a warehouse', 'Gerente de logística ao telefone em um armazém', 'Gerente de logística al teléfono en un almacén'],
  ['Restaurant owner smiling in his restaurant', 'Dono de restaurante sorrindo em seu estabelecimento', 'Dueño de restaurante sonriendo en su establecimiento'],
];

export default Object.fromEntries(['pt', 'es'].map((lang, index) => [lang, {
  units: Object.fromEntries(rows.map(row => [row[0], row[index + 1]])),
  attrs: Object.fromEntries(attrs.map(row => [row[0], row[index + 1]])),
}]));
