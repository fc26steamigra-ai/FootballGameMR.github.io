const name='mr27-v6-shell';
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(['./index.html','./style.css','./career.css','./cards.css','./plus.css','./mr-game-config.js','./preview.js','./cards.js','./app.js','./leagues.js','./career-data.js','./career-core.js','./career-ui.js','./mr-game-config-runtime.js','./plus.js','./logos.js','./festival.js','./season.js','./season.css','./badge.svg','./manifest.webmanifest']))));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
 e.respondWith(fetch(e.request).then(async r=>{if(r.ok){let c=await caches.open(name);if(await c.match(e.request))await c.put(e.request,r.clone())}return r}).catch(async()=>await caches.match(e.request)||(e.request.mode==='navigate'?await caches.match('./index.html'):Response.error())))
});
