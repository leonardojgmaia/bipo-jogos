# Usuários e perfis

Tabela `usuarios` no Supabase (criada por `querys/supabase-usuarios.sql`):
`id`, `nome`, `email` (único), `senha_hash` (só hash PBKDF2 — nunca a senha),
`perfil` (`Administrador` ou `Jogador`), `ativo`, `avatar` (id classe+sexo,
padrão `humano-homem`, ver `avatares.md`), `criado_em`. RLS ligado, sem
acesso público; grants só para `service_role`, e todo acesso passa pelo
porteiro (`js/api/controle.js`) com a chave secreta na Vercel.

- **Administrador:** acessa o `/controle` (se ativo).
- **Jogador:** pode ser cadastrado/gerenciado agora; o login no site principal
  é futuro, ainda não implementado.

No painel: filtro por perfil/status e pesquisa, adicionar em modal pelo botão
"+ Adicionar" ao lado do título "Usuários" (modal trava a rolagem do fundo),
suspender/ativar, remover e trocar perfil. Não há coluna Status: o botão
Suspender/Ativar indica a situação (e o filtro por status continua), com
Ativar e Suspender sempre do mesmo tamanho. No card mobile, Perfil ocupa a
largura toda, sem cortar o texto do perfil.
