/* Geleira — o pinguim da guilda desliza pelo gelo: ao deslizar numa
   direção, ele escorrega em linha reta até bater num bloco de gelo
   ou na borda, coletando os peixes do caminho. São 12 peixes e o
   iglu no canto de cima, com 20 deslizes para chegar em casa.
   Tabuleiro sorteado a cada partida (blocos e peixes mudam, nunca
   repete o anterior): o gerador monta uma rota de 8 deslizes e só
   aceita o tabuleiro se um solver BFS confirmar que a rota perfeita
   (12 peixes + iglu) leva exatamente 8 deslizes — solução garantida
   e máximo sempre 1200 + 500 + 12×25 = 2000. */
const gelCv=$('gelCanvas'),gelCtx=gelCv.getContext('2d');
const GEL_COLS=7,GEL_ROWS=9,GEL_CEL=38,GEL_X0=27,GEL_Y0=54;
const GEL_DESLIZES=20,GEL_PEIXE=100,GEL_IGLU=500,GEL_BONUS=25;
const GEL_INICIO=[0,8],GEL_CASA=[6,0];
const GEL_BLOCOS_BASE=[[5,8],[4,4],[0,5],[1,1],[4,2],[3,7],[2,4],[5,1],[0,2],[2,7]];
const GEL_PEIXES_BASE=[[1,8],[3,8],[4,7],[4,5],[2,5],[1,3],[2,2],[3,4],
  [3,6],[5,6],[6,3],[6,1]];
let GEL_BLOCOS=GEL_BLOCOS_BASE,GEL_PEIXES=GEL_PEIXES_BASE,gelAssinatura='';
let gelPts=0,gelRestam=GEL_DESLIZES,gelOn=false,gelPaused=false,
  gelGen=0,gelLast=0;
let gelPos=GEL_INICIO.slice(),gelPx=null,gelPeixes=new Set(),
  gelDeslize=null,gelRastro=[],gelFx=[],gelFlutua=[];
let gelMsg='',gelMsgT=0,gelFim=false,gelFimT=0,gelVenceu=false,
  gelToque=null,gelOlha=1;
const gelChave=(c,r)=>c+','+r;
const gelCentro=(c,r)=>({x:GEL_X0+c*GEL_CEL+GEL_CEL/2,
  y:GEL_Y0+r*GEL_CEL+GEL_CEL/2});
const gelBloqueado=(c,r)=>c<0||r<0||c>=GEL_COLS||r>=GEL_ROWS||
  GEL_BLOCOS.some(b=>b[0]===c&&b[1]===r);

/* Gerador de tabuleiro: monta uma rota aleatória de 8 deslizes do
   início ao iglu, espalha os 12 peixes pelo caminho, põe os blocos
   que param cada deslize (mais blocos extras fora do caminho) e só
   aceita se o BFS provar rota perfeita em exatamente 8 deslizes. */
function gelMinimoPerfeito(blocos,peixes){
  const conj=new Set(blocos.map(b=>b[0]+','+b[1]));
  const indice=new Map(peixes.map((p,i)=>[p[0]+','+p[1],i]));
  const cheio=(1<<peixes.length)-1;
  /* transições pré-calculadas: destino e peixes de cada deslize */
  const trans=[];
  for(let r=0;r<GEL_ROWS;r++)for(let c=0;c<GEL_COLS;c++){
    const lista=[];
    for(const [dc,dr] of [[1,0],[-1,0],[0,1],[0,-1]]){
      let x=c,y=r,m=0,moveu=false;
      while(true){
        const nx=x+dc,ny=y+dr;
        if(nx<0||ny<0||nx>=GEL_COLS||ny>=GEL_ROWS||
          conj.has(nx+','+ny))break;
        x=nx;y=ny;moveu=true;
        const i=indice.get(x+','+y);
        if(i!==undefined)m|=1<<i;
        if(x===GEL_CASA[0]&&y===GEL_CASA[1])break;
      }
      if(moveu)lista.push([y*GEL_COLS+x,m,
        x===GEL_CASA[0]&&y===GEL_CASA[1]]);
    }
    trans.push(lista);
  }
  const inicio=GEL_INICIO[1]*GEL_COLS+GEL_INICIO[0];
  const fila=[[inicio,0,0]];
  const vistos=new Set([inicio+',0']);
  for(let cab=0;cab<fila.length;cab++){
    const [pos,mask,dist]=fila[cab];
    if(dist>=8)continue;
    for(const [dest,m,casa] of trans[pos]){
      const nm=mask|m;
      if(casa){if(nm===cheio)return dist+1;continue}
      const chave=dest+','+nm;
      if(!vistos.has(chave)){vistos.add(chave);
        fila.push([dest,nm,dist+1])}
    }
  }
  return -1;
}
function gelSortearTabuleiro(){
  const embaralha=a=>{for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  for(let tentativa=0;tentativa<4000;tentativa++){
    let pos=GEL_INICIO.slice(),prev=null;
    const paradas=[],caminho=[];
    let ok=true;
    for(let i=0;i<7&&ok;i++){
      const opcoes=[];
      for(const d of [[1,0],[-1,0],[0,1],[0,-1]]){
        if(prev&&(d[0]===-prev[0]&&d[1]===-prev[1]))continue;
        if(prev&&d[0]===prev[0]&&d[1]===prev[1])continue;
        for(let L=1;L<=8;L++){
          const np=[pos[0]+d[0]*L,pos[1]+d[1]*L];
          if(np[0]<0||np[1]<0||np[0]>=GEL_COLS||np[1]>=GEL_ROWS)break;
          if(np[0]===GEL_CASA[0]&&np[1]===GEL_CASA[1])continue;
          opcoes.push([d,L,np]);
        }
      }
      embaralha(opcoes);
      opcoes.sort((a,b)=>
        Math.abs(a[2][0]-GEL_CASA[0])+Math.abs(a[2][1]-GEL_CASA[1])
        +Math.random()*6-
        (Math.abs(b[2][0]-GEL_CASA[0])+Math.abs(b[2][1]-GEL_CASA[1])
        +Math.random()*6));
      const [d,L,np]=opcoes[0];
      const seg=[];
      for(let k=1;k<=L;k++)seg.push([pos[0]+d[0]*k,pos[1]+d[1]*k]);
      if(seg.some(s=>caminho.some(c=>c[0]===s[0]&&c[1]===s[1]))){ok=false;break}
      caminho.push(...seg);paradas.push([np,d]);pos=np;prev=d;
    }
    if(!ok)continue;
    if(pos[0]!==GEL_CASA[0]&&pos[1]!==GEL_CASA[1])continue;
    const d=[Math.sign(GEL_CASA[0]-pos[0]),Math.sign(GEL_CASA[1]-pos[1])];
    if(prev&&d[0]===-prev[0]&&d[1]===-prev[1])continue;
    const L=Math.abs(GEL_CASA[0]-pos[0])+Math.abs(GEL_CASA[1]-pos[1]);
    const seg=[];
    for(let k=1;k<=L;k++)seg.push([pos[0]+d[0]*k,pos[1]+d[1]*k]);
    if(seg.slice(0,-1).some(s=>caminho.some(c=>c[0]===s[0]&&c[1]===s[1])))
      continue;
    caminho.push(...seg);
    const casas=caminho.filter(c=>!(c[0]===GEL_CASA[0]&&c[1]===GEL_CASA[1]));
    if(casas.length<12)continue;
    const peixes=embaralha(casas.slice()).slice(0,12);
    const blocos=[];let ruim=false;
    for(const [np,dd] of paradas){
      const b=[np[0]+dd[0],np[1]+dd[1]];
      if(b[0]>=0&&b[1]>=0&&b[0]<GEL_COLS&&b[1]<GEL_ROWS){
        if(caminho.some(c=>c[0]===b[0]&&c[1]===b[1])||
          (b[0]===GEL_INICIO[0]&&b[1]===GEL_INICIO[1])){ruim=true;break}
        if(!blocos.some(x=>x[0]===b[0]&&x[1]===b[1]))blocos.push(b);
      }
    }
    if(ruim)continue;
    const livres=[];
    for(let c=0;c<GEL_COLS;c++)for(let r=0;r<GEL_ROWS;r++){
      if(caminho.some(x=>x[0]===c&&x[1]===r))continue;
      if(c===GEL_INICIO[0]&&r===GEL_INICIO[1])continue;
      if(blocos.some(x=>x[0]===c&&x[1]===r))continue;
      livres.push([c,r]);
    }
    embaralha(livres);
    while(blocos.length<10&&livres.length)blocos.push(livres.pop());
    if(blocos.length!==10)continue;
    const assinatura=blocos.map(b=>b.join(',')).sort().join(';')+'|'+
      peixes.map(b=>b.join(',')).sort().join(';');
    if(assinatura===gelAssinatura)continue;
    if(gelMinimoPerfeito(blocos,peixes)!==8)continue;
    GEL_BLOCOS=blocos;GEL_PEIXES=peixes;gelAssinatura=assinatura;
    return;
  }
  GEL_BLOCOS=GEL_BLOCOS_BASE;GEL_PEIXES=GEL_PEIXES_BASE;
}
function gelHud(){
  $('gelPoints').textContent=gelPts;
  $('gelPeixes').textContent=gelPeixes.size+'/'+GEL_PEIXES.length;
  $('gelDeslizes').textContent=gelRestam;
}
function gelSpray(x,y,n){
  for(let i=0;i<n;i++)gelFx.push({x:x,y:y,
    vx:(Math.random()-.5)*130,vy:-20-Math.random()*90,
    vida:.35+Math.random()*.3,r:1.6+Math.random()*2.6});
}
function gelDeslizar(dc,dr){
  if(!gelOn||gelPaused||gelFim||gelDeslize||gelRestam<=0)return;
  let c=gelPos[0],r=gelPos[1];const caminho=[];
  while(!gelBloqueado(c+dc,r+dr)){
    c+=dc;r+=dr;caminho.push([c,r]);
    if(c===GEL_CASA[0]&&r===GEL_CASA[1])break;
  }
  if(!caminho.length){ /* já encostado: não gasta deslize */
    gelMsg='Encostado no gelo! Deslize para outro lado.';gelMsgT=1.8;
    som.fx('clique');drawGel(performance.now());return;
  }
  gelRestam--;gelOlha=dc||gelOlha;
  gelDeslize={caminho:caminho,dc:dc,dr:dr,prog:0,
    de:gelCentro(gelPos[0],gelPos[1])};
  gelRastro.push({c:gelPos[0],r:gelPos[1],vida:1});
  som.fx('gelo');gelHud();
}
function gelColetar(c,r){
  const k=gelChave(c,r);
  if(!GEL_PEIXES.some(p=>p[0]===c&&p[1]===r)||gelPeixes.has(k))return;
  gelPeixes.add(k);gelPts+=GEL_PEIXE;
  const p=gelCentro(c,r);
  gelFlutua.push({x:p.x,y:p.y-16,t:'+'+GEL_PEIXE,vida:1.1});
  gelSpray(p.x,p.y,8);som.fx('gema');gelHud();
}
function gelChegar(){
  const destino=gelDeslize.caminho[gelDeslize.caminho.length-1];
  gelPos=destino.slice();gelPx=gelCentro(destino[0],destino[1]);
  gelDeslize=null;
  gelSpray(gelPx.x,gelPx.y+14,10);som.fx('pedra');
  if(destino[0]===GEL_CASA[0]&&destino[1]===GEL_CASA[1]){
    const bonus=gelRestam*GEL_BONUS;
    gelPts+=GEL_IGLU+bonus;
    gelMsg='Chegou ao iglu! +'+GEL_IGLU+' e bônus de +'+bonus;
    gelFim=true;gelVenceu=true;gelFimT=1.4;
  }else if(gelRestam<=0){
    gelMsg='Os deslizes acabaram...';
    gelFim=true;gelVenceu=false;gelFimT=1.4;
  }
  gelMsgT=2.6;gelHud();
}
function gelTerminar(){
  gelOn=false;
  const faltam=GEL_PEIXES.length-gelPeixes.size;
  const r=store.saveScore('geleira',gelPts);
  showEnd(gelVenceu?'Chegou ao iglu!':'Gelo rachado!',gelPts,r,
    ()=>$('gelStart').click(),
    gelVenceu?(faltam===0?'Todos os peixes e o iglu: travessia perfeita da geleira!'
      :'O pinguim chegou em casa com '+gelPeixes.size+
        (gelPeixes.size===1?' peixe':' peixes')+'.')
      :'O gelo rachou com '+gelPeixes.size+
        (gelPeixes.size===1?' peixe coletado':' peixes coletados')+
        ' e o iglu longe.',
    'geleira');
}
function gelDesenharPeixe(c,x,y,now,i){
  const balanca=Math.sin(now/320+i*1.7)*.14;
  c.save();c.translate(x,y);c.rotate(balanca);
  c.fillStyle='#37c8d9';
  c.beginPath();c.moveTo(-13,0);c.lineTo(-21,-8);c.lineTo(-21,8);
  c.closePath();c.fill();
  c.beginPath();c.ellipse(0,0,15,9,0,0,7);c.fill();
  c.fillStyle='#8fe8f2';
  c.beginPath();c.ellipse(2,3,11,5,0,0,Math.PI);c.fill();
  c.fillStyle='#1b7f8f';
  c.beginPath();c.moveTo(-2,-8);c.quadraticCurveTo(3,-14,8,-8);
  c.closePath();c.fill();
  c.strokeStyle='rgba(27,127,143,.8)';c.lineWidth=2;
  c.beginPath();c.arc(6,0,6,-1.1,1.1);c.stroke();
  c.fillStyle='#12303a';c.beginPath();c.arc(9,-2,2.2,0,7);c.fill();
  c.fillStyle='#fff';c.beginPath();c.arc(9.8,-2.8,.9,0,7);c.fill();
  c.restore();
}
function gelDesenharIglu(c,x,y,now){
  c.save();c.translate(x,y);
  /* brilho quente da porta */
  const brilho=.55+.18*Math.sin(now/600);
  c.fillStyle='rgba(255,201,77,'+brilho+')';
  c.beginPath();c.ellipse(0,13,13,7,0,0,7);c.fill();
  c.fillStyle='#e8f8ff';c.strokeStyle='#9fd3ea';c.lineWidth=2;
  c.beginPath();c.arc(0,12,17,Math.PI,0);c.closePath();c.fill();c.stroke();
  c.strokeStyle='rgba(120,180,215,.85)';c.lineWidth=1.8;
  c.beginPath();c.arc(0,12,11.5,Math.PI,0);c.stroke();
  c.beginPath();c.moveTo(-17,5);c.quadraticCurveTo(0,-1,17,5);c.stroke();
  c.beginPath();c.moveTo(-6,-4);c.lineTo(-6,3);
  c.moveTo(7,-3);c.lineTo(7,4);c.stroke();
  /* túnel de entrada com luz dentro */
  c.fillStyle='#dff4ff';
  c.beginPath();c.arc(0,15,8,Math.PI,0);c.closePath();c.fill();c.stroke();
  c.fillStyle='#ffb84d';
  c.beginPath();c.arc(0,15,5.2,Math.PI,0);c.closePath();c.fill();
  /* bandeirinha da guilda no topo */
  c.strokeStyle='#8a5a2b';c.lineWidth=2.2;c.lineCap='round';
  c.beginPath();c.moveTo(0,-5);c.lineTo(0,-17);c.stroke();
  c.fillStyle='#7b2ff7';
  c.beginPath();c.moveTo(0,-17);c.lineTo(11,-13.5);c.lineTo(0,-10);
  c.closePath();c.fill();
  c.restore();
}
function gelDesenharPinguim(c,x,y,now){
  const deslizando=!!gelDeslize;
  const inclina=deslizando?gelDeslize.dc*.32:Math.sin(now/700)*.04;
  const pula=deslizando?0:Math.abs(Math.sin(now/520))*2.2;
  c.save();c.translate(x,y-pula);c.rotate(inclina);
  /* sombra no gelo */
  c.fillStyle='rgba(30,80,120,.28)';
  c.beginPath();c.ellipse(0,17+pula,13,4,0,0,7);c.fill();
  /* pezinhos laranja */
  c.fillStyle='#f5a542';
  c.beginPath();c.ellipse(-6,16,6,3.2,0,0,7);c.fill();
  c.beginPath();c.ellipse(6,16,6,3.2,0,0,7);c.fill();
  /* corpo escuro e barriga branca bem na frente */
  c.fillStyle='#22304a';
  c.beginPath();c.ellipse(0,0,13.5,16.5,0,0,7);c.fill();
  c.fillStyle='#ffffff';
  c.beginPath();c.ellipse(0,4,9.5,12,0,0,7);c.fill();
  /* nadadeiras */
  const bate=deslizando?Math.sin(now/70)*.5:Math.sin(now/520)*.18;
  c.fillStyle='#22304a';
  c.save();c.translate(-12,-2);c.rotate(.55+bate);
  c.beginPath();c.ellipse(0,6,4,9,0,0,7);c.fill();c.restore();
  c.save();c.translate(12,-2);c.rotate(-.55-bate);
  c.beginPath();c.ellipse(0,6,4,9,0,0,7);c.fill();c.restore();
  /* rosto: olhos e bico */
  c.fillStyle='#fff';
  c.beginPath();c.arc(-4.6,-9,3.4,0,7);c.arc(4.6,-9,3.4,0,7);c.fill();
  c.fillStyle='#16233a';
  c.beginPath();c.arc(-4.6+gelOlha,-9,1.9,0,7);
  c.arc(4.6+gelOlha,-9,1.9,0,7);c.fill();
  c.fillStyle='#f5a542';
  c.beginPath();c.moveTo(-3.4,-5.4);c.lineTo(3.4,-5.4);c.lineTo(0,-1.4);
  c.closePath();c.fill();
  c.fillStyle='rgba(255,150,170,.75)';
  c.beginPath();c.arc(-8.6,-4.6,2.6,0,7);c.arc(8.6,-4.6,2.6,0,7);c.fill();
  /* cachecol roxo da guilda, voando atrás ao deslizar */
  c.fillStyle='#7b2ff7';
  c.beginPath();c.roundRect(-9.5,-1.5,19,5.4,2.7);c.fill();
  c.fillStyle='#f5c542';c.fillRect(-9.5,1.2,19,1.6);
  const voa=deslizando?gelDeslize.dc*7+gelDeslize.dr*3:Math.sin(now/600)*2;
  c.fillStyle='#7b2ff7';
  c.beginPath();c.moveTo(gelOlha*6,2);
  c.quadraticCurveTo(gelOlha*6-voa,7,gelOlha*4-voa*1.5,13);
  c.lineTo(gelOlha*9-voa*1.3,14);
  c.quadraticCurveTo(gelOlha*9,7,gelOlha*9,3);
  c.closePath();c.fill();
  c.restore();
}
function drawGel(t){
  const dia=window.temaDia,now=t||0,c=gelCtx;
  const g=c.createLinearGradient(0,0,0,403);
  if(dia){g.addColorStop(0,'#aee1ff');g.addColorStop(.4,'#dff3ff');
    g.addColorStop(1,'#eaf9ff')}
  else{g.addColorStop(0,'#0b1e3a');g.addColorStop(.4,'#12305c');
    g.addColorStop(1,'#1a446e')}
  c.fillStyle=g;c.fillRect(0,0,320,403);
  if(dia){
    c.fillStyle='#ffe066';c.beginPath();c.arc(34,30,17,0,7);c.fill();
    c.strokeStyle='#f5c542';c.lineWidth=3.6;c.lineCap='round';
    for(let i=0;i<8;i++){const a=i*Math.PI/4+now/8000;
      c.beginPath();c.moveTo(34+Math.cos(a)*23,30+Math.sin(a)*23);
      c.lineTo(34+Math.cos(a)*30,30+Math.sin(a)*30);c.stroke()}
    c.fillStyle='rgba(255,255,255,.92)';
    [[150,24,30],[252,36,24]].forEach(n=>{
      c.beginPath();c.ellipse(n[0],n[1],n[2],8.5,0,0,7);c.fill()});
  }else{
    c.fillStyle='#dff4ff';
    for(let i=0;i<34;i++){c.globalAlpha=.4+.6*Math.abs(Math.sin(now/900+i));
      c.beginPath();c.arc((i*61)%320,(i*37)%120,1.5,0,7);c.fill()}
    c.globalAlpha=1;
    /* aurora boreal ondulando */
    [['rgba(87,230,169,.5)',0],['rgba(55,200,217,.4)',13],
     ['rgba(157,92,255,.32)',26]].forEach(([cor,dy])=>{
      c.fillStyle=cor;c.beginPath();c.moveTo(-10,16+dy);
      for(let x=0;x<=330;x+=30)
        c.lineTo(x,16+dy+Math.sin(now/1600+x/64+dy)*9);
      for(let x=330;x>=0;x-=30)
        c.lineTo(x,34+dy+Math.sin(now/1600+x/64+dy)*9);
      c.closePath();c.fill()});
    c.beginPath();c.arc(292,30,13,0,7);c.fillStyle='#eef7ff';c.fill();
    c.fillStyle='#0b1e3a';c.beginPath();c.arc(299,25,10.5,0,7);c.fill();
  }
  /* montanhas de gelo ao fundo, dos lados do tabuleiro */
  c.fillStyle=dia?'#cdeef7':'#2a5a86';
  c.beginPath();c.moveTo(0,403);c.lineTo(0,150);c.lineTo(22,210);
  c.lineTo(14,300);c.lineTo(26,403);c.closePath();c.fill();
  c.beginPath();c.moveTo(320,403);c.lineTo(320,130);c.lineTo(298,200);
  c.lineTo(307,300);c.lineTo(294,403);c.closePath();c.fill();
  /* placa da geleira */
  const bx=GEL_X0-5,by=GEL_Y0-5,bw=GEL_COLS*GEL_CEL+10,
    bh=GEL_ROWS*GEL_CEL+10;
  c.fillStyle=dia?'#8fd0ee':'#3d7cae';
  c.beginPath();c.roundRect(bx,by,bw,bh,14);c.fill();
  c.fillStyle=dia?'#dff4ff':'#bfe6f7';
  c.beginPath();c.roundRect(bx+3,by+3,bw-6,bh-6,12);c.fill();
  /* casas do gelo, xadrez clarinho com brilho */
  for(let r=0;r<GEL_ROWS;r++)for(let col=0;col<GEL_COLS;col++){
    const x=GEL_X0+col*GEL_CEL,y=GEL_Y0+r*GEL_CEL;
    c.fillStyle=(col+r)%2?(dia?'#cdeef7':'#a8dcf5'):(dia?'#eaf9ff':'#dff4ff');
    c.fillRect(x+1,y+1,GEL_CEL-2,GEL_CEL-2);
    c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=1.4;
    c.beginPath();c.moveTo(x+6,y+GEL_CEL-7);
    c.lineTo(x+16,y+GEL_CEL-7);c.stroke();
  }
  /* rastro do deslize */
  gelRastro.forEach(s=>{
    c.fillStyle='rgba(255,255,255,'+(.55*s.vida)+')';
    c.beginPath();
    c.roundRect(GEL_X0+s.c*GEL_CEL+5,GEL_Y0+s.r*GEL_CEL+5,
      GEL_CEL-10,GEL_CEL-10,9);c.fill()});
  /* peixes esperando no gelo */
  GEL_PEIXES.forEach((p,i)=>{
    if(gelPeixes.has(gelChave(p[0],p[1])))return;
    const centro=gelCentro(p[0],p[1]);
    c.fillStyle='rgba(55,200,217,.22)';
    c.beginPath();c.ellipse(centro.x,centro.y+9,15,5,0,0,7);c.fill();
    gelDesenharPeixe(c,centro.x,centro.y-1,now,i)});
  /* iglu no canto */
  const casa=gelCentro(GEL_CASA[0],GEL_CASA[1]);
  gelDesenharIglu(c,casa.x,casa.y,now);
  /* blocos de gelo com brilho */
  GEL_BLOCOS.forEach(b=>{
    const x=GEL_X0+b[0]*GEL_CEL,y=GEL_Y0+b[1]*GEL_CEL;
    c.fillStyle='rgba(30,80,120,.25)';
    c.beginPath();c.roundRect(x+4,y+7,GEL_CEL-6,GEL_CEL-6,7);c.fill();
    const bg=c.createLinearGradient(x,y,x,y+GEL_CEL);
    bg.addColorStop(0,dia?'#ffffff':'#e8f8ff');
    bg.addColorStop(.55,dia?'#bfe6f7':'#8fd0ee');
    bg.addColorStop(1,dia?'#8fd0ee':'#5aa8d4');
    c.fillStyle=bg;
    c.beginPath();c.roundRect(x+3,y+2,GEL_CEL-6,GEL_CEL-6,7);c.fill();
    c.strokeStyle=dia?'#7cc3e4':'#dff4ff';c.lineWidth=2;c.stroke();
    c.fillStyle='rgba(255,255,255,.9)';
    c.beginPath();c.moveTo(x+9,y+24);c.lineTo(x+19,y+7);
    c.lineTo(x+25,y+7);c.lineTo(x+15,y+24);c.closePath();c.fill();
    c.strokeStyle='rgba(90,168,212,.65)';c.lineWidth=1.6;
    c.beginPath();c.moveTo(x+7,y+29);c.lineTo(x+31,y+29);c.stroke();
  });
  /* pinguim (na posição do deslize, se estiver escorregando) */
  const pp=gelPx||gelCentro(gelPos[0],gelPos[1]);
  gelDesenharPinguim(c,pp.x,pp.y,now);
  /* spray de gelo */
  gelFx.forEach(f=>{c.globalAlpha=Math.max(0,Math.min(1,f.vida*2.2));
    c.fillStyle='#ffffff';c.beginPath();c.arc(f.x,f.y,f.r,0,7);c.fill()});
  c.globalAlpha=1;
  /* mensagem (uma de cada vez) no céu */
  if(gelMsg&&gelMsgT>0){
    c.font='bold 14px Georgia';const larg=c.measureText(gelMsg).width+26;
    c.fillStyle=dia?'rgba(255,246,221,.95)':'rgba(11,30,58,.9)';
    c.beginPath();c.roundRect(160-larg/2,14,larg,26,13);c.fill();
    c.strokeStyle='#f5c542';c.lineWidth=2;c.stroke();
    c.fillStyle=dia?'#6e451f':'#ffe9a8';c.textAlign='center';
    c.textBaseline='middle';c.fillText(gelMsg,160,28);
  }
  gelFlutua.forEach(f=>{c.globalAlpha=Math.max(0,Math.min(1,f.vida*1.6));
    c.font='bold 16px Georgia';c.textAlign='center';
    c.fillStyle='#ffe066';c.strokeStyle='#1b5a72';c.lineWidth=3;
    c.strokeText(f.t,f.x,f.y);c.fillText(f.t,f.x,f.y)});
  c.globalAlpha=1;
}
function gelLoop(t,gen){
  if(!gelOn||gelPaused||gen!==gelGen)return;
  const dt=Math.min(.05,(t-gelLast)/1000||0);gelLast=t;
  if(gelMsgT>0)gelMsgT-=dt;
  if(gelDeslize){
    const d=gelDeslize;
    d.prog+=dt*7.5; /* casas por segundo */
    const total=d.caminho.length;
    const passo=Math.min(d.prog,total);
    const idx=Math.min(Math.floor(passo),total-1);
    const cel=d.caminho[idx];
    const anterior=idx===0?d.de:gelCentro(d.caminho[idx-1][0],
      d.caminho[idx-1][1]);
    const alvo=gelCentro(cel[0],cel[1]);
    const frac=passo-idx;
    gelPx={x:anterior.x+(alvo.x-anterior.x)*frac,
      y:anterior.y+(alvo.y-anterior.y)*frac};
    if(frac>=.5)gelColetar(cel[0],cel[1]);
    if(Math.random()<.75)gelSpray(gelPx.x-d.dc*12,gelPx.y+14,1);
    gelRastro.push({c:cel[0],r:cel[1],vida:.9});
    if(d.prog>=total)gelChegar();
  }
  gelRastro=gelRastro.filter(s=>{s.vida-=dt*.9;return s.vida>0});
  gelFx=gelFx.filter(f=>{f.vida-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;
    f.vy+=380*dt;return f.vida>0});
  gelFlutua=gelFlutua.filter(f=>{f.vida-=dt;f.y-=32*dt;return f.vida>0});
  drawGel(t);
  if(gelFim){gelFimT-=dt;if(gelFimT<=0){gelTerminar();return}}
  requestAnimationFrame(tt=>gelLoop(tt,gen));
}
function gelComecar(){
  gelSortearTabuleiro();
  gelPts=0;gelRestam=GEL_DESLIZES;gelPos=GEL_INICIO.slice();
  gelPx=gelCentro(GEL_INICIO[0],GEL_INICIO[1]);
  gelPeixes=new Set();gelDeslize=null;gelRastro=[];gelFx=[];
  gelFlutua=[];gelFim=false;gelVenceu=false;gelOlha=1;
  gelMsg='Deslize para escorregar até o iglu!';gelMsgT=2.8;
  gelHud();
  gelOn=true;gelPaused=false;gelGen++;gelLast=performance.now();
  const gen=gelGen;requestAnimationFrame(t=>gelLoop(t,gen));
}
gelCv.addEventListener('pointerdown',e=>{
  if(!gelOn||gelPaused||gelFim)return;
  gelToque={x:e.clientX,y:e.clientY,usou:false};
});
gelCv.addEventListener('pointermove',e=>{
  if(!gelToque||gelToque.usou||!gelOn||gelPaused||gelFim)return;
  const dx=e.clientX-gelToque.x,dy=e.clientY-gelToque.y;
  if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;
  gelToque.usou=true;
  if(Math.abs(dx)>Math.abs(dy))gelDeslizar(dx>0?1:-1,0);
  else gelDeslizar(0,dy>0?1:-1);
});
gelCv.addEventListener('pointerup',e=>{
  if(!gelToque)return;
  const dx=e.clientX-gelToque.x,dy=e.clientY-gelToque.y,usou=gelToque.usou;
  gelToque=null;
  if(usou||!gelOn||gelPaused||gelFim)return;
  if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;
  if(Math.abs(dx)>Math.abs(dy))gelDeslizar(dx>0?1:-1,0);
  else gelDeslizar(0,dy>0?1:-1);
});
gelCv.addEventListener('pointercancel',()=>{gelToque=null});
addEventListener('keydown',e=>{
  if(!gelOn||gelPaused||gelFim)return;
  const painel=document.querySelector('[data-panel="geleira"]');
  if(!painel||!painel.classList.contains('active'))return;
  const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],
    ArrowUp:[0,-1],ArrowDown:[0,1]};
  if(!dirs[e.key])return;
  e.preventDefault();
  gelDeslizar(dirs[e.key][0],dirs[e.key][1]);
});
$('gelStart').addEventListener('click',()=>{
  $('gelOverlay').classList.add('hide');gelComecar()});
gelPx=gelCentro(GEL_INICIO[0],GEL_INICIO[1]);
gelHud();drawGel(0);
