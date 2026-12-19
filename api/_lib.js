// Porteiro da Guilda: só estas funções falam com o Supabase (chave secreta na Vercel)
const SB_URL=process.env.SUPABASE_URL||'https://aclivxisvrnjhvbhofrz.supabase.co';
const SB_SECRET=process.env.SUPABASE_SECRET_KEY||'';
const hits=new Map();
function origemOk(req){
  const o=req.headers.origin||req.headers.referer||'';
  return o.startsWith('https://guildadejogos.vercel.app');
}
function limite(req,max,janelaMs){
  const ip=(req.headers['x-forwarded-for']||'').split(',')[0].trim()||'sem-ip';
  const agora=Date.now(),lista=(hits.get(ip)||[]).filter(t=>agora-t<janelaMs);
  if(lista.length>=max)return false;
  lista.push(agora);hits.set(ip,lista);return true;
}
async function sb(path,opts={}){
  return fetch(SB_URL+'/rest/v1/'+path,{...opts,headers:{
    apikey:SB_SECRET,'Content-Type':'application/json',...(opts.headers||{})}});
}
function configOk(res){
  if(SB_SECRET)return true;
  res.status(500).json({erro:'porteiro sem chave configurada'});return false;
}
module.exports={origemOk,limite,sb,configOk};
