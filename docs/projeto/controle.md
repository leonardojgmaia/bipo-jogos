# Controle administrativo (/controle)

Página separada em https://guildadejogos.vercel.app/controle — sem link no
`index.html`, `noindex`, nunca chamada de "admin". Só o perfil **Administrador**
acessa; **Jogador** é para o futuro login no site principal (ainda não existe).

- `controle.html` + `css/controle.css` + `js/controle.js` (HTML só com marcação).
- Topo igual ao da página de jogos (escudo, "Controle da Guilda", dia/noite com
  os mesmos ícones sol/lua, nome do usuário vindo do cadastro — nunca fixo no
  código — e Sair alinhados à direita, sem mostrar perfil; Sair só ícone no
  mobile, texto no desktop), fixo ao rolar, menu/Sair escondidos deslogado,
  cores do dia certas, aba selecionada identificável também no dia.
- Login e-mail + senha, com olhinho para desocultar a senha.
- **Sem configuração pública:** a antiga caixa "Primeira configuração" foi
  removida. Sem as variáveis da Vercel, quem tenta entrar vê só o erro genérico
  de login. O gerador privado de hash fica com o Leonardo para resetar a senha.

## Abas (nesta ordem)

1. **Dashboard** — gráficos de pizza/barras: engajamento de jogadores,
   preferência de jogos, crescimento de jogadores, crescimento de jogos e
   quantidade de mensagens.
2. **Mensagens** — pesquisa/filtros/ordenação; marca vista/não vista com botões
   "Marcar como vista/não vista" (olho aberto/fechado) e filtro próprio.
3. **Ranking** — pesquisa/filtros (inclusive data)/ordenação.
4. **Jogos** — mais/menos jogados pela quantidade de registros do ranking, com
   recorde e "Jogador recorde", sem listar cada registro; primeiro/último
   registro e primeiro/último jogador lado a lado.
5. **Jogadores** — mais/menos engajado; primeiro/último jogo lado a lado e
   primeiro registro.
6. **Usuários** — ver [usuarios.md](usuarios.md).
7. **Publicidade** — vídeo e texto do status de cada jogo (compartilhar,
   copiar, baixar); arquivos em `publicidade/` em base64 (`.b64`).
8. **Gráfica** — downloads da propaganda impressa e digital (cartão, A4, A3,
   status vertical, banners animados e código HTML para outros sites);
   arquivos em `grafica/` em base64 (`.b64`), lista em `js/grafica.js`.
   Os GIFs são servidos por `api/propaganda.js`
   (`?banner=728x90` ou `?banner=300x250`) para o código colado em outro
   site apontar para a própria Guilda.
9. **Atualizações** — histórico técnico completo; **Estado** — estado atual.

Toda ordenação é simétrica: recente/antigo, A–Z/Z–A, mais/menos pontos,
mais/menos jogados/engajado. Cards mobile com rótulos aproveitando o espaço e
cabendo na tela; vazio em uma linha só ("Nenhum registro/mensagem/usuário
encontrado."). Ícones SVG em todos os botões (texto no desktop e no mobile
onde couber) e setas nos dois lados do carrossel do menu superior.

## Autenticação

Administrador principal via variáveis de ambiente da Vercel (valores nunca no
git nem no chat): `CONTROLE_EMAIL` (identifica o administrador principal),
`CONTROLE_SENHA_HASH` (hash PBKDF2 da senha dele, nunca a senha),
`CONTROLE_SECRET` (assina o token da sessão) e `CONTROLE_NOME` opcional
(nome exibido quando não há cadastro correspondente). Usuários cadastrados no painel
ficam na tabela `usuarios` (ver [usuarios.md](usuarios.md)); só ativos com
perfil Administrador entram. A API é `js/api/controle.js` (entrada em
`api/controle.js`).
