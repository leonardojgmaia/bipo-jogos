/* Estrela */
let starPts=0,starTime=30,starTimer=null;const star=$('star');
const moveStar=()=>{star.style.left=(12+Math.random()*76)+'%';star.style.top=(14+Math.random()*72)+'%'};
star.addEventListener('pointerdown',e=>{e.preventDefault();if(!starTimer)return;som.fx('estrela');starPts+=10;$('starPoints').textContent=starPts;burst(star);moveStar()});
function burst(el){
  const arena=$('starArena'),r=el.getBoundingClientRect(),a=arena.getBoundingClientRect();
  for(let i=0;i<10;i++){
    const sp=document.createElement('span');sp.className='spark';
    sp.style.left=(r.left-a.left+r.width/2-5)+'px';sp.style.top=(r.top-a.top+r.height/2-5)+'px';
    const ang=i/10*Math.PI*2,dist=44+Math.random()*30;
    sp.style.setProperty('--dx',Math.cos(ang)*dist+'px');
    sp.style.setProperty('--dy',Math.sin(ang)*dist+'px');
    arena.appendChild(sp);setTimeout(()=>sp.remove(),600);
  }
}
$('starStart').onclick=()=>{$('starOverlay').classList.add('hide');
  starPts=0;starTime=30;$('starPoints').textContent=0;$('starTime').textContent=starTime;
  star.hidden=false;moveStar();clearInterval(starTimer);
  starTimer=setInterval(starTick,1000);
};
function starTick(){starTime--;$('starTime').textContent=starTime;
  if(starTime<=0){clearInterval(starTimer);starTimer=null;star.hidden=true;
    const r=store.saveScore('pega-a-estrela',starPts);
    
    showEnd('A estrela se apagou!',starPts,r,()=>$('starStart').click(),'','estrela')}}
