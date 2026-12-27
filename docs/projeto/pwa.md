# App instalável (PWA)

A Guilda pode ser instalada na tela inicial como aplicativo (nome curto
"Guilda", ícone do escudo, tela cheia sem barra do navegador).

- `manifest.webmanifest`: nome, `short_name`, `display: standalone`,
  `start_url`/`scope` na raiz (links diretos `?<jogo>` funcionam dentro
  do app), cores `#17102b`.
- Ícones PNG (192, 512, maskable e apple-touch 180) servidos por
  `api/icone.js` (implementação em `js/api/icone.js`) decodificando
  base64, porque o push do GitHub só aceita texto UTF-8.
- `sw.js` (raiz, servido sem cache via `vercel.json`): HTML rede-primeiro
  com cache só de reserva offline — o jogo do dia aparece na hora;
  CSS/JS com `?v=` em cache pela versão; `/api/*` nunca em cache;
  vídeos da Publicidade fora do cache.
- `js/pwa.js`: registra o service worker e mostra o convite — faixa
  dispensável no mobile (botão Instalar no Android/Chrome via
  `beforeinstallprompt`; dica Compartilhar → Adicionar à Tela de Início
  no iPhone/Safari) e botão "Instalar app" na navegação do desktop.
  "Agora não" esconde a faixa por 24h (volta no dia seguinte) e o botão "Instalar app" fica no rodapé nesse meio-tempo; o convite some quando o app
  já está instalado/aberto como app e em tela cheia. O `/controle`
  fica fora do convite.
