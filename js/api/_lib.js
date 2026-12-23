// Porteiro da Guilda: só estas funções falam com o Supabase (chave secreta na Vercel)
const SB_URL=process.env.SUPABASE_URL||'https://aclivxisvrnjhvbhofrz.supabase.co';
const SB_SECRET=process.env.SUPABASE_SECRET_KEY||'';
const hits=new Map();
function origemOk(req){
  const o=req.headers.origin||req.headers.referer||'';
  return o.startsWith('https://guildadejogos.vercel.app');
}
function limite(req,max,janelaMs,chave){
  const ip=((req.headers['x-forwarded-for']||'').split(',')[0].trim()||'sem-ip')+(chave?'|'+chave:'');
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
/* Avatares de perfil: id classe+sexo (js/avatares.js), sem tema.
   Servidor só aceita id desta lista; ausente vira o padrão. */
const AVATAR_PADRAO='humano-homem';
const AVATARES=['humano','barbaro','mago','arqueiro-elfo','clerigo','goblin',
  'lobisomem','ladino','bardo','druida','bruxo','vampiro']
  .flatMap(c=>[c+'-homem',c+'-mulher']);
function avatarValido(v){return AVATARES.includes(v)?v:null}
/* coluna avatar ainda não criada (SQL não rodado): PostgREST devolve
   erro citando a coluna; quem chama responde pedindo o SQL, sem quebrar */
async function faltaColunaAvatar(r){
  try{return /avatar/.test(await r.clone().text())}catch{return false}
}
const ERRO_AVATAR_SQL='falta a coluna avatar no banco: rode o querys/supabase-usuarios.sql no Supabase';
module.exports={origemOk,limite,sb,configOk,AVATAR_PADRAO,AVATARES,avatarValido,faltaColunaAvatar,ERRO_AVATAR_SQL};
