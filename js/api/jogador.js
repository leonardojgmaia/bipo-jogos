// Cadastro e login do jogador (public.usuarios). Cadastro cria só Jogador;
// o Entrar aceita qualquer perfil ativo (Jogador ou Administrador) e também
// o administrador principal das variáveis da Vercel, igual ao /controle.
// Senha só como hash PBKDF2.
const crypto=require('crypto');
const {origemOk,limite,sb,configOk}=require('./_lib');
function senhaConfere(senha,hash){
  const partes=String(hash||'').split('$');
  if(partes.length!==4||partes[0]!=='pbkdf2')return false;
  const iter=parseInt(partes[1],10),salt=Buffer.from(partes[2],'base64'),esperado=Buffer.from(partes[3],'base64');
  const calc=crypto.pbkdf2Sync(senha,salt,iter,esperado.length,'sha256');
  return calc.length===esperado.length&&crypto.timingSafeEqual(calc,esperado);
}
function gerarHash(senha){
  const salt=crypto.randomBytes(16);
  const calc=crypto.pbkdf2Sync(senha,salt,210000,32,'sha256');
  return 'pbkdf2$210000$'+salt.toString('base64')+'$'+calc.toString('base64');
}
async function buscarUsuario(email){
  const r=await sb('usuarios?select=id,nome,email,senha_hash,perfil,ativo&email=eq.'+encodeURIComponent(email)+'&limit=1');
  if(!r.ok)return null;
  const rows=await r.json();
  return rows[0]||null;
}
/* duplicado case-insensitive por nome ou e-mail (ilike sem curingas do usuário).
   Retorna {nome:boolean,email:boolean} ou null se a conferência falhar. */
async function duplicado(nome,email){
  const esc=v=>v.replace(/[%_\\]/g,'\\$&');
  const q=campo=>sb('usuarios?select=id&'+campo+'=ilike.'+encodeURIComponent(esc(campo==='nome'?nome:email))+'&limit=1');
  const [rn,re]=await Promise.all([q('nome'),q('email')]);
  if(!rn.ok||!re.ok)return null;
  const [ln,le]=await Promise.all([rn.json(),re.json()]);
  return {nome:ln.length>0,email:le.length>0};
}
function erroDuplicado(d){
  if(d.nome&&d.email)return 'esse nome e esse e-mail já estão cadastrados, use o Entrar';
  if(d.nome)return 'esse nome de aventureiro já está cadastrado, escolha outro';
  return 'esse e-mail já está cadastrado, use o Entrar';
}
module.exports=async(req,res)=>{
  if(!configOk(res))return;
  if(!origemOk(req))return res.status(403).json({erro:'origem'});
  if(req.method!=='POST')return res.status(405).json({erro:'método'});
  if(!limite(req,10,600000))return res.status(429).json({erro:'muitas tentativas, espere um pouco'});
  const {acao,nome,email,senha}=req.body||{};
  const em=typeof email==='string'?email.trim().toLowerCase():'';
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em))
    return res.status(400).json({erro:'informe um e-mail válido'});
  if(acao==='cadastrar'){
    const nm=typeof nome==='string'?nome.trim():'';
    if(!nm||nm.length>10)
      return res.status(400).json({erro:'nome de aventureiro com até 10 caracteres'});
    if(typeof senha!=='string'||senha.length<8)
      return res.status(400).json({erro:'a senha precisa de 8 ou mais caracteres'});
    if(nm.toLowerCase()==='visitante')
      return res.status(409).json({erro:'"Visitante" é o nome de quem não está logado, escolha outro nome'});
    const emailPrincipal=(process.env.CONTROLE_EMAIL||'').trim().toLowerCase();
    let dup=await duplicado(nm,em);
    if(!dup)return res.status(502).json({erro:'não consegui cadastrar agora, tente de novo'});
    if(emailPrincipal&&em===emailPrincipal)dup.email=true;
    if(dup.nome||dup.email)return res.status(409).json({erro:erroDuplicado(dup)});
    const r=await sb('usuarios',{method:'POST',headers:{Prefer:'return=minimal'},
      body:JSON.stringify({nome:nm,email:em,senha_hash:gerarHash(senha),perfil:'Jogador',ativo:true})});
    if(r.status===409){ /* corrida: alguém cadastrou entre a conferência e o insert */
      dup=await duplicado(nm,em);
      return res.status(409).json({erro:dup?erroDuplicado(dup):'esse e-mail já está cadastrado, use o Entrar'});
    }
    if(!r.ok)return res.status(502).json({erro:'não consegui cadastrar agora, tente de novo'});
    return res.status(201).json({ok:true,nome:nm});
  }
  if(acao==='entrar'){
    if(typeof senha!=='string'||!senha)
      return res.status(400).json({erro:'informe sua senha'});
    const emailPrincipal=(process.env.CONTROLE_EMAIL||'').trim().toLowerCase();
    const hashPrincipal=process.env.CONTROLE_SENHA_HASH||'';
    if(emailPrincipal&&hashPrincipal&&em===emailPrincipal&&senhaConfere(senha,hashPrincipal)){
      const cadastro=await buscarUsuario(em);
      const nome=(cadastro&&cadastro.nome)||process.env.CONTROLE_NOME||em.split('@')[0].slice(0,10);
      return res.status(200).json({ok:true,nome});
    }
    const u=await buscarUsuario(em);
    if(u&&u.ativo&&senhaConfere(senha,u.senha_hash))
      return res.status(200).json({ok:true,nome:u.nome});
    return res.status(401).json({erro:'e-mail ou senha incorretos'});
  }
  return res.status(400).json({erro:'ação inválida'});
};
