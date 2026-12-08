# Teste integrado ao site atual

O workflow `.github/workflows/deploy-pages.yml` publica o frontend atual na raiz e este projeto em `/test-site/`. A política de privacidade da versão de teste fica em `/test-site/privacy-policy/`. As duas páginas de teste têm `noindex, nofollow`; isso não restringe acesso por link.

## Formulário

- Usa `VITE_API_BASE_URL` e envia JSON para `POST /api/contacts`, no backend Flask existente. O workflow reutiliza a variável do repositório; o fallback é `https://liberpay-website-backend.onrender.com/api`.
- Nome e sobrenome viram `name`; empresa vira `company_name`; quantidade de funcionários vira `employee_count`. Localização da empresa foi adicionada porque o backend exige esse dado.
- Setor e quantidade de funcionários continuam opcionais no novo layout; quando omitidos, recebem `Not provided`.
- Cargo, método de pagamento, provedor de folha, mensagem e consentimento são campos opcionais adicionais do backend. Seguem na notificação da equipe e no contexto do registro de e-mail existente. Não são novas colunas de `customers` e não exigem migração SQL.
- O formulário antigo permanece compatível. O backend deve estar atualizado antes de testar o envio do site novo. O Blueprint do Render está configurado com `autoDeploy: true`.
- A confirmação aparece apenas após HTTP 201 e a mensagem de confirmação da API. Falhas preservam os dados para nova tentativa. Não há reenvio automático, evitando notificações duplicadas.
- `api/lead.js` é o adaptador legado fornecido com o projeto e não é usado nesta publicação. Não configurar `LEAD_WEBHOOK_URL` ou `VITE_LEAD_ENDPOINT` para este fluxo.
- O honeypot no navegador não substitui proteção contra spam no servidor.

## Verificação local

Na raiz, com as dependências Python instaladas:

```sh
python -m unittest discover -s backend/tests -v
```

Nesta pasta:

```sh
npm ci
npm test
npm run build
npm run dev
```

O endereço de desenvolvimento inclui `/test-site/`. O proxy `/api` aponta para o backend local em `localhost:10006`.

Os testes de contrato isolam banco e e-mails. Os testes de navegador usam respostas simuladas para não gerar contatos e notificações reais.

## Revisão do código recebido

- Corrigidos caminhos das texturas 3D, logo, navegação interna e retorno da política de privacidade para funcionar na subpasta, inclusive após tradução.
- Corrigida confirmação falsa para envios feitos em menos de 2,5 segundos.
- O formulário e o FAQ são inicializados independentemente do WebGL. Falha na criação do cartão usa uma imagem estática.
- Valores do formulário são escapados nos templates HTML de e-mail.
- Ainda há links pendentes para Terms of Use, Cardholder Agreement e Fee Schedule (`data-pending`).
- Dashboard e telas do aplicativo são ilustrações. `public/img/dashboard.png` ainda não foi fornecido.
- Textos e traduções do emissor, tarifas e política de privacidade seguem as pendências do projeto recebido, registradas em `PENDENCIAS.md`.
- O projeto usa animações WebGL e vídeos grandes; a revisão visual em dispositivos reais continua relevante antes da substituição.

Para retirar a página de teste, remova do workflow os passos de build e cópia do site de teste e publique novamente. O frontend principal permanece independente.
