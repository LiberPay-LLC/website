# Site LiberPay: pendências

> **Atualização da integração:** o formulário já foi conectado ao backend Flask existente em `/api/contacts`; não depende mais do webhook de CRM citado abaixo. A publicação de teste e as verificações estão documentadas em [INTEGRACAO.md](INTEGRACAO.md).

## O que a LiberPay ainda precisa enviar ou confirmar

| # | Item | Onde entra no código |
|---|---|---|
| 1 | ~~Portais~~ Feito: **Company Portal** e **Employee Portal** abrem o app LiberPay (o único da LiberPay LLC nas lojas): App Store, ou Google Play em celulares Android. Se existir um portal web para empresas, é só trocar o link | `index.html` (menu Log In e rodapé), `src/main.js` |
| 2 | Links dos **Terms of Use**, **Cardholder Agreement** e **Fee Schedule**. A **Privacy Policy** já está no site em `/privacy-policy/` (texto copiado de liberpay.co, vigente desde 9 de abril de 2026; se o jurídico mudar o texto, atualize esta página) | `data-pending="terms-url"`, `"cardholder-agreement-url"`, `"fee-schedule-url"`; política em `privacy-policy/index.html` |
| 3 | ~~Link oficial do **WhatsApp**~~ Feito: o ícone do rodapé abre https://wa.me/message/4TUASVREKNT4J1 (o link do QR code da conta LiberPay Corporate) | `index.html`, rodapé |
| 4 | **CRM**: o endpoint que recebe os leads (HubSpot, Salesforce, Pipedrive, Zapier/Make…) | variável `LEAD_WEBHOOK_URL` no servidor (e `LEAD_WEBHOOK_TOKEN`, se precisar); veja `api/lead.js` |
| 5 | **Confirmar o texto do emissor** (Sunrise Banks N.A., Member FDIC…). Copiei do site atual; precisa ser aprovado pelo jurídico/banco emissor | rodapé do `index.html` |
| 6 | **Print real do dashboard** (sem dados reais de clientes) | salvar como `public/img/dashboard.png`: ele substitui a ilustração automaticamente |
| 7 | **Telas reais do app** | as 5 telas em `#mobile-app` e o celular do hero são ilustrações marcadas como "sample data" |
| 8 | Arte oficial do **verso do cartão** (a que usei vem do projeto de vídeos) | `public/img/card-back.png` (mesma proporção da frente, 1712×1080) |
| 9 | **Logo em SVG** (estou usando o PNG branco) | `public/img/logo-white.png` |
| 10 | ~~Links das lojas~~ Feito: botões App Store e Google Play na seção do app; o Employee Portal abre o Google Play em celulares Android e a App Store nos demais | `index.html` (`data-store`), `src/main.js` |
| 12 | (opcional) **Arquivo oficial do logo do Sunrise Banks**: o do rodapé foi recortado do site do banco (`public/img/sunrise-banks.png`); se o banco mandar o arquivo oficial (SVG), é só substituir | `public/img/sunrise-banks.png` |
| 11 | (opcional) **Fotos dos setores**: nenhuma foi usada, para evitar imagens não oficiais | seção `#industries` |

Todos os links pendentes têm `href="#"` e não navegam (ficam bloqueados em `reveals.js`). Procure por `data-pending` para achar todos.

## O que ficou da demo Lastro
- **Estrutura e animações**: o cartão 3D que gira e encaixa no app, a palavra gigante do hero (aqui, o logo LiberPay), as seções fixadas na rolagem, as linhas finas. Isso é intencional.
- A pasta `lastro-demo/` é só a demo de referência; não faz parte do site LiberPay e pode ser apagada.
- Não sobrou nenhum texto, número ou foto da Lastro no site LiberPay (as seções de gerente, planos, câmbio e investimentos foram removidas).

## Decisões tomadas
- Fonte **Manrope** (do guia de estilo) no lugar da Montserrat/Open Sans do site antigo; IBM Plex Mono nos rótulos pequenos.
- Cores do guia: fundo preto, prata `#D8DCE3`, azul `#393CE1` com o degradê usado com moderação.
- O cartão oficial não foi redesenhado: o modelo 3D usa a arte original do cartão como textura.
- Nenhum depoimento, número, parceria ou texto regulatório inventado. ADP, Paychex, QuickBooks, Gusto e Paycor aparecem só como exemplos, com o aviso de que não há parceria.

## Antes de publicar
- `npm run build` → a pasta `dist/` é o site estático.
- O formulário envia para `/api/lead`. Na **Vercel**, a pasta `api/` já funciona como função. Em outro servidor, adapte o `api/lead.js` (é Web-standard: Request → Response) ou defina `VITE_LEAD_ENDPOINT` apontando para outro endpoint.
- Opcional: comprimir `public/img/card-front.png` (825 KB) para WebP.

## Filme da marca
- Fonte: `Edição com IA Liberpay/video2liberpay.mp4` (56 s). Comprimido em `public/video/`: `liberpay-film-1080.mp4` (11.7 MB, desktop), `liberpay-film-720.mp4` (5.6 MB, celular) e `liberpay-film-poster.jpg`.
- Fica depois de Industries. Toca sem som e em loop enquanto está na tela; "Watch the film" recomeça do 0:00 com som e controles.
- Se trocar o vídeo, gere os arquivos de novo com os mesmos nomes (comandos ffmpeg: CRF 25 a 1080p, CRF 26 a 720p, `-movflags +faststart`).

## Idiomas (EN · PT · ES)
- O seletor fica no topo (ao lado do menu no PC; ao lado do botão de menu no celular) e no rodapé. Vale para o site inteiro, incluindo a Privacy Policy.
- Ordem de escolha: `?lang=` no link (`en-US`, `pt-BR`, `es-US`, o mesmo formato do site atual), depois a última escolha do visitante, depois o idioma do navegador. Sem nada disso, abre em inglês.
- O HTML continua em inglês; as traduções ficam em `src/i18n/pt.js` e `src/i18n/es.js` (página inicial) e `src/i18n/privacy.js` (política). **Se mudar um texto do `index.html`, atualize a chave nos dois arquivos**; em desenvolvimento, o console avisa o que ficou sem tradução.
- O formulário envia os campos de seleção sempre em inglês, para o CRM receber tudo igual.
- **Revisão do jurídico:** o texto do emissor no rodapé (Sunrise Banks / Mastercard), as respostas sobre tarifas e elegibilidade e a **Privacy Policy em espanhol** foram traduzidos por mim (o site atual não tem versão em espanhol). A Privacy Policy em português é a oficial do site atual.
