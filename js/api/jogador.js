// Cadastro e login do jogador (public.usuarios). Cadastro cria só Jogador;
// o Entrar aceita qualquer perfil ativo (Jogador ou Administrador) e também
// o administrador principal das variáveis da Vercel, igual ao /controle.
// Senha só como hash PBKDF2.
const crypto=require('crypto');
const {origemOk,limite,sb,configOk,AVATAR_PADRAO,avatarValido,faltaColunaAvatar,ERRO_AVATAR_SQL}=require('./_lib');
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
  /* com avatar; sem a coluna (SQL não rodado) tenta sem, login não quebra */
  let r=await sb('usuarios?select=id,nome,email,senha_hash,perfil,ativo,avatar&email=eq.'+encodeURIComponent(email)+'&limit=1');
  if(!r.ok)r=await sb('usuarios?select=id,nome,email,senha_hash,perfil,ativo&email=eq.'+encodeURIComponent(email)+'&limit=1');
  if(!r.ok)return null;
  const rows=await r.json();
  const u=rows[0]||null;
  if(u)u.avatar=avatarValido(u.avatar)||AVATAR_PADRAO;
  return u;
}
/* duplicado case-insensitive por nome ou e-mail (ilike sem curingas do usuário).
   Retorna {nome:boolean,email:boolean} ou null se a conferência falhar. */
async function duplicado(nome,email,excluirId){
  const esc=v=>v.replace(/[%_\\]/g,'\\$&');
  const q=campo=>sb('usuarios?select=id&'+campo+'=ilike.'+encodeURIComponent(esc(campo==='nome'?nome:email))+'&limit=5');
  const [rn,re]=await Promise.all([q('nome'),q('email')]);
  if(!rn.ok||!re.ok)return null;
  const [ln,le]=await Promise.all([rn.json(),re.json()]);
  const outro=rows=>rows.some(r=>r.id!==excluirId);
  return {nome:outro(ln),email:outro(le)};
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
  const {acao,nome,email,senha,senha2,emailAtual,senhaAtual,avatar}=req.body||{};
  /* recuperar o avatar salvo (sessão antiga sem avatar ou avatar trocado
     no /controle): devolve só o avatar, que já é público no placar;
     limite próprio pra não gastar as tentativas de login */
  if(acao==='avatar'){
    if(!limite(req,60,600000,'jogador-avatar'))return res.status(429).json({erro:'calma ai'});
    const emAv=typeof email==='string'?email.trim().toLowerCase():'';
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(emAv))
      return res.status(400).json({erro:'informe um e-mail válido'});
    const uAv=await buscarUsuario(emAv);
    return res.status(200).json({ok:true,avatar:(uAv&&uAv.avatar)||AVATAR_PADRAO});
  }
  if(!limite(req,10,600000))return res.status(429).json({erro:'muitas tentativas, espere um pouco'});
  const avatarOk=avatar===undefined?null:avatarValido(avatar);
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
    if(avatar!==undefined&&!avatarOk)
      return res.status(400).json({erro:'avatar inválido'});
    const novo={nome:nm,email:em,senha_hash:gerarHash(senha),perfil:'Jogador',ativo:true};
    if(avatarOk)novo.avatar=avatarOk;
    const r=await sb('usuarios',{method:'POST',headers:{Prefer:'return=minimal'},
      body:JSON.stringify(novo)});
    if(r.status===409){ /* corrida: alguém cadastrou entre a conferência e o insert */
      dup=await duplicado(nm,em);
      return res.status(409).json({erro:dup?erroDuplicado(dup):'esse e-mail já está cadastrado, use o Entrar'});
    }
    if(!r.ok)return res.status(502).json({erro:await faltaColunaAvatar(r)?ERRO_AVATAR_SQL:'não consegui cadastrar agora, tente de novo'});
    return res.status(201).json({ok:true,nome:nm,avatar:avatarOk||AVATAR_PADRAO});
  }
  if(acao==='entrar'){
    if(typeof senha!=='string'||!senha)
      return res.status(400).json({erro:'informe sua senha'});
    const emailPrincipal=(process.env.CONTROLE_EMAIL||'').trim().toLowerCase();
    const hashPrincipal=process.env.CONTROLE_SENHA_HASH||'';
    if(emailPrincipal&&hashPrincipal&&em===emailPrincipal&&senhaConfere(senha,hashPrincipal)){
      const cadastro=await buscarUsuario(em);
      const nome=(cadastro&&cadastro.nome)||process.env.CONTROLE_NOME||em.split('@')[0].slice(0,10);
      return res.status(200).json({ok:true,nome,avatar:(cadastro&&cadastro.avatar)||AVATAR_PADRAO});
    }
    const u=await buscarUsuario(em);
    if(u&&u.ativo&&senhaConfere(senha,u.senha_hash))
      return res.status(200).json({ok:true,nome:u.nome,avatar:u.avatar});
    return res.status(401).json({erro:'e-mail ou senha incorretos'});
  }
  if(acao==='editar'){
    /* editar o próprio usuário: a sessão local sozinha não prova identidade,
       então a senha atual é exigida e conferida aqui */
    const nm=typeof nome==='string'?nome.trim():'';
    const emAtual=typeof emailAtual==='string'?emailAtual.trim().toLowerCase():'';
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(emAtual))
      return res.status(400).json({erro:'entre na sua conta para editar'});
    if(!nm||nm.length>10)
      return res.status(400).json({erro:'nome de aventureiro com até 10 caracteres'});
    if(nm.toLowerCase()==='visitante')
      return res.status(409).json({erro:'"Visitante" é o nome de quem não está logado, escolha outro nome'});
    if(typeof senhaAtual!=='string'||!senhaAtual)
      return res.status(400).json({erro:'informe sua senha atual para salvar'});
    if(senha!==undefined&&senha!==''&&(typeof senha!=='string'||senha.length<8))
      return res.status(400).json({erro:'a nova senha precisa de 8 ou mais caracteres'});
    if(senha&&senha!==senha2)
      return res.status(400).json({erro:'as senhas não conferem'});
    const emailPrincipal=(process.env.CONTROLE_EMAIL||'').trim().toLowerCase();
    const hashPrincipal=process.env.CONTROLE_SENHA_HASH||'';
    const u=await buscarUsuario(emAtual);
    if(!u||!u.ativo||!senhaConfere(senhaAtual,u.senha_hash)){
      /* administrador principal das variáveis: sem cadastro editável */
      if(emailPrincipal&&hashPrincipal&&emAtual===emailPrincipal&&senhaConfere(senhaAtual,hashPrincipal))
        return res.status(409).json({erro:'sua conta é a do administrador principal e não tem cadastro editável por aqui'});
      return res.status(401).json({erro:'senha atual incorreta'});
    }
    let dup=await duplicado(nm,em,u.id);
    if(!dup)return res.status(502).json({erro:'não consegui salvar agora, tente de novo'});
    if(emailPrincipal&&em===emailPrincipal&&u.email!==emailPrincipal)dup.email=true;
    if(dup.nome||dup.email)return res.status(409).json({erro:erroDuplicado(dup)});
    if(avatar!==undefined&&!avatarOk)
      return res.status(400).json({erro:'avatar inválido'});
    const dados={nome:nm,email:em};
    if(avatarOk)dados.avatar=avatarOk;
    if(senha)dados.senha_hash=gerarHash(senha);
    const r=await sb('usuarios?id=eq.'+u.id,{method:'PATCH',headers:{Prefer:'return=minimal'},
      body:JSON.stringify(dados)});
    if(r.status===409){ /* corrida entre a conferência e o update */
      dup=await duplicado(nm,em,u.id);
      return res.status(409).json({erro:dup?erroDuplicado(dup):'esse e-mail já está cadastrado, use o Entrar'});
    }
    if(!r.ok)return res.status(502).json({erro:await faltaColunaAvatar(r)?ERRO_AVATAR_SQL:'não consegui salvar agora, tente de novo'});
    return res.status(200).json({ok:true,nome:nm,email:em,avatar:avatarOk||u.avatar});
  }
  return res.status(400).json({erro:'ação inválida'});
};
