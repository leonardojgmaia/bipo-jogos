/* Sons da guilda: musica de fundo e efeitos gerados no navegador (WebAudio) */
const som={ctx:null,master:null,muted:localStorage.getItem('bipo-som')==='0',bgmTimer:null,tema:null,passo:0,
  init(){if(this.ctx)return;try{this.ctx=new (window.AudioContext||window.webkitAudioContext)();
    this.master=this.ctx.createGain();this.master.gain.value=this.muted?0:0.9;this.master.connect(this.ctx.destination)}catch(e){}},
  nota(f,t,dur,tipo,vol){if(!this.ctx||!f)return;const o=this.ctx.createOscillator(),g=this.ctx.createGain();
    o.type=tipo||'triangle';o.frequency.value=f;g.gain.setValueAtTime(vol||0.16,t);
    g.gain.exponentialRampToValueAtTime(0.001,t+dur);o.connect(g);g.connect(this.master);o.start(t);o.stop(t+dur+0.02)},
  ruido(t,dur,vol,freq){if(!this.ctx)return;const n=this.ctx.sampleRate*dur,b=this.ctx.createBuffer(1,n,this.ctx.sampleRate),d=b.getChannelData(0);
    for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
    const src=this.ctx.createBufferSource();src.buffer=b;const f=this.ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=freq||1200;
    const g=this.ctx.createGain();g.gain.value=vol||0.12;src.connect(f);f.connect(g);g.connect(this.master);src.start(t)},
  fx(nome){this.init();if(!this.ctx||this.muted)return;if(this.ctx.state==='suspended')this.ctx.resume();
    const t=this.ctx.currentTime;
    if(nome==='clique')this.nota(660,t,0.07,'triangle',0.08);
    else if(nome==='comecar'){[523,659,784].forEach((f,i)=>this.nota(f,t+i*0.09,0.16,'triangle',0.14))}
    else if(nome==='gema'){this.nota(988,t,0.12,'sine',0.18);this.nota(1319,t+0.07,0.18,'sine',0.16)}
    else if(nome==='virar')this.ruido(t,0.08,0.06,2400);
    else if(nome==='par'){[659,880,1175].forEach((f,i)=>this.nota(f,t+i*0.08,0.2,'sine',0.15))}
    else if(nome==='erro'){this.nota(220,t,0.18,'sawtooth',0.05);this.nota(185,t+0.12,0.22,'sawtooth',0.05)}
    else if(nome==='flecha'){this.ruido(t,0.16,0.1,3200)}
    else if(nome==='alvo'){this.ruido(t,0.1,0.16,700);this.nota(392,t+0.02,0.16,'triangle',0.14)}
    else if(nome==='estrela'){this.nota(1568,t,0.1,'sine',0.14);this.nota(2093,t+0.05,0.16,'sine',0.12)}
    else if(nome==='agua'){this.ruido(t,0.25,0.05,900)}
    else if(nome==='pulo'){this.ruido(t,0.18,0.05,1500);this.nota(523,t,0.14,'sine',0.08);this.nota(784,t+0.07,0.16,'sine',0.08)}
    else if(nome==='orbita'){this.ruido(t,0.22,0.06,1800);this.nota(880,t,0.16,'sine',0.07);this.nota(1175,t+0.08,0.18,'sine',0.06)}
    else if(nome==='gelo'){this.ruido(t,0.3,0.07,5200);this.nota(1568,t,0.16,'sine',0.05)}
    else if(nome==='pedra'){this.ruido(t,0.14,0.16,420);this.nota(98,t,0.2,'sine',0.2)}
    else if(nome==='perfeito'){[784,988,1175,1568].forEach((f,i)=>this.nota(f,t+i*0.07,0.22,'sine',0.15))}
    else if(nome==='queda'){this.nota(392,t,0.3,'triangle',0.1);this.nota(262,t+0.16,0.4,'triangle',0.1)}
    else if(nome==='latido'){this.nota(320,t,0.09,'square',0.05);this.nota(280,t+0.12,0.09,'square',0.05)}
    else if(nome==='fim'){[784,659,523,659,784,1047].forEach((f,i)=>this.nota(f,t+i*0.13,0.24,'triangle',0.15))}
    else if(nome==='recorde'){[523,659,784,1047,1319,1568].forEach((f,i)=>this.nota(f,t+i*0.1,0.3,'sine',0.16))}},
  temas:{ /* melodia, baixo, ritmo de cada jogo */
    cobrinha:{ritmo:210,mel:[392,440,494,587,494,440,392,330,392,440,494,440,392,0,330,0],baixo:[131,0,196,0,147,0,196,0]},
    memoria:{ritmo:320,mel:[523,0,659,0,784,0,659,0,587,0,659,0,523,0,0,0],baixo:[131,0,0,0,175,0,0,0]},
    alvo:{ritmo:260,mel:[440,0,523,0,659,0,523,0,440,0,392,0,440,0,0,0],baixo:[110,0,165,0,110,0,165,0]},
    estrela:{ritmo:170,mel:[784,988,1175,988,784,659,784,988,1175,1319,1175,988,784,0,659,0],baixo:[196,0,247,0,196,0,247,0]},
    mangueira:{ritmo:230,mel:[523,587,659,587,784,659,587,523,440,523,587,523,440,0,392,0],baixo:[131,0,196,0,147,0,196,0]},
    masmorra:{ritmo:340,mel:[262,0,311,0,349,0,311,0,262,0,233,0,262,0,0,0],baixo:[65,0,0,0,78,0,0,0]},
    barco:{ritmo:240,mel:[392,0,494,0,587,0,494,0,440,0,494,0,392,0,0,0],baixo:[98,0,147,0,98,0,147,0]},
    mago:{ritmo:360,mel:[523,0,622,0,784,0,622,0,523,0,466,0,523,0,0,0],baixo:[87,0,0,0,104,0,0,0]},
    forja:{ritmo:280,mel:[330,0,330,0,392,0,330,0,294,0,330,0,262,0,0,0],baixo:[73,0,73,0,98,0,73,0]},
    pipa:{ritmo:320,mel:[523,659,784,659,880,784,659,587,523,659,784,1047,880,784,659,0],baixo:[131,0,196,0,147,0,196,0]},
    pesca:{ritmo:340,mel:[330,0,392,0,440,0,392,0,330,0,294,0,330,0,0,0],baixo:[82,0,82,0,98,0,73,0]},
    boliche:{ritmo:280,mel:[392,0,440,0,523,0,440,0,392,0,330,0,392,0,0,0],baixo:[98,0,98,0,110,0,87,0]},
    dado:{ritmo:300,mel:[440,0,523,0,659,0,523,0,440,0,392,0,440,0,0,0],baixo:[110,0,110,0,131,0,98,0]},
    tirolesa:{ritmo:200,mel:[587,659,784,659,880,784,659,587,523,587,659,784,880,0,784,0],baixo:[147,0,220,0,147,0,196,0]},
    balao:{ritmo:380,mel:[392,0,523,0,659,0,784,0,659,0,523,0,440,0,392,0],baixo:[98,0,0,0,131,0,0,0]},
    foguete:{ritmo:240,mel:[440,0,659,0,880,0,659,0,784,0,1047,0,880,0,659,0],baixo:[110,0,165,0,131,0,196,0]},
    farol:{ritmo:360,mel:[330,0,392,0,494,0,392,0,440,0,392,0,330,0,294,0],baixo:[82,0,0,0,98,0,0,0]},
    circo:{ritmo:300,mel:[523,0,659,0,784,0,659,0,880,0,784,0,659,0,587,0],baixo:[131,0,196,0,175,0,196,0]},
    ponte:{ritmo:330,mel:[392,0,494,0,587,0,494,0,440,0,587,0,659,0,587,0],baixo:[98,0,147,0,110,0,147,0]},
    moinho:{ritmo:290,mel:[440,523,659,523,587,659,784,659,587,523,440,523,392,0,440,0],baixo:[110,0,165,0,98,0,147,0]},
    natal:{ritmo:260,mel:[659,659,659,0,659,659,659,0,659,784,523,587,659,0,0,0],baixo:[131,0,196,0,165,0,196,0]},
    vulcao:{ritmo:240,mel:[330,392,466,392,523,466,392,330,294,330,392,466,587,523,466,0],baixo:[82,0,123,0,98,0,147,0]},
    tesouro:{ritmo:310,mel:[392,0,494,587,0,494,392,0,440,0,523,659,587,494,392,0],baixo:[98,0,147,0,110,0,147,0]},
    colmeia:{ritmo:240,mel:[659,784,659,784,880,784,659,587,659,784,659,784,1047,880,784,0],baixo:[131,0,196,0,147,0,196,0]},
    geleira:{ritmo:340,mel:[784,0,988,1175,0,988,880,784,659,0,784,988,1175,1319,1175,0],baixo:[98,0,147,0,131,0,147,0]},
    cometa:{ritmo:320,mel:[659,0,784,988,0,784,659,587,523,0,659,784,988,1175,988,0],baixo:[98,0,147,0,131,0,165,0]},
    deserto:{ritmo:300,mel:[440,0,523,587,0,659,587,523,466,0,523,440,392,0,440,0],baixo:[110,0,110,0,98,0,87,0]},
    sino:{ritmo:340,mel:[659,0,784,0,880,784,659,0,587,0,659,784,1047,880,784,0],baixo:[131,0,0,0,165,0,0,0]},
    trem:{ritmo:230,mel:[392,494,587,494,659,587,494,392,440,494,587,659,784,659,587,0],baixo:[98,0,147,0,110,0,147,0]},
    jardim:{ritmo:330,mel:[523,659,784,659,587,659,523,440,494,587,659,587,523,0,440,0],baixo:[131,0,196,0,147,0,196,0]},
    fogos:{ritmo:260,mel:[523,659,784,1047,784,659,880,1047,1175,1047,880,784,659,784,523,0],baixo:[131,0,196,0,165,0,196,0]},
    torres:{ritmo:300,mel:[330,0,392,0,440,0,392,0,330,0,294,0,330,0,0,0],baixo:[82,0,0,0,98,0,0,0]}},
  tocarTema(nome){this.init();if(!this.ctx)return;if(this.ctx.state==='suspended')this.ctx.resume();
    this.pararTema();this.tema=this.temas[nome];if(!this.tema)return;this.passo=0;
    const tick=()=>{if(!this.tema)return;const t=this.ctx.currentTime+0.03,i=this.passo%16;
      if(!this.muted){this.nota(this.tema.mel[i]*(window.temaDia?1.335:1),t,this.tema.ritmo/1000*0.95,window.temaDia?'sine':'triangle',0.07);
        if(i%2===0)this.nota(this.tema.baixo[(i/2)%8]*(window.temaDia?1.335:1),t,this.tema.ritmo/1000*1.8,'sine',0.09)}
      this.passo++;this.bgmTimer=setTimeout(tick,this.tema.ritmo)};
    tick()},
  pararTema(){if(this.bgmTimer)clearTimeout(this.bgmTimer);this.bgmTimer=null;this.tema=null},
  alternar(){this.init();this.muted=!this.muted;localStorage.setItem('bipo-som',this.muted?'0':'1');
    if(this.master)this.master.gain.value=this.muted?0:0.9;return this.muted}};
function atualizarBotaoSom(){$('somUse').setAttribute('href',som.muted?'#i-mudo':'#i-som')}
$('somBtn').onclick=()=>{som.alternar();atualizarBotaoSom();if(!som.muted)som.fx('clique')};
atualizarBotaoSom();
[['snakeStart','cobrinha'],['memStart','memoria'],['archStart','alvo'],['starStart','estrela'],['hoseStart','mangueira'],['towerStart','torres'],['dunStart','masmorra'],['boatStart','barco'],['magoStart','mago'],['forjaStart','forja'],['pipaStart','pipa'],['dadoStart','dado'],['bolStart','boliche'],['pesStart','pesca'],['tirStart','tirolesa'],['balStart','balao'],['fogStart','foguete'],['farStart','farol'],['cirStart','circo'],['ponStart','ponte'],['moiStart','moinho'],['natStart','natal'],['vulStart','vulcao'],['tesStart','tesouro'],['colStart','colmeia'],['gelStart','geleira'],['cmtStart','cometa'],['desStart','deserto'],['sinStart','sino'],['fgsStart','fogos'],['trmStart','trem'],['jarStart','jardim']]
  .forEach(([id,tema])=>$(id).addEventListener('click',()=>{som.fx('comecar');som.tocarTema(tema)}));
/* iPhone: destrava o audio no primeiro toque */
function destravarAudio(){som.init();if(!som.ctx)return;
  if(som.ctx.state==='suspended')som.ctx.resume();
  try{const b=som.ctx.createBuffer(1,1,22050),src=som.ctx.createBufferSource();
    src.buffer=b;src.connect(som.ctx.destination);src.start(0)}catch(e){}}
addEventListener('pointerdown',destravarAudio,{passive:true});
addEventListener('touchend',destravarAudio,{passive:true});
addEventListener('click',destravarAudio,{passive:true});

