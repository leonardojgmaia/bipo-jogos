const {origemOk,limite,sb,configOk}=require('./_lib');
module.exports=async(req,res)=>{
  if(!configOk(res))return;
  if(req.method!=='POST')return res.status(405).json({erro:'metodo'});
  if(!origemOk(req))return res.status(403).json({erro:'origem'});
  if(!limite(req,5,600000))return res.status(429).json({erro:'calma ai'});
  const {nome,assunto,mensagem}=req.body||{};
  const ok=(v,max)=>typeof v==='string'&&v.trim().length>=1&&v.trim().length<=max;
  if(!ok(nome,60)||!ok(assunto,100)||!ok(mensagem,2000))
    return res.status(400).json({erro:'campos'});
  const r=await sb('mensagens',{method:'POST',headers:{Prefer:'return=minimal'},
    body:JSON.stringify({nome:nome.trim(),assunto:assunto.trim(),mensagem:mensagem.trim()})});
  if(!r.ok)return res.status(502).json({erro:'banco indisponivel'});
  return res.status(201).json({ok:true});
};
