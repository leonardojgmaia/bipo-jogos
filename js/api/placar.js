const {origemOk,limite,sb,configOk,AVATAR_PADRAO,avatarValido}=require('./_lib');
const TETOS={'cobrinha-neon':10000,'memoria-cosmica':200,'acerte-o-alvo':500,
  'pega-a-estrela':3000,'mangueira':600,'torres':1400,'masmorra':2000,'barco':2000,'mago':3000,'forja':500,'pipa':3000,'dado':600,'boliche':800,'pesca':1000,'tirolesa':3000,'balao':1400,'foguete':4500,'farol':12000,'circo':10000,'ponte':8000,'moinho':3000,'natal':1500,'vulcao':2000};
module.exports=async(req,res)=>{
  if(!configOk(res))return;
  if(req.method==='GET'){
    const r=await sb('scores?select=player,game,points');
    if(!r.ok)return res.status(502).json({erro:'banco indisponivel',status:r.status});
    const rows=await r.json();
    /* avatar salvo de cada jogador (usuarios por nome); sem cadastro
       ou sem a coluna avatar, padrão — placar nunca quebra por isso */
    const avatares={};
    try{
      const u=await sb('usuarios?select=nome,avatar');
      if(u.ok)(await u.json()).forEach(x=>{
        const av=avatarValido(x.avatar);
        if(av&&x.nome){avatares[x.nome]=av;avatares[String(x.nome).toLowerCase()]=av}});
    }catch(e){}
    rows.forEach(x=>{x.avatar=avatares[x.player]||avatares[String(x.player).toLowerCase()]||AVATAR_PADRAO});
    return res.status(200).json(rows);
  }
  if(req.method!=='POST')return res.status(405).json({erro:'metodo'});
  if(!origemOk(req))return res.status(403).json({erro:'origem'});
  if(!limite(req,30,60000))return res.status(429).json({erro:'calma ai'});
  const {player,game,points}=req.body||{};
  if(typeof player!=='string'||player.trim().length<1||player.trim().length>10)
    return res.status(400).json({erro:'nome'});
  if(typeof game!=='string'||!/^[a-z0-9-]{1,40}$/.test(game))
    return res.status(400).json({erro:'jogo'});
  const teto=TETOS[game]||20000;
  if(!Number.isInteger(points)||points<0||points>teto)
    return res.status(400).json({erro:'pontos'});
  // recorde só sobe: lê o atual e grava apenas se for maior
  const q='scores?select=points&player=eq.'+encodeURIComponent(player.trim())+
    '&game=eq.'+encodeURIComponent(game);
  const atual=await sb(q);
  if(atual.ok){const rows=await atual.json();
    if(rows.length&&rows[0].points>=points)return res.status(200).json({ok:true,mantido:true});}
  const r=await sb('scores?on_conflict=player,game',{method:'POST',
    headers:{Prefer:'resolution=merge-duplicates'},
    body:JSON.stringify({player:player.trim(),game,points,updated_at:new Date().toISOString()})});
  if(!r.ok)return res.status(502).json({erro:'banco indisponivel'});
  return res.status(200).json({ok:true});
};
