/* serves the installed release from the cache, so the web game runs offline; installing is done by the page */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),scope=new URL(self.registration.scope);
  if(e.request.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
  /* version checks and verification downloads always go to the network */
  if(u.pathname.endsWith('version.json')||(u.search&&e.request.mode!=='navigate'))return;
  e.respondWith((async()=>{
    const a=await(await caches.open('otagh-meta')).match('active');
    if(a){
      const path=u.pathname.slice(scope.pathname.length)||'index.html';
      const hit=await(await caches.open('otagh-r'+await a.text())).match(new URL(path,scope).href);
      if(hit)return hit;
    }
    return fetch(e.request);
  })());
});
