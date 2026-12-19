/* Mago — quiz da guilda: responda antes que a magia acabe */
const magoPerguntas=[
 ['Qual criatura guarda tesouros e cospe fogo?',['Dragão','Goblin','Fada','Troll'],0],
 ['O que um cavaleiro usa para se proteger?',['Capa','Escudo','Chapéu','Botas'],1],
 ['Qual poção costuma curar ferimentos?',['Azul','Verde','Vermelha','Preta'],2],
 ['Quantas faces tem um dado comum de RPG de mesa?',['6','10','12','20'],3],
 ['Quem forja espadas e armaduras?',['Alquimista','Ferreiro','Bardo','Caçador'],1],
 ['Qual é a arma clássica de um arqueiro?',['Machado','Lança','Arco','Clava'],2],
 ['O que o mago usa para lançar feitiços?',['Cajado','Panela','Rede','Sino'],0],
 ['Qual animal é o companheiro fiel do aventureiro?',['Peixe','Cachorro','Caracol','Morcego'],1],
 ['Onde o rei senta no castelo?',['No chão','No trono','Na escada','No telhado'],1],
 ['Qual metal é o mais precioso do tesouro?',['Ferro','Bronze','Ouro','Chumbo'],2],
 ['O que ilumina a masmorra escura?',['Tocha','Gelo','Areia','Folha'],0],
 ['Qual criatura tem asas e cabeça de águia?',['Centauro','Grifo','Minotauro','Sereia'],1],
 ['Quantos lados tem um escudo triangular?',['2','3','4','5'],1],
 ['O que o bardo toca nas tavernas?',['Tambor de guerra','Alaúde','Bigorna','Arco de flecha'],1],
 ['Qual é o nome do mapa que mostra o tesouro?',['Receita','Mapa do tesouro','Lista de compras','Calendário'],1],
 ['Quem comanda o navio pirata?',['Capitão','Cozinheiro','Marinheiro','Passageiro'],0],
 ['Qual pedra brilha vermelha no anel do mago?',['Safira','Esmeralda','Rubi','Quartzo'],2],
 ['O que se usa para abrir uma porta trancada?',['Chave','Colher','Corda','Vela'],0],
 ['Qual estação vem depois do inverno?',['Verão','Outono','Primavera','Monção'],2],
 ['Quantos minutos tem uma hora?',['30','60','90','100'],1]
];
let magoPts=0,magoIdx=0,magoTempo=15,magoTimer=null,magoOn=false,magoPaused=false,magoLista=[],magoAcertos=0;
function magoHud(){
  $('magoPoints').textContent=magoPts;
  $('magoQ').textContent=Math.min(magoIdx+1,10)+'/10';
  $('magoTime').textContent=magoTempo+'s';
}
function magoFim(){
  magoOn=false;clearInterval(magoTimer);magoTimer=null;
  const r=store.saveScore('mago',magoPts);
  showEnd('O mago aprovou você!',magoPts,r,()=>$('magoStart').click(),
    'Você acertou '+magoAcertos+' de 10 perguntas da guilda.','mago');
}
function magoPergunta(){
  if(magoIdx>=10){magoFim();return}
  const [texto,opcoes]=magoLista[magoIdx];
  magoTempo=15;magoHud();
  $('magoTexto').textContent=texto;
  const box=$('magoOpcoes');box.innerHTML='';
  opcoes.forEach((op,i)=>{
    const b=document.createElement('button');b.type='button';b.className='mago-op';b.textContent=op;
    b.onclick=()=>magoResponde(i,b);
    box.appendChild(b);
  });
}
function magoResponde(i,btn){
  if(!magoOn||magoPaused)return;
  const certa=magoLista[magoIdx][2];
  const botoes=[...$('magoOpcoes').children];
  botoes.forEach(b=>b.disabled=true);
  botoes[certa].classList.add('certa');
  if(i===certa){
    const ganho=100+magoTempo*5;magoPts+=ganho;magoAcertos++;
    btn.classList.add('certa');som.fx('perfeito');
    $('magoTexto').textContent='Correto! +'+ganho+' pontos de magia!';
  }else{
    btn.classList.add('errada');som.fx('erro');
    $('magoTexto').textContent='Ops! A resposta era "'+magoLista[magoIdx][1][certa]+'".';
  }
  magoHud();
  magoIdx++;
  setTimeout(()=>{if(magoOn&&!magoPaused)magoPergunta()},1300);
}
function startMago(){
  magoLista=[...magoPerguntas].sort(()=>Math.random()-0.5).slice(0,10)
    .map(([t,ops,c])=>{
      const pares=ops.map((op,i)=>[op,i===c]).sort(()=>Math.random()-0.5);
      return [t,pares.map(p=>p[0]),pares.findIndex(p=>p[1])];
    });
  magoPts=0;magoIdx=0;magoAcertos=0;magoOn=true;magoPaused=false;
  $('magoOverlay').classList.add('hide');
  magoPergunta();
  clearInterval(magoTimer);
  magoTimer=setInterval(()=>{
    if(!magoOn||magoPaused)return;
    const botoes=[...$('magoOpcoes').children];
    if(botoes.length&&botoes[0].disabled)return;
    magoTempo--;magoHud();
    if(magoTempo<=0){
      botoes.forEach(b=>b.disabled=true);
      botoes[magoLista[magoIdx][2]].classList.add('certa');
      som.fx('queda');
      $('magoTexto').textContent='O tempo acabou! Era "'+magoLista[magoIdx][1][magoLista[magoIdx][2]]+'".';
      magoIdx++;
      setTimeout(()=>{if(magoOn&&!magoPaused)magoPergunta()},1300);
    }
  },1000);
}
$('magoStart').addEventListener('click',startMago);
