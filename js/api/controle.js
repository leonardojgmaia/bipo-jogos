// Controle da Guilda: login e-mail+senha, perfis Administrador e Jogador.
// Administrador principal: CONTROLE_EMAIL + hash PBKDF2 em CONTROLE_SENHA_HASH
// (Vercel); sessões assinadas com CONTROLE_SECRET (Vercel). Usuários criados
// no painel ficam na tabela usuarios do Supabase, senha só como hash.
const crypto=require('crypto');
const {origemOk,limite,sb,configOk,AVATAR_PADRAO,avatarValido,faltaColunaAvatar,ERRO_AVATAR_SQL}=require('./_lib');
const EMAIL=(process.env.CONTROLE_EMAIL||'').trim().toLowerCase();
const HASH=process.env.CONTROLE_SENHA_HASH||'';
const SECRET=process.env.CONTROLE_SECRET||'';
const PERFIS=['Administrador','Jogador'];
function b64u(b){return Buffer.from(b).toString('base64url')}
function assinar(payload){
  const corpo=b64u(JSON.stringify(payload));
  return corpo+'.'+crypto.createHmac('sha256',SECRET).update(corpo).digest('base64url');
}
function verificarToken(tok){
  if(!tok||!SECRET)return null;
  const [corpo,sig]=tok.split('.');
  if(!corpo||!sig)return null;
  const esperado=crypto.createHmac('sha256',SECRET).update(corpo).digest('base64url');
  if(sig.length!==esperado.length||!crypto.timingSafeEqual(Buffer.from(sig),Buffer.from(esperado)))return null;
  try{const p=JSON.parse(Buffer.from(corpo,'base64url').toString());
    if(p.exp<Date.now()||p.perfil!=='Administrador')return null;return p}catch{return null}
}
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
  /* com avatar; se a coluna ainda não existir (SQL não rodado), tenta sem
     ela para o login atual não quebrar */
  let r=await sb('usuarios?select=id,nome,email,senha_hash,perfil,ativo,avatar&email=eq.'+encodeURIComponent(email)+'&limit=1');
  if(!r.ok)r=await sb('usuarios?select=id,nome,email,senha_hash,perfil,ativo&email=eq.'+encodeURIComponent(email)+'&limit=1');
  if(!r.ok)return null;
  const rows=await r.json();
  const u=rows[0]||null;
  if(u)u.avatar=avatarValido(u.avatar)||AVATAR_PADRAO;
  return u;
}
/* duplicado case-insensitive por nome ou e-mail (ilike sem curingas do usuário),
   mesmo padrão do cadastro de jogador. Retorna {nome,email} ou null se falhar. */
async function duplicado(nome,email,excetoId){
  const esc=v=>v.replace(/[%_\\]/g,'\\$&');
  const q=campo=>sb('usuarios?select=id&'+campo+'=ilike.'+encodeURIComponent(esc(campo==='nome'?nome:email))+'&limit=10');
  const [rn,re]=await Promise.all([q('nome'),q('email')]);
  if(!rn.ok||!re.ok)return null;
  const [ln,le]=await Promise.all([rn.json(),re.json()]);
  return {nome:ln.some(u=>u.id!==excetoId),email:le.some(u=>u.id!==excetoId)};
}
function erroDuplicado(d){
  if(d.nome&&d.email)return 'já existe usuário com esse nome e com esse e-mail';
  if(d.nome)return 'já existe usuário com esse nome, escolha outro';
  return 'já existe usuário com esse e-mail';
}
module.exports=async(req,res)=>{
  if(!configOk(res))return;
  if(!origemOk(req))return res.status(403).json({erro:'origem'});
  const corpo=req.body||{};
  // Login (sem token)
  if(req.method==='POST'&&!corpo.acao){
    if(!limite(req,10,600000))return res.status(429).json({erro:'muitas tentativas, espere um pouco'});
    if(!EMAIL||!HASH||!SECRET)
      return res.status(401).json({erro:'e-mail ou senha incorretos'});
    const {email,senha}=corpo;
    if(typeof email!=='string'||typeof senha!=='string')
      return res.status(400).json({erro:'campos'});
    const em=email.trim().toLowerCase();
    if(em===EMAIL&&senhaConfere(senha,HASH)){
      const token=assinar({email:em,perfil:'Administrador',exp:Date.now()+12*3600*1000});
      const cadastro=await buscarUsuario(em);
      return res.status(200).json({ok:true,token,nome:(cadastro&&cadastro.nome)||process.env.CONTROLE_NOME||em,avatar:(cadastro&&cadastro.avatar)||AVATAR_PADRAO});
    }
    const u=await buscarUsuario(em);
    if(u&&u.ativo&&u.perfil==='Administrador'&&senhaConfere(senha,u.senha_hash)){
      const token=assinar({email:em,perfil:'Administrador',exp:Date.now()+12*3600*1000});
      return res.status(200).json({ok:true,token,nome:u.nome,avatar:u.avatar});
    }
    return res.status(401).json({erro:'e-mail ou senha incorretos, ou usuario suspenso/sem acesso'});
  }
  const sessao=verificarToken((req.headers.authorization||'').replace(/^Bearer /,''));
  if(!sessao)return res.status(401).json({erro:'sessao invalida ou expirada'});
  if(req.method==='GET'){
    const tipo=(req.query&&req.query.tipo)||'';
    if(tipo==='mensagens'){
      const r=await sb('mensagens?select=id,nome,assunto,mensagem,criado_em,visto&order=criado_em.desc&limit=500');
      if(!r.ok)return res.status(502).json({erro:'banco indisponivel'});
      return res.status(200).json({mensagens:await r.json()});
    }
    if(tipo==='ranking'){
      const r=await sb('scores?select=player,game,points,updated_at&order=points.desc&limit=1000');
      if(!r.ok)return res.status(502).json({erro:'banco indisponivel'});
      return res.status(200).json({ranking:await r.json()});
    }
    if(tipo==='usuarios'){
      let r=await sb('usuarios?select=id,nome,email,perfil,ativo,criado_em,avatar&order=criado_em.desc&limit=500');
      if(!r.ok) /* coluna avatar ainda não criada: lista sem ela, padrão */
        r=await sb('usuarios?select=id,nome,email,perfil,ativo,criado_em&order=criado_em.desc&limit=500');
      if(!r.ok)return res.status(502).json({erro:'tabela usuarios indisponivel: rode o querys/supabase-usuarios.sql'});
      const usuarios=(await r.json()).map(u=>({...u,avatar:avatarValido(u.avatar)||AVATAR_PADRAO}));
      return res.status(200).json({usuarios});
    }
    return res.status(400).json({erro:'tipo invalido'});
  }
  if(req.method==='POST'){
    const {acao,id,nome,email,senha,perfil,ativo,avatar}=corpo;
    const avatarOk=avatar===undefined?AVATAR_PADRAO:avatarValido(avatar);
    if(acao==='criar_usuario'){
      if(typeof nome!=='string'||!nome.trim()||nome.length>60||
         typeof email!=='string'||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())||
         typeof senha!=='string'||senha.length<8||!PERFIS.includes(perfil))
        return res.status(400).json({erro:'campos invalidos (senha com 8+ caracteres)'});
      const nm=nome.trim(),em=email.trim().toLowerCase();
      if(nm.toLowerCase()==='visitante')
        return res.status(409).json({erro:'"Visitante" é o nome de quem não está logado, escolha outro nome'});
      let dup=await duplicado(nm,em);
      if(!dup)return res.status(502).json({erro:'nao consegui criar agora, tente de novo'});
      if(EMAIL&&em===EMAIL)dup.email=true;
      if(dup.nome||dup.email)return res.status(409).json({erro:erroDuplicado(dup)});
      if(!avatarOk)return res.status(400).json({erro:'avatar invalido'});
      const r=await sb('usuarios',{method:'POST',headers:{Prefer:'return=minimal'},
        body:JSON.stringify({nome:nm,email:em,
          senha_hash:gerarHash(senha),perfil,ativo:true,avatar:avatarOk})});
      if(r.status===409){ /* corrida: alguém cadastrou entre a conferência e o insert */
        dup=await duplicado(nm,em);
        return res.status(409).json({erro:dup?erroDuplicado(dup):'já existe usuário com esse e-mail'});
      }
      if(!r.ok)return res.status(502).json({erro:await faltaColunaAvatar(r)?ERRO_AVATAR_SQL:'nao consegui criar (tabela usuarios existe?)'});
      return res.status(201).json({ok:true});
    }
    if(acao==='editar_usuario'){
      if(!Number.isInteger(id))return res.status(400).json({erro:'id invalido'});
      if(typeof nome!=='string'||!nome.trim()||nome.length>60||
         typeof email!=='string'||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())||
         !PERFIS.includes(perfil)||typeof ativo!=='boolean'||
         (senha!==undefined&&senha!==''&&(typeof senha!=='string'||senha.length<8)))
        return res.status(400).json({erro:'campos invalidos (nova senha com 8+ caracteres)'});
      const nm=nome.trim(),em=email.trim().toLowerCase();
      if(nm.toLowerCase()==='visitante')
        return res.status(409).json({erro:'"Visitante" é o nome de quem não está logado, escolha outro nome'});
      const ra=await sb('usuarios?select=id,email&id=eq.'+id+'&limit=1');
      if(!ra.ok)return res.status(502).json({erro:'nao consegui editar agora, tente de novo'});
      const atual=(await ra.json())[0];
      if(!atual)return res.status(404).json({erro:'usuário não encontrado'});
      let dup=await duplicado(nm,em,id);
      if(!dup)return res.status(502).json({erro:'nao consegui editar agora, tente de novo'});
      if(EMAIL&&em===EMAIL&&atual.email!==EMAIL)dup.email=true;
      if(dup.nome||dup.email)return res.status(409).json({erro:erroDuplicado(dup)});
      if(!avatarOk)return res.status(400).json({erro:'avatar invalido'});
      const dados={nome:nm,email:em,perfil,ativo,avatar:avatarOk};
      if(senha)dados.senha_hash=gerarHash(senha);
      const r=await sb('usuarios?id=eq.'+id,{method:'PATCH',headers:{Prefer:'return=minimal'},
        body:JSON.stringify(dados)});
      if(r.status===409){ /* corrida entre a conferência e o update */
        dup=await duplicado(nm,em,id);
        return res.status(409).json({erro:dup?erroDuplicado(dup):'já existe usuário com esse e-mail'});
      }
      if(!r.ok)return res.status(502).json({erro:await faltaColunaAvatar(r)?ERRO_AVATAR_SQL:'nao consegui editar (tabela usuarios existe?)'});
      return res.status(200).json({ok:true});
    }
    if(acao==='marcar_visto'||acao==='marcar_nao_visto'){
      if(!Number.isInteger(id))return res.status(400).json({erro:'id invalido'});
      const r=await sb('mensagens?id=eq.'+id,{method:'PATCH',headers:{Prefer:'return=minimal'},
        body:JSON.stringify({visto:acao==='marcar_visto'})});
      if(!r.ok)return res.status(502).json({erro:'falta a coluna visto: rode o SQL'});
      return res.status(200).json({ok:true});
    }
    if(!Number.isInteger(id))return res.status(400).json({erro:'id invalido'});
    if(acao==='suspender'||acao==='ativar'){
      const r=await sb('usuarios?id=eq.'+id,{method:'PATCH',headers:{Prefer:'return=minimal'},
        body:JSON.stringify({ativo:acao==='ativar'})});
      if(!r.ok)return res.status(502).json({erro:'banco indisponivel'});
      return res.status(200).json({ok:true});
    }
    if(acao==='trocar_perfil'){
      if(!PERFIS.includes(perfil))return res.status(400).json({erro:'perfil invalido'});
      const r=await sb('usuarios?id=eq.'+id,{method:'PATCH',headers:{Prefer:'return=minimal'},
        body:JSON.stringify({perfil})});
      if(!r.ok)return res.status(502).json({erro:'banco indisponivel'});
      return res.status(200).json({ok:true});
    }
    if(acao==='remover'){
      const r=await sb('usuarios?id=eq.'+id,{method:'DELETE',headers:{Prefer:'return=minimal'}});
      if(!r.ok)return res.status(502).json({erro:'banco indisponivel'});
      return res.status(200).json({ok:true});
    }
    return res.status(400).json({erro:'acao invalida'});
  }
  return res.status(405).json({erro:'metodo'});
};
