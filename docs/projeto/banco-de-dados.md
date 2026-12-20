# Banco de dados e querys

Supabase (projeto da Guilda), acessado **só pelo porteiro** na Vercel com a
credenciais em variáveis de ambiente. Acesso público direto revogado.
Nenhum segredo neste repositório.

## Tabelas

| Tabela | Uso |
| --- | --- |
| `scores` | recordes por jogador e jogo (`player`, `game`, `points`, `updated_at`) |
| `mensagens` | contato do site (`nome`, `assunto`, `mensagem`, `criado_em`, `visto`) |
| `usuarios` | usuários do controle (`nome`, `email`, senha só como hash, `perfil`, `ativo`, `criado_em`) |

## Scripts em `querys/`

| Arquivo | O que faz |
| --- | --- |
| `supabase-placar.sql` | cria a tabela `scores` |
| `supabase-contato.sql` | cria a tabela `mensagens` |
| `supabase-fechar.sql` | fecha o acesso público direto ao banco |
| `supabase-usuarios.sql` | cria `usuarios` e a coluna `visto` em `mensagens` |

Rodar no SQL Editor do Supabase quando necessário. Mudança de variável de
ambiente na Vercel exige redeploy para valer.
