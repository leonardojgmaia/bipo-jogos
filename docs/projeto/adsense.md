# Google AdSense — preparação e ativação

Estado: **preparado e desligado**. Leonardo decidiu não criar domínio nem
cadastro no Google por enquanto; o site já está pronto para quando ele
quiser. Nenhum script do Google roda hoje e nenhum espaço de anúncio
aparece para os usuários.

## O que já está pronto no site

- `privacidade.html` — Política de Privacidade no padrão visual do site
  (dia/noite pela mesma chave `bipo-tema`, `js/privacidade.js`), com link
  no rodapé da página principal. Cobre cadastro, placar, mensagens de
  contato, armazenamento local, cookies de anúncios do Google (com link
  para policies.google.com/technologies/ads e como desativar), Pix de
  apoio e direitos do usuário.
- Espaços de anúncio reservados e **invisíveis** (`display:none`, sem
  caixa vazia), marcados com comentários no `index.html` e em
  `css/ajustes.css`:
  - Desktop largo (≥1280px): duas laterais fixas 160×600 fora da coluna
    central de até 1100px (`.ad-lateral.ad-esq` / `.ad-dir`),
    acompanhando a rolagem sem apertar o jogo nem sobrepor carrosséis.
  - Mobile: um espaço entre a Biblioteca e o Placar (`.ad-mobile`).
  - Nunca dentro da área de jogo; somem na tela cheia.
- **Sem `ads.txt`** de propósito: ele só pode existir com o código de
  editor (`pub-...`), que só nasce com o cadastro.

## Passo a passo restante (quando Leonardo decidir)

1. **Domínio próprio (recomendado, não obrigatório):** registrar algo
   como `guildadejogos.com.br` (~R$ 40/ano) e apontar para a Vercel.
   Subdomínio `vercel.app` costuma dificultar a aprovação do AdSense.
2. **Cadastro:** criar a conta no Google AdSense com o Gmail do Leonardo
   e cadastrar o site. O Google entrega:
   - o **código de editor** (`pub-1234567890123456`), o identificador da
     conta dele como dono do site — é para ele que o dinheiro vai;
   - um **código de verificação** (script/meta) para colar no `<head>`
     do `index.html` (e da `privacidade.html`), provando que o site é
     dele.
3. **Aguardar a aprovação** (dias a semanas). Nesse período o código de
   verificação fica no site, mas nenhum anúncio aparece ainda.
4. **`ads.txt`:** criar na raiz do repositório com a linha
   `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`
   (trocando pelo código de editor real). É o arquivo que declara quem
   pode vender anúncios no site e evita fraude/roubo de anúncios; sem
   ele o Google pode parar de exibir.
5. **Ativar os espaços:** criar os blocos de anúncio no painel do
   AdSense (laterais 160×600 e um responsivo para o mobile), colar os
   `<ins class="adsbygoogle">` dentro de `.ad-lateral`/`.ad-mobile` no
   `index.html`, incluir o script do AdSense e trocar o `display:none`
   em `css/ajustes.css` por `display:block` respeitando os breakpoints
   já definidos (laterais só ≥1280px, mobile só abaixo disso).
6. Conferir dia/noite, mobile/desktop e tela cheia (anúncio nunca dentro
   do jogo nem sobre os carrosséis), subir o `?v=` e publicar.
