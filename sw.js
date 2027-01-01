/* Service worker da Guilda: página rede-primeiro (jogo do dia aparece
   na hora), CSS/JS com ?v= em cache pela versão, /api/* nunca em cache. */
const CACHE='guilda-v20270101l';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api/'))return;
  if(e.request.mode==='navigate'||u.pathname.endsWith('.html')||u.pathname==='/'){
    e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(k=>k.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('/'))));
    return;
  }
  if(u.pathname.endsWith('.webmanifest')){e.respondWith(fetch(e.request,{cache:'no-store'}).catch(()=>caches.match(e.request)));return;}
  if(u.search.includes('v=')||/\.(css|js|svg)$/.test(u.pathname)){
    e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(resp=>{const c=resp.clone();caches.open(CACHE).then(k=>k.put(e.request,c));return resp})));
  }
});
