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

Toda ordenação é simétrica: recente/antigo, A–Z/Z–A, mais/menos pontos,
mais/menos jogados/engajado. Cards mobile com rótulos aproveitando o espaço e
cabendo na tela; vazio em uma linha só ("Nenhum registro/mensagem/usuário
encontrado."). Ícones SVG em todos os botões (texto no desktop e no mobile
onde couber) e setas nos dois lados do carrossel do menu superior.

## Autenticação

Administrador principal via variáveis de ambiente da Vercel (valores nunca no
git nem no chat): `CONTROLE_EMAIL`, `CONTROLE_SENHA_HASH` (hash PBKDF2, nunca a
senha) e `CONTROLE_SECRET` (assina a sessão). Usuários cadastrados no painel
ficam na tabela `usuarios` (ver [usuarios.md](usuarios.md)); só ativos com
perfil Administrador entram. A API é `js/api/controle.js` (entrada em
`api/controle.js`).
