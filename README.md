# CineClub Indie · Frontend

O **Guia do CineClub** ajuda visitantes de um cinema de rua fictício a conhecer as sessões, comparar os planos do Clube e planejar a visita. No desktop, o chat abre ao lado do cartaz. No celular, ele ocupa a tela inteira.

O frontend usa React, TypeScript e Vite. A busca na base de conhecimento e a geração das respostas ficam no [backend Java com Spring Boot](https://github.com/Thiago-Tolosa/semantic_chatbot_api).

## Demonstração

[![Demo online](https://img.shields.io/badge/demo-online-success)](https://cineclub-indie-frontend.vercel.app/)

Acesse a aplicação publicada na Vercel: [**CineClub Indie — abrir demonstração**](https://cineclub-indie-frontend.vercel.app/).

## Organização do código

- `src/App.tsx`: composição da página, tema e abertura do chat.
- `src/components/`: componentes visuais reutilizáveis (`ChatPanel`, `MessageBubble`, `ThemeToggle` e `Icon`).
- `src/api.ts`: cliente HTTP da API e validação da resposta.
- `src/types.ts`: tipos compartilhados das mensagens e do contrato da API.
- `src/style.css`: identidade visual responsiva.
- `.env.example`: configuração pública da origem do backend (`VITE_API_BASE_URL`).

Pra experimentar, clique em **Conversar com o Guia** e pergunte “Como funciona a Sessão Secreta?”. Depois, mande “E quanto custa?” para ver uma resposta que usa o contexto da conversa.

## Desenvolvimento local

Use Node.js 24 e npm. Configure e inicie o backend conforme o [README da API](https://github.com/Thiago-Tolosa/semantic_chatbot_api#rodando-localmente). Em seguida, rode na raiz do frontend:

```sh
npm ci
npm run dev
```

Para validar o TypeScript sem gerar arquivos, use `npm run typecheck`.

Abra [http://127.0.0.1:5173](http://127.0.0.1:5173). O Vite encaminha as chamadas de `/api` para `http://127.0.0.1:8080`. Se a API rodar em outra porta ou endereço, copie [`.env.example`](.env.example) para `.env.local` e ajuste `VITE_API_BASE_URL`. Reinicie o Vite após a mudança.

Se o Guia aparecer como indisponível, abra [http://127.0.0.1:8080/api/v1/health](http://127.0.0.1:8080/api/v1/health) para verificar se o backend local está no ar.

## Conversa e histórico

O chat envia `POST /api/v1/messages` com a pergunta em `message` e até oito mensagens anteriores em `history`, identificadas como `visitor` ou `bot`. A API devolve o texto em `answer`.

As mensagens ficam na memória da aba. Voltar ao cartaz preserva a conversa. Finalizar, fechar ou recarregar a aba apaga o histórico. Só a preferência de tema é salva no navegador.

## Build e publicação

1. Configure `VITE_API_BASE_URL` com a origem HTTPS pública do backend antes do build, sem acrescentar `/api/v1/messages`. Essa URL fica visível no JavaScript entregue ao navegador. Configure a chave do Gemini somente no backend.
2. Coloque a origem do frontend em `CORS_ALLOWED_ORIGINS` no backend, por exemplo `https://cineclub.example.com`.
3. Rode `npm ci` e `npm run build`. A pasta de saída é `dist/`. Para conferir o build localmente, rode `npm run preview`.

## Licença e créditos

O código usa a [licença MIT](LICENSE). As fontes [Figtree](public/licenses/Figtree-OFL.txt) e [Fraunces](public/licenses/Fraunces-OFL.txt) usam a SIL Open Font License. A arte do cartaz e o fundo foram gerados com ImageGen para o projeto.
