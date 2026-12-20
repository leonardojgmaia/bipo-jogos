# Mensagens e contato

Seção "Sobre o criador" pelo botão "i" no topo (nome, telefone e e-mail
publicados a pedido do Leonardo) com formulário de contato (nome, assunto,
mensagem). O envio passa pelo porteiro (`js/api/contato.js`) e grava na tabela
`mensagens` do Supabase — **só o banco, sem e-mail de aviso** (decisão do
Leonardo). Leitura no `/controle` (aba Mensagens) ou no painel do Supabase.

Mensagens têm marca vista/não vista (coluna `visto`), botões "Marcar como
vista/não vista" com olho aberto/fechado e filtro próprio no controle. Sem
espaço vazio embaixo do botão Enviar mensagem: a confirmação só aparece depois
de enviar.
