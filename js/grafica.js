/* Gráfica (controle): arquivos de propaganda impressa e digital
   aprovados pelo Leonardo em 27/12/2026, para baixar e recuperar.
   Arquivos em base64 texto (.b64) em grafica/ — o push do GitHub só
   aceita UTF-8, igual à Publicidade; o navegador decodifica e baixa
   com o nome certo. Miniaturas JPG pequenas em .b64 pra aba abrir
   rápido sem baixar os PDFs. */
window.GRAFICA=[
{nome:'Cartão — frente',tipo:'impresso',meta:'PDF · 90×50 mm · CMYK · 240 KB',arquivo:'grafica/cartao-frente-90x50mm-sangria3mm-cmyk.pdf.b64',miniatura:'grafica/cartao-frente.jpg.b64',mime:'application/pdf',botao:'Baixar PDF'},
{nome:'Cartão — verso',tipo:'impresso',meta:'PDF · 90×50 mm · CMYK · 212 KB',arquivo:'grafica/cartao-verso-90x50mm-sangria3mm-cmyk.pdf.b64',miniatura:'grafica/cartao-verso.jpg.b64',mime:'application/pdf',botao:'Baixar PDF'},
{nome:'Banner A4',tipo:'impresso',meta:'PDF · 210×297 mm · CMYK · 1,6 MB',arquivo:'grafica/banner-a4-210x297mm-sangria3mm-cmyk.pdf.b64',miniatura:'grafica/banner-a4.jpg.b64',mime:'application/pdf',botao:'Baixar PDF'},
{nome:'Banner A3',tipo:'impresso',meta:'PDF · 297×420 mm · CMYK · 2,4 MB',arquivo:'grafica/banner-a3-297x420mm-sangria3mm-cmyk.pdf.b64',miniatura:'grafica/banner-a3.jpg.b64',mime:'application/pdf',botao:'Baixar PDF'},
{nome:'Status vertical',tipo:'digital',meta:'PNG · 1080×1920 · 264 KB',arquivo:'grafica/status-vertical.png.b64',miniatura:'grafica/status-vertical.jpg.b64',mime:'image/png',botao:'Baixar'},
{nome:'Banner animado 728×90',tipo:'digital',meta:'GIF · sites (desktop) · 68 KB',arquivo:'grafica/banner-animado-728x90.gif.b64',miniatura:'grafica/banner-animado-728x90.gif.b64',mime:'image/gif',botao:'Baixar'},
{nome:'Banner animado 300×250',tipo:'digital',meta:'GIF · sites (lateral/celular) · 40 KB',arquivo:'grafica/banner-animado-300x250.gif.b64',miniatura:'grafica/banner-animado-300x250.gif.b64',mime:'image/gif',botao:'Baixar'},
{nome:'Código para outros sites',tipo:'digital',meta:'HTML clicável com UTM',codigo:true,botao:'Copiar código'}
];
/* Código pronto pro dono de outro site colar: imagem hospedada na
   própria Guilda (troca de arte sem depender do parceiro) e UTM por
   parceiro pra medir os cliques. Trocar SEU-SITE pelo nome do site. */
window.GRAFICA_CODIGO=[
'<!-- Guilda de Jogos — banners para outros sites -->',
'<!-- Troque SEU-SITE pelo nome do site parceiro (mede de onde vêm os cliques). -->',
'',
'<!-- 728x90 — topo ou rodapé de página (desktop) -->',
'<a href="https://guildadejogos.vercel.app/?utm_source=SEU-SITE&utm_medium=banner&utm_campaign=728x90" target="_blank" rel="noopener sponsored">',
'  <img src="https://guildadejogos.vercel.app/api/propaganda?banner=728x90" width="728" height="90" alt="Guilda de Jogos — jogue grátis, sem baixar nada. Um jogo novo todo dia!" loading="lazy" style="max-width:100%;height:auto;border:0">',
'</a>',
'',
'<!-- 300x250 — barra lateral ou meio do texto (desktop e celular) -->',
'<a href="https://guildadejogos.vercel.app/?utm_source=SEU-SITE&utm_medium=banner&utm_campaign=300x250" target="_blank" rel="noopener sponsored">',
'  <img src="https://guildadejogos.vercel.app/api/propaganda?banner=300x250" width="300" height="250" alt="Guilda de Jogos — jogue grátis, sem baixar nada. Ranking com os melhores!" loading="lazy" style="max-width:100%;height:auto;border:0">',
'</a>'
].join('\n');
