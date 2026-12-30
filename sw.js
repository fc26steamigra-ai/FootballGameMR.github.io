const name='mr27-game27-v9';
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(['./academy-staff.png','./venue3d.js','./venue3d.css','./faces-fnl.png','./division.js','./pro27.css','./kickoff.png','./draft-loan.js','./mobile41.css','./ultimate.js','./ultimate.css','./midnight.png','./midnight.wav','./inside.css','./inside.js','./foil27.png','./faces27.js','./season27.js','./season27.css','./holiday.png','./kit.png','./packs.png','./cup.png','./aurora.png','./aurora.js','./aurora.css','./index.html','./style.css','./career.css','./cards.css','./plus.css','./mr-game-config.js','./preview.js','./cards.js','./app.js','./leagues.js','./leagues-legacy.js','./career-data.js','./career-core.js','./career-ui.js','./mr-game-config-runtime.js','./plus.js','./logos.js','./festival.js','./season.js','./season.css','./winter-stadium.webp','./winter.css','./club-desk.css','./playable.js','./coach-modes.js','./club-desk.js','./autosave.js','./winter-calendar.js','./winter-live.js','./winter-ui.js','./winter-audio.js','./badge.svg','./manifest.webmanifest']))));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
 e.respondWith(fetch(e.request).then(async r=>{if(r.ok){let c=await caches.open(name);if(await c.match(e.request))await c.put(e.request,r.clone())}return r}).catch(async()=>await (await caches.open(name)).match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'?await (await caches.open(name)).match('./index.html'):Response.error())))
});

self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const old of ['mr27-cloud27-v2','mr27-game27-v3','mr27-game27-v4','mr27-game27-v5','mr27-game27-v6','mr27-game27-v7','mr27-game27-v8'])await caches.delete(old);
 await self.clients.claim();
})()));
