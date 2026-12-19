/* Runas */
const icons=['sword','shield','potion','gem','key','crown','scroll','egg'];
const svgIcon=n=>'<svg class="ic" aria-hidden="true"><use href="#i-'+n+'"/></svg>';
let open=[],matched=0,moves=0,lock=false;
function startMem(){$('memOverlay').classList.add('hide');
  const deck=[...icons,...icons].sort(()=>Math.random()-.5);
  open=[];matched=0;moves=0;lock=false;
  $('memMoves').textContent=0;
  $('memGrid').innerHTML='';
  deck.forEach(icon=>{
    const b=document.createElement('button');b.type='button';b.innerHTML='<svg class="ic" aria-hidden="true"><use href="#i-rune"/></svg>';b.dataset.icon=icon;
    b.onclick=()=>{
      if(lock||b.classList.contains('aberta'))return;
      som.fx('virar');b.innerHTML=svgIcon(icon);b.classList.add('aberta');open.push(b);
      if(open.length===2){
        moves++;$('memMoves').textContent=moves;
        if(open[0].dataset.icon===open[1].dataset.icon){
          som.fx('par');matched++;open.forEach(x=>x.classList.add('match'));open=[];
          if(matched===icons.length){
            const pts=Math.max(10,200-moves*10);
            const r=store.saveScore('memoria-cosmica',pts);
            
            showEnd('Runas decifradas!',pts,r,()=>$('memStart').click(),'Você achou todos os pares em '+moves+' jogadas.','memoria');
          }
        }else{som.fx('erro');lock=true;setTimeout(()=>{open.forEach(x=>{x.innerHTML='<svg class="ic" aria-hidden="true"><use href="#i-rune"/></svg>';x.classList.remove('aberta')});open=[];lock=false},700)}
      }
    };
    $('memGrid').appendChild(b);
  });
}
$('memStart').onclick=startMem;startMem();$('memOverlay').classList.remove('hide');

