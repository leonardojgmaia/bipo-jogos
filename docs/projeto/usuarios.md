# Usuários e perfis

Tabela `usuarios` no Supabase (criada por `querys/supabase-usuarios.sql`):
`id`, `nome`, `email` (único), `senha_hash` (só hash PBKDF2 — nunca a senha),
`perfil` (`Administrador` ou `Jogador`), `ativo`, `criado_em`. RLS ligado, sem
acesso público; grants só para `service_role`, e todo acesso passa pelo
porteiro (`js/api/controle.js`) com a chave secreta na Vercel.

- **Administrador:** acessa o `/controle` (se ativo).
- **Jogador:** pode ser cadastrado/gerenciado agora; o login no site principal
  é futuro, ainda não implementado.

No painel: filtro por perfil/status e pesquisa, adicionar em modal pelo botão
"+ Adicionar" ao lado do título "Usuários" (modal trava a rolagem do fundo),
suspender/ativar, remover e trocar perfil. No card, Status à esquerda e Perfil
à direita, ao lado do Status (não do nome), sem cortar o texto do perfil.
