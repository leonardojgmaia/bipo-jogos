# Publicação e rotina diária

- Repositório único oficial; site na Vercel com deploy automático a cada commit
  na `main`: https://guildadejogos.vercel.app/ (controle em `/controle`).
  Não existe outra versão mantida.
- **Jogo do dia:** rotina diária de manhã (por volta das 9h49) cria o próximo
  jogo da fila "Em breve", publica direto (sem esperar prévia), coloca um
  "Em breve" novo por último/mais à direita da fila e avisa o Leonardo.
  Fila atual: **Balão** (próximo) > Foguete > Farol.
- **Ajustes pedidos na conversa:** só vão para o GitHub depois de o Leonardo
  aprovar a prévia (imagem renderizada localmente).
- Cache: todos os assets com `?v=<versão>` no `index.html`/`controle.html`;
  subir a versão a cada publicação para não servir JS/CSS velho.
- Antes de prévia/publicação, verificar no site publicado: o código do jogo
  entrou, todo `$('id')` existe no HTML, o Começar funciona, dia e noite,
  tela cheia e contraste. (Lições: jogo já foi publicado sem o JS, Começar já
  nasceu travado por id inexistente e por variável global duplicada — nunca
  remover o Começar como atalho de correção.)
- Jogo novo entra como arquivo próprio em `js/jogos/` + `<script>` no index +
  entrada em `pausaDefs`, placar, som e carrosséis da biblioteca e do placar,
  capa dia/noite própria, limite de pontos no porteiro se preciso e doc em `docs/<nome>/`.
