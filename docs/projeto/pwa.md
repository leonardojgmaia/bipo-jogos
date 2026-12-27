# App instalável (PWA)

A Guilda pode ser instalada na tela inicial como aplicativo (nome curto
"Guilda", ícone do escudo, tela cheia sem barra do navegador).

- `manifest.webmanifest`: nome, `short_name`, `display: standalone`,
  `start_url`/`scope` na raiz (links diretos `?<jogo>` funcionam dentro
  do app), cores `#2c1f57`.
- Ícones PNG (192, 512, maskable e apple-touch 180) servidos por
  `api/icone.js` (implementação em `js/api/icone.js`) decodificando
  base64, porque o push do GitHub só aceita texto UTF-8. O desenho
  tem fundo roxo até a borda, sem margem escura, e o desenho
  (mesmo escudo/dado/estrela do favicon) a 88% do tamanho, pra o
  brasão não cortar nos recortes do Android. Ao trocar
  o desenho, subir o `v=` das URLs dos ícones (manifesto e
  apple-touch-icon) pra furar o cache.
- `sw.js` (raiz, servido sem cache via `vercel.json`): HTML rede-primeiro
  com cache só de reserva offline — o jogo do dia aparece na hora;
  CSS/JS com `?v=` em cache pela versão; `/api/*` nunca em cache;
  manifesto sem cache (servidor e service worker rede-primeiro),
  senão o Chrome lê manifesto/ícones antigos na tela de instalação;
  vídeos da Publicidade fora do cache.
- `js/pwa.js`: registra o service worker e mostra o convite — faixa
  dispensável no mobile (botão Instalar no Android/Chrome via
  `beforeinstallprompt`; dica Compartilhar → Adicionar à Tela de Início
  no iPhone/Safari) e botão "Instalar" com ícone SVG (`#i-instalar`) na linha dos botões amarelos do desktop, entre Sair e Administrador.
  "Agora não" esconde a faixa por 24h (volta no dia seguinte) e o link "Instalar a Guilda" fica no rodapé nesse meio-tempo; o convite some quando o app
  já está instalado/aberto como app e em tela cheia. O `/controle`
  fica fora do convite.
