// Jogador da Guilda: cadastro publico (perfil Jogador), login e troca de senha.
const crypto=require('crypto');
const {origemOk,limite,sb,configOk}=require('./_lib');
const SECRET=process.env.CONTROLE_SECRET||'';
function b64u(b){return Buffer.from(b).toString('base64url')}
function assinar(p){const c=b64u(JSON.stringify(p));return c+'.'+crypto.createHmac('sha256',SECRET).update(c).digest('base64url')}
function verificar(tok){if(!tok||!SECRET)return null;const[c,s]=tok.split('.');if(!c||!s)return null;
  const e=crypto.createHmac('sha256',SECRET).update(c).digest('base64url');
  if(s.length!==e.length||!crypto.timingSafeEqual(Buffer.from(s),Buffer.from(e)))return null;
  try{const p=JSON.parse(Buffer.from(c,'base64url').toString());return p.exp>Date.now()?p:null}catch{return null}}
function confere(senha,hash){const p=String(hash||'').split('$');if(p.length!==4)return false;
  const esp=Buffer.from(p[3],'base64'),calc=crypto.pbkdf2Sync(senha,Buffer.from(p[2],'base64'),parseInt(p[1],10),esp.length,'sha256');
  return calc.length===esp.length&&crypto.timingSafeEqual(calc,esp)}
function gerarHash(senha){const salt=crypto.randomBytes(16);
  return 'pbkdf2$210000$'+salt.toString('base64')+'$'+crypto.pbkdf2Sync(senha,salt,210000,32,'sha256').toString('base64')}
async function buscar(email){const r=await sb('usuarios?select=id,nome,email,senha_hash,perfil,ativo,criado_em&email=eq.'+encodeURIComponent(email)+'&limit=1');
  if(!r.ok)return null;const rows=await r.json();return rows[0]||null}
module.exports=async(req,res)=>{
  if(!configOk(res))return;
  if(!origemOk(req))return res.status(403).json({erro:'origem'});
  const corpo=req.body||{};
  if(req.method==='POST'&&corpo.acao==='cadastrar'){
    if(!limite(req,5,600000))return res.status(429).json({erro:'muitas tentativas, espere um pouco'});
    const{nome,email,senha}=corpo;
    if(typeof nome!=='string'||!nome.trim()||nome.trim().length>10||
       typeof email!=='string'||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())||
       typeof senha!=='string'||senha.length<8)
      return res.status(400).json({erro:'campos invalidos (nome ate 10 letras, senha com 8+ caracteres)'});
    const r=await sb('usuarios',{method:'POST',headers:{Prefer:'return=minimal'},
      body:JSON.stringify({nome:nome.trim(),email:email.trim().toLowerCase(),senha_hash:gerarHash(senha),perfil:'Jogador',ativo:true})});
    if(r.status===409)return res.status(409).json({erro:'e-mail ja cadastrado'});
    if(!r.ok)return res.status(502).json({erro:'nao consegui cadastrar'});
    return res.status(201).json({ok:true});
  }
  if(req.method==='POST'&&corpo.acao==='entrar'){
    if(!limite(req,10,600000))return res.status(429).json({erro:'muitas tentativas, espere um pouco'});
    const{email,senha}=corpo;
    if(typeof email!=='string'||typeof senha!=='string')return res.status(400).json({erro:'campos'});
    const u=await buscar(email.trim().toLowerCase());
    if(!u||!u.ativo||!confere(senha,u.senha_hash))
      return res.status(401).json({erro:'e-mail ou senha incorretos'});
    const token=assinar({email:u.email,perfil:u.perfil,exp:Date.now()+30*24*3600*1000});
    return res.status(200).json({ok:true,token,nome:u.nome,email:u.email,perfil:u.perfil,criado_em:u.criado_em});
  }
  const sessao=verificar((req.headers.authorization||'').replace(/^Bearer /,''));
  if(!sessao)return res.status(401).json({erro:'sessao invalida ou expirada'});
  if(req.method==='GET'){
    const u=await buscar(sessao.email);
    if(!u||!u.ativo)return res.status(401).json({erro:'usuario indisponivel'});
    return res.status(200).json({nome:u.nome,email:u.email,perfil:u.perfil,criado_em:u.criado_em});
  }
  if(req.method==='POST'&&corpo.acao==='trocar_senha'){
    const{senhaAtual,senhaNova}=corpo;
    if(typeof senhaAtual!=='string'||typeof senhaNova!=='string'||senhaNova.length<8)
      return res.status(400).json({erro:'senha nova com 8+ caracteres'});
    const u=await buscar(sessao.email);
    if(!u||!confere(senhaAtual,u.senha_hash))return res.status(401).json({erro:'senha atual incorreta'});
    const r=await sb('usuarios?id=eq.'+u.id,{method:'PATCH',headers:{Prefer:'return=minimal'},
      body:JSON.stringify({senha_hash:gerarHash(senhaNova)})});
    if(!r.ok)return res.status(502).json({erro:'banco indisponivel'});
    return res.status(200).json({ok:true});
  }
  return res.status(400).json({erro:'acao invalida'});
};
