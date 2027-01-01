# Banco de dados e querys

Supabase (projeto da Guilda), acessado **só pelo porteiro** na Vercel.
Endereço e chave secreta ficam nas variáveis de ambiente `SUPABASE_URL` e
`SUPABASE_SECRET_KEY` (valores nunca neste repositório); sem uma das duas, o
porteiro responde só erro genérico. Acesso público direto (anon) revogado;
grants apenas para `service_role`.

## Tabelas

| Tabela | Uso |
| --- | --- |
| `scores` | recordes por jogador e jogo (`player`, `game`, `points`, `updated_at`) |
| `mensagens` | contato do site (`nome`, `assunto`, `mensagem`, `criado_em`, `visto`) |
| `usuarios` | usuários do controle (`nome`, `email`, `senha_hash` PBKDF2, `perfil`, `ativo`, `criado_em`) |

## Scripts em `querys/`

| Arquivo | O que faz |
| --- | --- |
| `supabase-placar.sql` | cria a tabela `scores` |
| `supabase-contato.sql` | cria a tabela `mensagens` |
| `supabase-fechar.sql` | fecha o acesso público direto e dá os grants ao `service_role` |
| `supabase-usuarios.sql` | cria `usuarios`, grants e a coluna `visto` em `mensagens` |

Rodar no SQL Editor do Supabase quando necessário. Mudança de variável de
ambiente na Vercel exige redeploy para valer.
