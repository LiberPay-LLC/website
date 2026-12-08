# Site LiberPay — guia para o TI

> **Integração atual:** este projeto agora é publicado em `/test-site/` pelo GitHub Pages e envia contatos ao backend Flask existente. Consulte [INTEGRACAO.md](INTEGRACAO.md). As instruções abaixo sobre Vercel e webhook descrevem a entrega original e não se aplicam ao ambiente de teste integrado.

Site novo da LiberPay (página inicial + Privacy Policy), em **inglês, português e espanhol**. É um site estático feito com **HTML, CSS e JavaScript** (sem React/WordPress), montado pelo **Vite**. A única parte que roda no servidor é a função do formulário de contato (`api/lead.js`).

O que ainda falta da LiberPay (links, textos para o jurídico revisar, CRM) está em **[PENDENCIAS.md](PENDENCIAS.md)**.

## Rodar no computador

Precisa do **Node.js 20.19+ ou 22.12+**.

```bash
npm install      # baixa as dependências (a pasta node_modules não vai no zip)
npm run dev      # abre em http://localhost:5173
npm run build    # gera o site final na pasta dist/
npm run preview  # mostra a pasta dist/ como ficará no ar
```

## Colocar no ar no lugar do site atual

O resultado do `npm run build` é a pasta **`dist/`**: são só arquivos (HTML, CSS, JS, imagens e vídeo).

**Opção recomendada — Vercel** (o formulário já funciona lá sem mudar nada):
1. Importar este projeto na Vercel (pelo GitHub ou com `npx vercel`). Framework: Vite. Build Command: `npm run build`. Output: `dist`.
2. Em *Settings → Environment Variables*, criar as variáveis do formulário (abaixo).
3. Em *Settings → Domains*, adicionar o domínio da LiberPay e trocar o DNS no registrador do domínio, conforme a Vercel indicar.

**Outra hospedagem:** enviar o conteúdo de `dist/` substituindo o site antigo (faça backup antes). O formulário envia para `/api/lead`: a hospedagem precisa rodar `api/lead.js` como função (é JavaScript padrão Web, `Request → Response`; Netlify, Cloudflare ou Node precisam de um pequeno adaptador), **ou** defina `VITE_LEAD_ENDPOINT` no build apontando para outro endpoint que receba o JSON.

### Variáveis do formulário (no servidor, nunca no código)

| Variável | Obrigatória | O que é |
|---|---|---|
| `LEAD_WEBHOOK_URL` | sim | Endpoint do CRM/automação que recebe o lead em JSON (HubSpot, Salesforce, Pipedrive, Zapier, Make, n8n…) |
| `LEAD_WEBHOOK_TOKEN` | não | Enviado como `Authorization: Bearer <token>` ao webhook |
| `ALLOWED_ORIGIN` | não | Ex.: `https://liberpay.co`; recusa envios de outros domínios |

Sem `LEAD_WEBHOOK_URL`, o formulário mostra a mensagem de erro (a função responde 503). O formulário tem proteção contra robôs (campo escondido e tempo mínimo) e descarta campos desconhecidos.

## Onde mexer

| O quê | Onde |
|---|---|
| Textos da página (em inglês) | `index.html` |
| Traduções PT / ES da página | `src/i18n/pt.js`, `src/i18n/es.js` |
| Privacy Policy (inglês) e traduções | `privacy-policy/index.html`, `src/i18n/privacy.js` |
| Visual de cada seção | `src/sections/*.css`; cores e fontes em `src/styles/tokens.css` |
| Animações (cartão 3D, rolagem) | `src/motion/` |
| Imagens, vídeo, logo | `public/img/`, `public/video/` |
| Arte da frente do cartão | `public/img/card-front.png`, gerada a partir de `tools/card-texture/card-front.html` |

### Idiomas — importante
- A página é escrita em inglês no `index.html`. Ao abrir, o script troca cada texto pela tradução, procurando pelo **HTML em inglês daquele trecho**.
- **Se mudar um texto em inglês no `index.html`, mude a mesma chave em `pt.js` e `es.js`**. Senão, aquele trecho aparece em inglês nas outras línguas. Em `npm run dev`, o console do navegador lista o que ficou sem tradução.
- O seletor EN · PT · ES fica no topo e no rodapé. O link direto numa língua é `?lang=en-US`, `?lang=pt-BR` ou `?lang=es-US` (o mesmo formato do site atual). A escolha fica salva no navegador do visitante.

### Regras da marca
- O nome **LiberPay** nunca é digitado como título ou logo: sempre a imagem do logo (`public/img/logo-white.png`).
- O cartão é a arte oficial; não redesenhar.
- Sem depoimentos, números ou parcerias inventados. ADP, Paychex, QuickBooks, Gusto e Paycor aparecem só como exemplos, com o aviso de que não há parceria.

## Depois de publicar
- Os endereços `liberpay.co/privacy-policy/` e `?lang=…` continuam funcionando como no site atual.
- O vídeo é pesado (`public/video/`); se a hospedagem cobrar por tráfego, vale servir com cache longo.
- Opcional: converter `public/img/card-front.png` para WebP.
